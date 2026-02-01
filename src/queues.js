const IORedis = require('ioredis');
const { Queue } = require('bullmq');

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null
});

const defaultQueue = new Queue('default', { connection });
const highPriorityQueue = new Queue('high_priority', { connection });

module.exports = { defaultQueue, highPriorityQueue, connection };
