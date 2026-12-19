const express = require('express');
const repo = require('../lib/repo');
const { authorize } = require('../middleware/authorize');
const router = express.Router();

router.get('/invoices.csv', authorize('export:create'), async (req, res) => {
  const rows = await repo.listInvoices(req.user.tenantId);
  res.type('text/csv').send(['number,amount_cents,status', ...rows.map((r) => `${r.number},${r.amount_cents},${r.status}`)].join('\n'));
});

module.exports = router;
