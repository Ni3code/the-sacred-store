# The Sacred store

This repository contains the active storefront and checkout service. The local design archive, databases, credentials and generated builds stay out of Git.

## Local checks

Use Node.js 24. Run `npm ci`, `npm run build` and `npm test` in that order. The Sites packaging tests require a completed build.

- `npm run dev` starts the Vite storefront preview.
- `npm start` serves the built storefront and checkout API. See [custom launch notes](CUSTOM_LAUNCH.md) for the private SQLite volume, payment providers and other settings.

## Versions and delivery

GitHub Actions builds and tests branch pushes and pull requests to main. Passing main builds provide a downloadable archive for 14 days. A pushed version tag such as `v0.1.0-preview.1` publishes a private GitHub release with the tested archive and its SHA-256 checksum. Tags with a suffix are prereleases. Use a new version tag for each release.

To restore a version, check out its tag on a new branch and review the changes before merging. Back up the order database separately. Restoring code does not roll back customer data.

## Preview boundaries

Vercel serves only the built frontend. The Vercel Git configuration disables automatic deployment of main and production. With the Vercel GitHub integration connected, use feature branches for preview deployments. The release workflow does not publish to a live domain.

Checkout relies on a separate Node process with persistent storage. Authentication and account history are still demos. Never use live credentials or real customer data in previews.
