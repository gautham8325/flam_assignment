#!/usr/bin/env node

const { program } = require('commander');
const { version } = require('../package.json');

// Import commands
const { initEnqueue } = require('./commands/enqueue');
const { initWorker } = require('./commands/worker');
const { initStatus } = require('./commands/status');
const { initList } = require('./commands/list');
const { initDLQ } = require('./commands/dlq');
const { initConfig } = require('./commands/config');

// Initialize CLI
program.version(version);

// Register commands
initEnqueue(program);
initWorker(program);
initStatus(program);
initList(program);
initDLQ(program);
initConfig(program);

program.parse(process.argv);