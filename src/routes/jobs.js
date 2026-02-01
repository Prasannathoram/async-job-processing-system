const express = require('express');
const db = require('../db');
const { defaultQueue, highPriorityQueue } = require('../queues');

const router = express.Router();

router.post('/', async (req, res) => {
  const { type, priority = 'default', payload } = req.body;

  const { rows } = await db.query(
    `INSERT INTO jobs (type, priority, payload)
     VALUES ($1,$2,$3) RETURNING id`,
    [type, priority, payload]
  );

  const jobId = rows[0].id;
  const queue = priority === 'high' ? highPriorityQueue : defaultQueue;

  await queue.add(
type, 
{ jobId,payload }, 
{ attempts: 3 }
);

  res.status(201).json({ jobId });
});

router.get('/:id', async (req, res) => {
  const { rows } = await db.query(
    `SELECT * FROM jobs WHERE id=$1`,
    [req.params.id]
  );

  if (!rows.length) return res.sendStatus(404);
  res.json(rows[0]);
});

module.exports = router;
