const JobService = require('../services/job');

function initConfig(program) {
    program
        .command('config')
        .description('Manage configuration')
        .addCommand(
            program.command('set')
                .argument('<key>', 'Configuration key')
                .argument('<value>', 'Configuration value')
                .description('Set configuration value')
                .action(async (key, value) => {
                    try {
                        const jobService = await JobService.getInstance();
                        await jobService.setConfig(key, value);
                        console.log(`Configuration updated: ${key} = ${value}`);
                    } catch (error) {
                        console.error('Failed to set config:', error.message);
                        process.exit(1);
                    }
                })
        )
        .addCommand(
            program.command('get')
                .argument('<key>', 'Configuration key')
                .description('Get configuration value')
                .action(async (key) => {
                    try {
                        const jobService = await JobService.getInstance();
                        const value = await jobService.getConfig(key);
                        if (value === null) {
                            console.log(`Configuration not found: ${key}`);
                        } else {
                            console.log(`${key} = ${value}`);
                        }
                    } catch (error) {
                        console.error('Failed to get config:', error.message);
                        process.exit(1);
                    }
                })
        );
}

module.exports = { initConfig };