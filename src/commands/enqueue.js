const JobService = require('../services/job');

function initEnqueue(program) {
    program
        .command('enqueue <jobData>')
        .description('Add a new job to the queue')
        .action(async (jobData) => {
            try {
                const jobService = await JobService.getInstance();
                const data = JSON.parse(jobData);
                const job = await jobService.enqueueJob(data.command, data.max_retries);
                console.log('Job enqueued:', job);
            } catch (error) {
                console.error('Failed to enqueue job:', error.message);
                process.exit(1);
            }
        });
}

module.exports = { initEnqueue };