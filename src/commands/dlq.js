const JobService = require('../services/job');

function initDLQ(program) {
    const dlqCommand = program
        .command('dlq')
        .description('Dead Letter Queue operations');

    dlqCommand
        .command('list')
        .description('List jobs in DLQ')
        .action(async () => {
            try {
                const jobService = await JobService.getInstance();
                const jobs = await jobService.listJobsByState('dead');
                
                if (jobs.length === 0) {
                    console.log('No jobs in DLQ');
                    return;
                }

                console.log('Dead Letter Queue:');
                console.log('-'.repeat(50));
                
                jobs.forEach(job => {
                    console.log(`ID: ${job.id}`);
                    console.log(`Command: ${job.command}`);
                    console.log(`Error: ${job.error}`);
                    console.log(`Failed Attempts: ${job.attempts}`);
                    console.log('-'.repeat(50));
                });
            } catch (error) {
                console.error('Failed to list DLQ:', error.message);
                process.exit(1);
            }
        });

    dlqCommand
        .command('retry <jobId>')
        .description('Retry a job from DLQ')
        .action(async (jobId) => {
            try {
                const jobService = await JobService.getInstance();
                const job = await jobService.getJobById(jobId);
                
                if (!job) {
                    console.error('Job not found');
                    process.exit(1);
                }

                if (job.state !== 'dead') {
                    console.error('Job is not in DLQ');
                    process.exit(1);
                }

                // Create a new job with the same command
                const newJob = await jobService.enqueueJob(job.command);
                console.log('Job requeued:', newJob);
            } catch (error) {
                console.error('Failed to retry job:', error.message);
                process.exit(1);
            }
        });
}

module.exports = { initDLQ };