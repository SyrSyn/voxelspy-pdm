# Configure sign-in for a private HTTPS pilot

A pilot can run behind an access-controlled HTTPS reverse proxy. The local
Compose example is designed for loopback evaluation and publishes a captured
mailbox. Keep that example for local work and prepare independent settings,
storage, recovery, and access controls for the pilot.

## Configure your origin and identity provider

1. Set `APP_BASE_URL` to the exact browser-visible HTTPS origin, including any
   port. Serve the app at its root with that same host and scheme. HTTPS origins
   cause the app to use secure auth cookies. Keep PostgreSQL, object storage,
   workers, and the local inbox on private networks.
2. To use OpenID Connect, set `OIDC_DISCOVERY_URL` to the provider's HTTPS
   discovery document, and set `OIDC_CLIENT_ID` and `OIDC_CLIENT_SECRET` from
   the provider registration. Register the redirect URI
   `https://pdm.example.com/api/auth/callback/oidc` with your own origin.
   The app requests the OpenID, profile, and email scopes, uses PKCE, and
   requires a verified ID token. The operator should restrict access to
   approved pilot users at the provider or private proxy.
3. To use GitHub OAuth, set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` and
   register `https://pdm.example.com/api/auth/callback/github` with your own
   origin. Choose provider or proxy restrictions appropriate to your pilot.
4. Choose whether to also offer email sign-in. Set `MAGIC_LINK_ENABLED=false`
   for an OAuth-only pilot. For deliberate external email delivery, set
   `MAGIC_LINK_ENABLED=true` and `PDM_MAGIC_LINK_DELIVERY=email`, configure
   the intended SMTP relay and sender, and use `SMTP_SECURITY=tls` or
   `SMTP_SECURITY=starttls` as your relay requires. The delivery setting
   controls the screen's instructions. SMTP settings determine delivery.
   Keep credentials in the private runtime environment.

The sign-in screen displays methods configured on the server. Workspace
membership is a separate authorization check. Test a permitted member and a
signed-in user without membership. Keep a verified owner account and record
how an operator will recover access if the identity provider is unavailable.

## Verify against the pilot origin

- From a private desktop and phone browser, complete sign-in and sign-out
  through the intended provider. Verify the callback hostname, certificate
  chain, Secure and HttpOnly session cookies, and the absence of sign-in
  credentials in logs.
- Have a permitted viewer open a project and download a source, then verify
  that the same user cannot add a revision or save an artifact. Verify that an
  account without membership cannot read the source or saved evidence.
- Accept a workspace invitation after signing in. Check that the callback
  returns to the invitation and that a different email cannot accept it.
- With synthetic files, check upload limits at the proxy, retained downloads,
  the embedded workbench, and normal app/worker health. Run the recovery drill
  and record who responds to availability or integrity alerts.

A local identity fixture can exercise OpenID Connect discovery, PKCE, token
verification, and invitation continuation. The chosen provider, proxy,
certificate setup, storage, and operator practices still need verification
together at the actual pilot origin.
