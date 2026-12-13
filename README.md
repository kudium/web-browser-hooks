# Kudium Browser hooks

Open-source hooks for [Kudium Browser](https://browser.kudium.com/hooks).
The marketplace remains available for browsing and normal web publishing. This
repository adds contributions, reviewable changes and version control.

Each `hooks/<slug>/` contains one installable `manifest.json`, README, screenshots,
and approved historical versions. The manifest includes hook source, author,
version, marketplace ID and screenshot paths. `catalog.json` is a small index
of slugs, manifest paths and SHA-256 checksums.
The initial import preserves all existing listing IDs, authors and versions.

## Install

Open a hook's marketplace listing and choose Install, or use its README Install
link. These install links use the marketplace package endpoint and work with current stable. Direct GitHub file links and Raw URLs require a browser build containing the new GitHub source adapter. Kudium previews
the source before installation and asks where the hook should run. GitHub source
is not a marketplace verification or an execution permission. Install a commit
URL for reproducibility; a `main` URL can receive reviewed updates later.

## Contribute

1. Fork the repository and edit a hook's `manifest.json`.
2. Increment its manifest version for changed source. Keep historical files
   and the marketplace ID unchanged.
3. Update the README and real screenshots when behavior or appearance changes.
4. Run `npm run catalog` and `npm test`. No dependencies are required.
5. Open a pull request describing the change and browser verification.

New manifests start at version 1 and omit `marketplaceId` until first publication.
Use an existing publisher username with permission from that publisher.
Do not commit secrets, private browsing data or local runtime permissions.
Each hook retains its declared license, this repository does not relicense it.

## Marketplace sync

A publisher signs into the marketplace and opens `/hooks/repository`. Choose
**Check for updates** to load the latest `main` version automatically, review new
and updated hooks, then publish them. No copied commit SHA is needed. An optional
advanced control can select a specific saved version. The marketplace
fetches `catalog.json` and every manifest from that immutable commit, validates
checksums and source, and commits the changes together. Only the publisher's
own hooks are synced; administrators can sync the entire catalog.

Repeated syncs do not create versions. Web edits remain supported. If a web edit
has advanced a listing, update this repository from the current public package
before making another change. Sync rejects stale versions and changed source
at an already published version. Removing a catalog entry does not delete its
marketplace listing or anyone's installed hook.

The sync API is `POST /api/hooks/repository-sync` with
`{"dryRun":true}` to preview the latest version. To publish, send the returned
commit as `{"commit":"<reviewed SHA>","dryRun":false}`. A full commit is also
accepted for preview when choosing a specific version. It uses existing marketplace authentication,
publisher ownership and rate limits. There are no scheduled jobs or polling.

The root `package.json` belongs to the Node validation tooling. Hook data uses
`manifest.json` and has no Node dependency or package-manager meaning.

Manifest example:

```json
{
  "manifestVersion": 1,
  "version": 1,
  "author": { "name": "Kudium", "username": "kudium" },
  "hook": { "schemaVersion": 1, "minimumBrowserVersion": "1.0.0", "name": "Example", "description": "Example hook", "license": "MIT", "applicability": "general", "sites": [], "path": "/*", "lifecycle": { "before": "", "after": "", "css": "p { line-height: 1.7 }" } }
}
```

Screenshots in this repository preserve the public listing images. Existing
marketplace screenshots are retained during source sync. Change marketplace
screenshots through the normal web editor.
