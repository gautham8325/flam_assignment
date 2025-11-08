const dayjs = require('dayjs');
const { v4: uuidv4 } = require('uuid');
const Database = require('./database');

class JobService {
    static async getInstance() {
        const db = await Database.getInstance();
        return new JobService(db);
    }

    constructor(db) {
        this.db = db;
    }

    async enqueueJob(command, maxRetries = 3) {
        const job = {
            id: uuidv4(),
            command,
            state: 'pending',
            attempts: 0,
            max_retries: maxRetries,
            created_at: dayjs().toISOString(),
            updated_at: dayjs().toISOString()
        };

        await this.db.db.run(
            `INSERT INTO jobs (id, command, state, attempts, max_retries, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [job.id, job.command, job.state, job.attempts, job.max_retries, job.created_at, job.updated_at]
        );

        return job;
    }

    async getJobById(id) {
        return await this.db.db.get('SELECT * FROM jobs WHERE id = ?', [id]);
    }

    async listJobsByState(state) {
        return await this.db.db.all('SELECT * FROM jobs WHERE state = ?', [state]);
    }

    async lockJob(workerId) {
        const now = dayjs().toISOString();
        
        // Get the next available job that's not locked and ready for processing
        const job = await this.db.db.get(
            `SELECT * FROM jobs 
             WHERE state IN ('pending', 'failed')
             AND (next_retry_at IS NULL OR next_retry_at <= ?)
             AND (locked_at IS NULL OR locked_at < datetime('now', '-5 minutes'))
             ORDER BY created_at ASC
             LIMIT 1`,
            [now]
        );

        if (!job) return null;

        // Lock the job
        await this.db.db.run(
            `UPDATE jobs 
             SET state = 'processing', 
                 locked_by = ?,
                 locked_at = ?,
                 updated_at = ?
             WHERE id = ?`,
            [workerId, now, now, job.id]
        );

        return job;
    }

    async completeJob(jobId, result) {
        const now = dayjs().toISOString();
        await this.db.db.run(
            `UPDATE jobs 
             SET state = 'completed',
                 result = ?,
                 locked_by = NULL,
                 locked_at = NULL,
                 updated_at = ?
             WHERE id = ?`,
            [result, now, jobId]
        );
    }

    async failJob(jobId, error) {
        const job = await this.getJobById(jobId);
        const now = dayjs().toISOString();
        
        if (job.attempts >= job.max_retries) {
            // Move to DLQ
            await this.db.db.run(
                `UPDATE jobs 
                 SET state = 'dead',
                     error = ?,
                     locked_by = NULL,
                     locked_at = NULL,
                     updated_at = ?
                 WHERE id = ?`,
                [error, now, jobId]
            );
        } else {
            // Calculate next retry with exponential backoff
            const backoffBase = await this.getConfig('backoff-base', 2);
            const delaySeconds = Math.pow(backoffBase, job.attempts);
            const nextRetry = dayjs().add(delaySeconds, 'second').toISOString();

            await this.db.db.run(
                `UPDATE jobs 
                 SET state = 'failed',
                     attempts = attempts + 1,
                     error = ?,
                     next_retry_at = ?,
                     locked_by = NULL,
                     locked_at = NULL,
                     updated_at = ?
                 WHERE id = ?`,
                [error, nextRetry, now, jobId]
            );
        }
    }

    async getStats() {
        return await this.db.db.all(
            `SELECT state, COUNT(*) as count 
             FROM jobs 
             GROUP BY state`
        );
    }

    async getConfig(key, defaultValue = null) {
        const result = await this.db.db.get(
            'SELECT value FROM config WHERE key = ?',
            [key]
        );
        return result ? result.value : defaultValue;
    }

    async setConfig(key, value) {
        await this.db.db.run(
            'INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)',
            [key, value]
        );
    }
}

module.exports = JobService;