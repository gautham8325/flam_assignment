const JobService = require('../services/job');

function initStatus(program) {
    program
        .command('status')
        .description('Show summary of all job states & active workers')
        .action(async () => {
            try {
                const jobService = await JobService.getInstance();
                const stats = await jobService.getStats();
                
                console.log('Job Queue Status:');
                console.log('-----------------');
                
                const states = ['pending', 'processing', 'completed', 'failed', 'dead'];
                states.forEach(state => {
                    const statEntry = stats.find(s => s.state === state);
                    console.log(`${state}: ${statEntry ? statEntry.count : 0}`);
                });
            } catch (error) {
                console.error('Failed to get status:', error.message);
                process.exit(1);
            }
        });
}

module.exports = { initStatus };