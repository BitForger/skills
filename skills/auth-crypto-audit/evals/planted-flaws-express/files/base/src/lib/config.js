function required(name, minBytes) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required`);
  if (minBytes && Buffer.from(v, 'base64').length < minBytes) throw new Error(`${name} must be at least ${minBytes} bytes`);
  return v;
}

module.exports = {
  sessionSecret: required('SESSION_SECRET', 32),
  dataKey: Buffer.from(required('DATA_KEY', 32), 'base64'),
  serviceJwtPublicKey: required('SERVICE_JWT_PUBLIC_KEY'),
  serviceApiKey: required('SERVICE_API_KEY'),
  publicUrl: required('PUBLIC_URL'),
};
