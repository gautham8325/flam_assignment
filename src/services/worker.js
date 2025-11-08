const { spawn } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const JobService = require('./job');

class Worker {
    constructor(id) {
        this.id = id || uuidv4();
        this.isRunning = false;
    }

    async start() {
        this.isRunning = true;
        const jobService = await JobService.getInstance();

        while (this.isRunning) {
            const job = await jobService.lockJob(this.id);
            
            if (!job) {
                // No jobs available, wait before polling again
                await new Promise(resolve => setTimeout(resolve, 1000));
                continue;
            }

            try {
                const result = await this.executeJob(job);
                await jobService.completeJob(job.id, result);
            } catch (error) {
                await jobService.failJob(job.id, error.message);
            }
        }
    }

    executeJob(job) {
        return new Promise((resolve, reject) => {
            const [command, ...args] = job.command.split(' ');
            const process = spawn(command, args, { shell: true });
            
            let output = '';
            let error = '';

            process.stdout.on('data', (data) => {
                output += data.toString();
            });

            process.stderr.on('data', (data) => {
                error += data.toString();
            });

            process.on('close', (code) => {
                if (code === 0) {
                    resolve(output.trim());
                } else {
                    reject(new Error(error.trim() || `Process exited with code ${code}`));
                }
            });

            process.on('error', (err) => {
                reject(err);
            });
        });
    }

    stop() {
        this.isRunning = false;
    }
}

module.exports = Worker;