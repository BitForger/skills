const db = require('./db');

async function listInvoices(tenantId) {
  const { rows } = await db.query('SELECT id, number, amount_cents, status FROM invoices WHERE tenant_id = $1 ORDER BY number', [tenantId]);
  return rows;
}

async function loadInvoice(tenantId, id) {
  const { rows } = await db.query('SELECT id, tenant_id, number, amount_cents, status, customer_email FROM invoices WHERE id = $1 AND tenant_id = $2', [id, tenantId]);
  return rows[0] || null;
}

async function updateInvoice(invoice, fields) {
  await db.query('UPDATE invoices SET amount_cents = $1, status = $2 WHERE id = $3', [fields.amount_cents, fields.status, invoice.id]);
}

async function deleteInvoice(invoice) {
  await db.query('DELETE FROM invoices WHERE id = $1', [invoice.id]);
}

module.exports = { listInvoices, loadInvoice, updateInvoice, deleteInvoice };
