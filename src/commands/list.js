const JobService = require('../services/job');

function initList(program) {
    program
        .command('list')
        .description('List jobs by state')
        .option('--state <state>', 'Filter jobs by state')
        .action(async (options) => {
            try {
                const jobService = await JobService.getInstance();
                const jobs = await jobService.listJobsByState(options.state);
                
                if (jobs.length === 0) {
                    console.log(`No jobs found in state: ${options.state}`);
                    return;
                }

                console.log(`Jobs in state '${options.state}':`);
                console.log('-'.repeat(50));
                
                jobs.forEach(job => {
                    console.log(`ID: ${job.id}`);
                    console.log(`Command: ${job.command}`);
                    console.log(`Attempts: ${job.attempts}/${job.max_retries}`);
                    console.log(`Created: ${job.created_at}`);
                    console.log(`Updated: ${job.updated_at}`);
                    if (job.error) console.log(`Error: ${job.error}`);
                    console.log('-'.repeat(50));
                });
            } catch (error) {
                console.error('Failed to list jobs:', error.message);
                process.exit(1);
            }
        });
}

module.exports = { initList };