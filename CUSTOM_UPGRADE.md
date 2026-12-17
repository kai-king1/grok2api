# Custom v3.2.0 upgrade

This candidate starts from upstream `v3.2.0` and carries forward the custom
search switches, hosted-tool requirements, X search status events and Imagine
request isolation. Console models marked as unable to search are excluded when
the request uses X search or requires web search. Plain chat keeps those
models; Web remains a best-effort fallback for web search, not for X search.

## Validation before deployment

Use the toolchain and dependency lockfiles from this version. Build the complete
image using the upstream Dockerfile (including the new frontend). Dockerfile.local
is for already verified artifacts, not for reusing a previous version's binary
or frontend bundle. Run backend and frontend tests before publishing the image.

Run the new version against a consistent database copy before pointing it at
production. Verify model routes and aliases, account and key identities, Console
shared quota migration and the existing runtime settings. Persisted Build client
settings can override the new release defaults; review the recommended Build
version and User-Agent before testing. Preserve the Web total and idle timeouts
and keep automatic account deletion disabled unless explicitly requested.

Test a full streamed search through the public endpoint, including final text
and a completion event, not just a search tool completion. Check a Console 4.7
search, denial of search on an explicitly unsupported Console route, regular
chat, and the separate image adapter. Neither the adapter nor the tunnel is
part of this source tree.

Take a fresh consistent database backup immediately before a cutover. Retain
the previous image and account for schema changes in any rollback; do not
assume an image-only downgrade is safe.
