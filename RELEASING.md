# Releasing arabic-intl

A release is three things: one version number, one changelog section, one tag.
Pushing the tag publishes to npm and creates the GitHub Release. A normal push to
`main` never publishes.

## How the publish step authenticates

The publish step reads `NPM_TOKEN` from the repository secrets: a granular npm
access token named `github-actions-release`, publish-only on this package,
expiring after 30 days. `actions/setup-node` turns it into `.npmrc`. With the
secret absent the step falls back to npm trusted publishing over OIDC (below),
which needs 2FA on the npm account plus the Trusted Publisher entry.

To rotate the token: npmjs.com -> Access Tokens -> the `github-actions-release`
token -> regenerate, then update the repository secret with the new value.

## Trusted publishing (the durable setup)

npm restricts tokens that cannot answer a 2FA challenge for publishing from
January 2027, so the token above is a bridge. The permanent setup is trusted
publishing, which needs a security key or passkey on the npm account.

- **Trusted publisher on npm.** On npmjs.com, open the `arabic-intl` package →
  Settings → Trusted Publisher → GitHub Actions and enter:

  | Field | Value |
  | --- | --- |
  | Organization or user | `moatazsmohamed` |
  | Repository | `arabic-intl` |
  | Workflow filename | `release.yml` |
  | Allowed actions | `npm publish` |

  With that in place the workflow needs no npm token at all: GitHub mints a
  short-lived OIDC token, npm exchanges it for publish rights, and the publish is
  signed. If the entry is missing, the publish step fails with an auth error and
  nothing is published.
- **Account 2FA.** npm requires two-factor authentication on the account to add
  a trusted publisher, and since 2026 it only enrolls security keys/passkeys
  (TOTP enrollment is gone). Set it up from a browser that has one:
  npmjs.com -> Account -> Two-Factor Authentication. Save the recovery codes.
- **Public repository.** npm only verifies provenance for public source
  repositories, so this repo has to stay public for the "Built and signed on
  GitHub Actions" badge; making it private again silently drops the attestation.

## Cut a release

1. Pick the version. `patch` for a fix, `minor` for a new function or option,
   `major` for a breaking change. Before 1.0, `minor` is usually the honest
   choice for a new feature.
2. Add the section to `CHANGELOG.md` under a new `## [x.y.z] - YYYY-MM-DD`
   heading. The release step copies that section into the GitHub Release, and
   fails the build if the section is missing.
3. Bump `"version"` in `package.json` to the same number.
4. Tag it `vx.y.z` and push the tag.

From a clone:

```bash
npm version patch --no-git-tag-version   # or minor / major
# edit CHANGELOG.md
git add -A && git commit -m "release v0.1.1"
git tag v0.1.1
git push origin main --tags
```

From the GitHub website, without a clone:

1. Edit `package.json` and `CHANGELOG.md` on `main` in the web editor, one commit.
2. Releases → "Draft a new release" → "Choose a tag" → type `v0.1.1` → "Create new
   tag on publish" → Publish release.

Both paths end the same way: the tag push starts the `Release` workflow, which
runs `npm ci`, the typecheck, the 28 tests and the build, checks that the tag
matches `package.json`, publishes with `--provenance --access public`, then
creates or updates the GitHub Release with the changelog section as its notes.

## Dry run

Actions → Release → Run workflow, leaving `dry_run` ticked. That runs the same
install, typecheck, tests and build without publishing or releasing anything. Use
it after touching the workflow or the build config.

## If a publish fails

- `E401` or `E403` on the publish step: the trusted publisher entry is missing or
  its workflow filename does not match `.github/workflows/release.yml`.
- "tag does not match package.json": the tag and the version disagree. Delete the
  tag, fix whichever is wrong, tag again. npm has nothing to undo, because the
  publish never ran.
- A version already exists on npm: npm never accepts the same version twice. Bump
  again; do not try to reuse the number.
