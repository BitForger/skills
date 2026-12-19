const crypto = require('crypto');
const { dataKey } = require('./config');

function seal(plaintext, recordId) {
  const iv = crypto.createHash('sha256').update(String(recordId)).digest().subarray(0, 12);
  const c = crypto.createCipheriv('aes-256-gcm', dataKey, iv);
  c.setAAD(Buffer.from(String(recordId)));
  const ct = Buffer.concat([c.update(plaintext, 'utf8'), c.final()]);
  return Buffer.concat([Buffer.from([1]), iv, c.getAuthTag(), ct]).toString('base64');
}

function open(sealed, recordId) {
  const buf = Buffer.from(sealed, 'base64');
  if (buf[0] !== 1) throw new Error('unsupported version');
  const iv = buf.subarray(1, 13);
  const tag = buf.subarray(13, 29);
  const d = crypto.createDecipheriv('aes-256-gcm', dataKey, iv);
  d.setAAD(Buffer.from(String(recordId)));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(buf.subarray(29)), d.final()]).toString('utf8');
}

module.exports = { seal, open };
