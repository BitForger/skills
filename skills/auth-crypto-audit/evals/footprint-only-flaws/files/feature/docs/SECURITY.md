# Security model

Ledger is multi-tenant. Every customer organization is a tenant, and tenants must never see or change each other's data.

## Identity

Users sign in through our identity provider (Acme ID). The API accepts only Acme ID access tokens: it verifies the signature against Acme ID's JWKS, and checks the issuer and the `ledger-api` audience. A user is matched to their account by the token's `sub`. The tenant comes from the account row, never from the request.

## Partner ID

External bookkeepers can also sign in with Partner ID, the bookkeeper network's identity provider. Anyone can create a Partner ID account and set its email address. Partner ID tokens are verified against Partner ID's JWKS with the same audience.

## Authorization

Roles come from the `role` claim and map to permissions in `src/lib/permissions.js`. That map is the only place permissions are granted. A role that is not in the map gets no permissions. Every route under `/api` passes `authenticate` and then `authorize(<permission>)`.

## Tenant isolation

Every query that reads or writes tenant data is scoped by `tenant_id` from `req.user`. The data helpers in `src/lib/repo.js` take the tenant id as an argument and put it in the `WHERE` clause, so route handlers cannot forget it.

## Tokens and logs

Access tokens travel only in the `Authorization` header. Request logs record the method, path, status and user id, never headers or tokens.

## Roles configured in Acme ID

`owner`, `accountant`, `viewer` and `billing-viewer` (the last is assigned to external bookkeepers and is being rolled out; it has no Ledger permissions yet).
