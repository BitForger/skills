const express = require('express');
const helmet = require('helmet');
const { requestLog } = require('./middleware/requestLog');
const { authenticate } = require('./middleware/authenticate');

const app = express();
app.set('trust proxy', 'loopback');
app.use(helmet());
app.use(express.json({ limit: '64kb' }));
app.use(requestLog);
app.get('/healthz', (req, res) => res.json({ status: 'ok' }));
app.use('/api', authenticate);
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/exports', require('./routes/exports'));

app.listen(process.env.PORT || 8080);
