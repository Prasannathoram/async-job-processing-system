const express = require('express');
const jobsRouter = require('./routes/jobs');

const app = express();
app.use(express.json());

app.get('/health', (_, res) => res.send('OK'));
app.use('/jobs', jobsRouter);

const port = process.env.API_PORT;
app.listen(port, () => console.log(`API running on ${port}`));
