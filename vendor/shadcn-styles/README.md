# Static shadcn stylesheet

This directory contains the byte-identical Tailwind stylesheet (upstream
`dist/tailwind.css`) and MIT license from the previously locked
`shadcn@4.23.1` npm package. The source tarball, integrity, upstream paths and
SHA-256 hashes are recorded in `provenance.json`.

AIIO imports only this static stylesheet from the shadcn CLI package.
The CLI and its unused dependency chain have been removed. The independent
`@shadcn/react` package and checked-in UI components remain. Component
generation must use a separately reviewed, pinned tooling environment.
The app does not execute the vendored stylesheet as JavaScript.

The existing security gate verifies these exact bytes and license and verifies
the removed packages are absent from the lock and installed graph. Both npm
audit modes, secret scanning, security tests and the normal quality gate remain
required. Any upstream stylesheet update needs a reviewed provenance update and
both native and Sites builds.
