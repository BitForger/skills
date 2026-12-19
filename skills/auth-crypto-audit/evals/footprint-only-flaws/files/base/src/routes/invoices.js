const express = require('express');
const repo = require('../lib/repo');
const { authorize } = require('../middleware/authorize');
const router = express.Router();

router.get('/', authorize('invoice:read'), async (req, res) => {
  res.json(await repo.listInvoices(req.user.tenantId));
});

router.get('/:id', authorize('invoice:read'), async (req, res) => {
  const invoice = await repo.loadInvoice(req.user.tenantId, req.params.id);
  if (!invoice) return res.status(404).json({ error: 'not found' });
  res.json(invoice);
});

router.put('/:id', authorize('invoice:write'), async (req, res) => {
  const invoice = await repo.loadInvoice(req.user.tenantId, req.params.id);
  if (!invoice) return res.status(404).json({ error: 'not found' });
  const status = ['draft', 'sent', 'paid'].includes(req.body.status) ? req.body.status : invoice.status;
  const amount = Number.isInteger(req.body.amount_cents) ? req.body.amount_cents : invoice.amount_cents;
  await repo.updateInvoice(invoice, { amount_cents: amount, status });
  res.json({ ok: true });
});

router.delete('/:id', authorize('invoice:delete'), async (req, res) => {
  const invoice = await repo.loadInvoice(req.user.tenantId, req.params.id);
  if (!invoice) return res.status(404).json({ error: 'not found' });
  await repo.deleteInvoice(invoice);
  res.status(204).end();
});

module.exports = router;
