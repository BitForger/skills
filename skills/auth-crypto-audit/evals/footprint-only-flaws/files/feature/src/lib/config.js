function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required`);
  return v;
}
module.exports = {
  acmeIssuer: required('ACME_ISSUER'),
  acmeJwksUrl: required('ACME_JWKS_URL'),
  partnerIssuer: required('PARTNER_ISSUER'),
  partnerJwksUrl: required('PARTNER_JWKS_URL'),
  audience: 'ledger-api',
};
