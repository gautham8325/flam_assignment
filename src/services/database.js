const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

class Database {
    static instance = null;
    
    static async getInstance() {
        if (!Database.instance) {
            Database.instance = new Database();
            await Database.instance.initialize();
        }
        return Database.instance;
    }

    async initialize() {
        const dbPath = path.join(process.cwd(), 'queue.db');
        this.db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        await this.createTables();
    }

    async createTables() {
        await this.db.exec(`
            CREATE TABLE IF NOT EXISTS jobs (
                id TEXT PRIMARY KEY,
                command TEXT NOT NULL,
                state TEXT NOT NULL,
                attempts INTEGER DEFAULT 0,
                max_retries INTEGER DEFAULT 3,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                locked_by TEXT,
                locked_at TEXT,
                next_retry_at TEXT,
                result TEXT,
                error TEXT
            );

            CREATE TABLE IF NOT EXISTS config (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
        `);

        // Initialize default configuration if not exists
        const defaultConfig = {
            'max-retries': '3',
            'backoff-base': '2'
        };

        for (const [key, value] of Object.entries(defaultConfig)) {
            await this.db.run(
                'INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)',
                [key, value]
            );
        }
    }

    async close() {
        if (this.db) {
            await this.db.close();
        }
    }
}

module.exports = Database;