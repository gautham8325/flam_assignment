const Worker = require('../services/worker');

let workers = [];

function initWorker(program) {
    program
        .command('worker')
        .description('Worker management commands')
        .addCommand(
            program.command('start')
                .description('Start worker processes')
                .option('-c, --count <number>', 'Number of workers to start', '1')
                .action(async (options) => {
                    const count = parseInt(options.count);
                    console.log(`Starting ${count} worker(s)...`);
                    
                    for (let i = 0; i < count; i++) {
                        const worker = new Worker();
                        workers.push(worker);
                        worker.start().catch(error => {
                            console.error(`Worker ${worker.id} error:`, error);
                        });
                        console.log(`Started worker ${worker.id}`);
                    }
                })
        )
        .addCommand(
            program.command('stop')
                .description('Stop all workers gracefully')
                .action(() => {
                    console.log('Stopping all workers...');
                    workers.forEach(worker => worker.stop());
                    workers = [];
                    console.log('All workers stopped');
                })
        );
}

module.exports = { initWorker };