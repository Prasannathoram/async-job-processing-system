const { Worker } = require('bullmq');
const db = require('./db');
const { connection } = require('./queues');
const csvService = require('./services/csvService');
const emailService = require('./services/emailService');

async function processJob(job) {
  const { jobId } = job.data;

  await db.query(
    `UPDATE jobs SET status='processing', attempts=attempts+1 WHERE id=$1`,
    [jobId]
  );

  try {
    let result;
    if (job.name === 'CSV_EXPORT') {
      result = await csvService(jobId, job.data.payload);
    } else if (job.name === 'EMAIL_SEND') {
      result = await emailService(job.data.payload);
    }

    await db.query(
      `UPDATE jobs SET status='completed', result=$2 WHERE id=$1`,
      [jobId, result]
    );
  } catch (err) {
    if (job.attemptsMade >= 2) {
      await db.query(
        `UPDATE jobs SET status='failed', error=$2 WHERE id=$1`,
        [jobId, err.message]
      );
    }
    throw err;
  }
}

new Worker('high_priority', processJob, { connection });
new Worker('default', processJob, { connection });
