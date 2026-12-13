# Kudium Browser hooks

Open-source hooks for [Kudium Browser](https://browser.kudium.com/hooks).
The marketplace remains available for browsing and normal web publishing. This
repository adds contributions, reviewable changes and version control.

Each `hooks/<slug>/` contains the installable `package.json`, README, screenshots,
public marketplace identity and approved historical versions. `catalog.json`
maps packages to existing listings and includes their version and SHA-256.
The initial import preserves all existing listing IDs, authors and versions.

## Install

Open a hook's marketplace listing and choose Install, or use its README Install
link. These install links use the marketplace package endpoint and work with current stable. Direct GitHub file links and Raw URLs require a browser build containing the new GitHub source adapter. Kudium previews
the source before installation and asks where the hook should run. GitHub source
is not a marketplace verification or an execution permission. Install a commit
URL for reproducibility; a `main` URL can receive reviewed updates later.

## Contribute

1. Fork the repository and edit a hook's `package.json`.
2. Increment its catalog version for a changed package. Keep historical files
   and the marketplace ID unchanged.
3. Update the README and real screenshots when behavior or appearance changes.
4. Run `npm run catalog` and `npm test`. No dependencies are required.
5. Open a pull request describing the change and browser verification.

New hooks start at version 1 and omit `marketplaceId` until first publication.
Use an existing publisher username with permission from that publisher.
Do not commit secrets, private browsing data or local runtime permissions.
Each hook retains its declared license, this repository does not relicense it.

## Marketplace sync

A publisher signs into the marketplace and opens `/hooks/repository`. Supply
the full merged Git commit SHA, preview changes, then sync. The marketplace
fetches `catalog.json` and every package from that immutable commit, validates
checksums and source, and commits the changes together. Only the publisher's
own hooks are synced; administrators can sync the entire catalog.

Repeated syncs do not create versions. Web edits remain supported. If a web edit
has advanced a listing, update this repository from the current public package
before making another change. Sync rejects stale versions and changed source
at an already published version. Removing a catalog entry does not delete its
marketplace listing or anyone's installed hook.

The sync API is `POST /api/hooks/repository-sync` with
`{"commit":"<40-character SHA>","dryRun":true}` to preview, then the same request
with `dryRun:false` to publish. It uses existing marketplace authentication,
publisher ownership and rate limits. There are no scheduled jobs or polling.

Screenshots in this repository preserve the public listing images. Existing
marketplace screenshots are retained during source sync. Change marketplace
screenshots through the normal web editor.
