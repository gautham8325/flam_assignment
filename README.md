# QueueCTL - Background Job Queue System

A CLI-based background job queue system that manages background jobs with worker processes, handles retries using exponential backoff, and maintains a Dead Letter Queue (DLQ) for permanently failed jobs.

## Features

- ✅ CLI-based job queue management
- ✅ Persistent job storage using SQLite
- ✅ Multiple worker process support
- ✅ Automatic retries with exponential backoff
- ✅ Dead Letter Queue (DLQ) for failed jobs
- ✅ Configurable retry and backoff settings
- ✅ Job status tracking and monitoring

## Setup Instructions

1. **Prerequisites**
   - Node.js (v14 or higher)
   - npm (v6 or higher)

2. **Installation**
   ```bash
   # Clone the repository
   git clone https://github.com/gautham8325/queuectl.git
   cd queuectl

   # Install dependencies
   npm install

   # Link the CLI globally
   npm link
   ```

## Usage Examples

### 1. Enqueuing Jobs

For Windows PowerShell:
```powershell
# Enqueue a simple job
queuectl enqueue '{\"command\": \"echo Hello World\", \"max_retries\": 3}'

# Enqueue a job with custom retry count
queuectl enqueue '{\"command\": \"npm run test\", \"max_retries\": 5}'
```

For Bash/Unix shells:
```bash
# Enqueue a simple job
queuectl enqueue '{"command": "echo Hello World", "max_retries": 3}'

# Enqueue a job with custom retry count
queuectl enqueue '{"command": "npm run test", "max_retries": 5}'
```

### 2. Managing Workers

```bash
# Start a single worker
queuectl worker start

# Start multiple workers
queuectl worker start --count 3

# Stop all workers
queuectl worker stop
```

### 3. Monitoring Jobs

```bash
# Check overall queue status
queuectl status

# List jobs by state
queuectl list --state pending
queuectl list --state processing
queuectl list --state completed
queuectl list --state failed
```

### 4. Managing Dead Letter Queue (DLQ)

```bash
# List jobs in DLQ
queuectl dlq list

# Retry a job from DLQ
queuectl dlq retry <job-id>
```

### 5. Configuration Management

```bash
# Set maximum retry attempts
queuectl config set max-retries 5

# Set backoff base (for exponential backoff)
queuectl config set backoff-base 2

# View current configuration
queuectl config get max-retries
queuectl config get backoff-base
```

## Architecture Overview

### Job Lifecycle

1. **Job States**
   - `pending`: Waiting to be picked up by a worker
   - `processing`: Currently being executed
   - `completed`: Successfully executed
   - `failed`: Failed, but retryable
   - `dead`: Permanently failed (moved to DLQ)

2. **Job Processing Flow**
   ```
   [Enqueue] -> pending -> processing -> completed
                            |
                            +--> failed -> [Retry] -> pending
                            |
                            +--> dead (after max retries)
   ```

### Data Persistence

- Uses SQLite database for reliable job storage
- Database schema includes:
  - `jobs` table: Stores job details and state
  - `config` table: Stores system configuration

### Worker Management

- Workers run as separate processes
- Job locking mechanism prevents duplicate processing
- Exponential backoff for failed jobs
- Graceful shutdown support

## Technical Details

### Job Structure

```json
{
  "id": "unique-job-id",
  "command": "echo 'Hello World'",
  "state": "pending",
  "attempts": 0,
  "max_retries": 3,
  "created_at": "2025-11-06T10:00:00Z",
  "updated_at": "2025-11-06T10:00:00Z"
}
```

### Retry Mechanism

- Exponential backoff formula: `delay = base ^ attempts` seconds
- Example with base=2:
  - 1st retry: 2 seconds
  - 2nd retry: 4 seconds
  - 3rd retry: 8 seconds

## Testing Instructions

1. **Basic Job Flow**
   ```bash
   # Enqueue and process a successful job
   queuectl enqueue '{"command": "echo Hello World", "max_retries": 3}'
   queuectl worker start
   queuectl status
   ```

2. **Retry Mechanism**
   ```bash
   # Test with a failing command
   queuectl enqueue '{"command": "nonexistentcommand", "max_retries": 2}'
   queuectl worker start
   queuectl status
   ```

3. **Multiple Workers**
   ```bash
   # Start multiple workers and enqueue multiple jobs
   queuectl worker start --count 3
   queuectl enqueue '{"command": "echo Job1", "max_retries": 3}'
   queuectl enqueue '{"command": "echo Job2", "max_retries": 3}'
   queuectl status
   ```

## Assumptions & Trade-offs

1. **SQLite Database**
   - Pros: Simple setup, file-based, ACID compliant
   - Cons: Limited concurrency, not suitable for distributed systems

2. **Job Commands**
   - Assumes commands are shell-executable
   - Commands should be properly escaped based on your shell:
     - PowerShell: Use escaped quotes (`\"`) for JSON strings
     - Bash/Unix: Use single quotes around JSON strings
   - No sandboxing or security restrictions

3. **Worker Management**
   - In-memory worker tracking
   - Workers need to be restarted after system reboot

## Future Enhancements

- [ ] Job timeout handling
- [ ] Job priority queues
- [ ] Scheduled/delayed jobs
- [ ] Job output logging
- [ ] Metrics collection
- [ ] Web dashboard
- [ ] Distributed worker support

## License

ISC License

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request