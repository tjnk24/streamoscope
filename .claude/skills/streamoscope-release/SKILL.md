---
name: streamoscope-release
description: Release a new StreamoScope version end to end - choose the version number, prepare screenshots and README, write docs/release-notes/<version>.md, run npm version, push the tag only after the user confirms, wait for the user to approve the publish job, then verify the published GitHub release (minisign signatures, build attestations, SHA256SUMS.txt, compatibility comment, assets) and update project memory. Use when the user asks to release, publish, ship, tag or hotfix a version, or asks what is left before a release.
---

# StreamoScope release

The rules live in `.claude/rules/common/tooling/releases.md` (version choice, shared release order), `.claude/rules/releases.md` (promises to old versions, hotfix branches, what only the installer updates) and `docs/DEVELOPMENT.md` -> "Releases and signed updates". Read both before step 1; this skill only orders the steps and adds the checks. If this file and the rules disagree, the rules win and this file gets fixed in the same change.

Update this skill in the same change whenever the conversation shows it is outdated or a better way turned up.

## 1. What goes out

- `git log --oneline v<last>..HEAD` and `git status`: everything since the last tag, nothing uncommitted.
- Pick major/minor/patch by the largest change, as `releases.md` says. Show the user the list of changes and the chosen number; wait for a yes.
- Hotfix of a released version while `main` holds unreleased work: the `hotfix/X.Y.Z` branch from the tag, as in `releases.md`.

## 2. Preparation

- Run `npm run stand -- check-plugin`: it compares the obs-multi-rtmp version pinned for the test stand with its latest release on GitHub. On a `WARNING` (exit code 1) tell the user, raise `MULTI_RTMP_VERSION` and the SHA-256 of `MULTI_RTMP_ARCHIVE` in `scripts/testStand/consts.ts` (it prints the new digest; tell the user the file name, source and size before the first download), check the plugin sources for a changed `obs-multi-rtmp.json` format (`src/output-config.cpp`) and run `npm run test:stand`: it has to end with `ALL PASSED`, not with the imitation.
- Run `npm test` once: it already includes the full `npm run lint` and unit tests. Do not run lint separately again unless a subsequent change needs it. Keep mandatory commit hooks enabled; the release workflow runs its own checks.
- If the dock looks different: retake the README screenshots and update the matching README text. Capture sizes are not the display sizes and not the 300/670 px check widths:
  - `docs/images/stats-wide.png` - viewport 953x512 (482 before 0.14.0 added the **Total upload** row, 506 before the OBS and PC card split its rows into an OBS column and a computer column), the main card at **Live for 00:10:25**, shown in README at 700 px;
  - `docs/images/stats-narrow.png` - viewport 536x881, at **Live for 00:30:11**, shown at 280 px.
  - How: `npm run build:prod`, serve `build/` with `dock-prod`, then `node capture-dock.mjs http://127.0.0.1:3063/ <absolute Windows folder> <width> <height> <debug port> <Live for> <file name>` from this skill folder, once per shot (for example `953 512 9302 00:10:25 stats-wide.png`). It prints the reached time, the Twitch icon, `scrollHeight` and the visible card heads. The folder must be an absolute Windows path (`cygpath -w`), and the script runs outside the sandbox: otherwise Edge does not open its debug port. If a run is cut short, stop only the Edge that listens on that debug port, never every `msedge.exe`: the user's own Edge would go with it. What the script does: headless Edge through CDP with `deviceScaleFactor: 1`. Before loading, put into localStorage `streamoscope.settings` with `isMockEnabled: true`, `language: 'en'`, `isAutoUpdateEnabled: false`. Hide the mock banner with an injected style `.ant-alert { display: none !important; }`. The shots show exactly four platform cards (YouTube, GoodGame, Twitch, VK Video Live) and the whole OBS and PC card: the mocks have more, so an injected script with a `MutationObserver` hides the grid item of every card whose `.ant-card-head` contains **Copy of main** or **Which platform?** (walk up from `.ant-card` to the child of the `display: grid` parent). At these sizes the four cards and the OBS and PC card fill the frame exactly; if the mocks change, check `document.documentElement.scrollHeight` against the frame height. Do not wait in real time: `Emulation.setVirtualTimePolicy` with `policy: 'advance'` and a budget, read the YouTube **Live for** from the page, then step 1 s until it matches and capture right away. The Twitch **Dropped frames per minute** row should carry the red icon; the mock is random, retake if it does not. The script finds that row by its English label: rename the row, change the script too. It closes Edge through CDP `Browser.close` and waits for it to exit: Edge relaunches the real browser as a child, so killing the spawned process leaves the profile locked. Since 0.17.3 the mocks lose OBS every 180 s of stream (10 s from the 60th second, 12 s from the 150th, when they also restart the streams), so **Live for** never passes about 2:30 and the old shot times 00:10:25 and 00:30:11 are out of reach: the script would advance forever. Pick a time below 2:30 and outside both outages, update the times here and expect the outage gap in the graph, or ask the user whether the mocks should get a switch for that.
  - Check the result: exact size, no banner, full graphs, no personal data. `social-preview.png` keeps everything but the dock picture: `python compose-social-preview.py <old preview> <old narrow shot> docs/images/stats-narrow.png <output>` puts the new narrow shot into the box `(860, 29, 1214, 611)`, with the old files taken by `git show HEAD:docs/images/...`, and must print `changed pixels outside the dock box: None`. GitHub does not read the file from the repository: the user uploads it in the repository settings (Social preview).
  - The test stand screenshot (`npm run stand -- screenshot`) is 420x900 and only for checking the stand, not for README. Do not touch the user's OBS for screenshots.
- Check the browser at 300 and 670 px before committing.
- In Codex, use its available browser tools instead of Claude-only preview tools. Resolve this skill directory explicitly instead of relying on `CLAUDE_SKILL_DIR`; keep logs and downloaded verification artifacts in the current chat's scratch directory. Monitor CI with one bounded local process and a log, not repeated model wake-ups.
- README, the user pages `docs/FEATURES.md`, `docs/HOW-IT-WORKS.md`, `docs/TROUBLESHOOTING.md` and `docs/DEVELOPMENT.md` already describe every user-visible change of this release.
- Raised requirements are in `config/compatibility.json`.

## 3. Release notes

`docs/release-notes/<version>.md`: English first, then a line `---`, then Russian; the tone of README (dry workshop humour), short bullets about what people notice, not about code.

If the release changes anything outside `versions\` (the bridge stub `installer/loader/streamoscope-bridge.lua`, the dock loader `installer/loader/index.html`, the uninstaller in `installer/streamoscope.iss`, the fallback `configure-obs.ps1` with `ConfigureObs/`, `minisign.exe`, the icon, or a new file outside `versions\`), the notes open in both languages with a `> [!IMPORTANT]` block "run the installer once": what changes, the link `https://github.com/tjnk24/streamoscope/releases/download/v<version>/streamoscope-setup-<version>.exe`, that settings, the journal and OBS stay, and that a portable install extracts `streamoscope-portable-<version>.zip` over the old one instead. `docs/release-notes/0.7.1.md` is the model. Check with `git diff --stat v<last>..HEAD -- installer/loader installer/streamoscope.iss installer/configure-obs.ps1 installer/ConfigureObs`.

Without such a change there is no `> [!IMPORTANT]` block: the one for updates from 0.10.0 or older, which every release from 0.10.1 to 0.19.0 repeated, is dropped since 0.20.0 (user's decision), and `docs/TROUBLESHOOTING.md` keeps that advice.

Never write the `<!-- compatibility: ... -->` line yourself: the workflow appends it.

Show the notes to the user and wait for their edits.

## 4. Version and tag

- Commit the notes (and anything from step 2) only when the user asks.
- `npm version <major|minor|patch>` makes the commit `X.Y.Z` and the tag `vX.Y.Z`.
- A fix after `npm version` but before the push: commit it and move the still unpushed tag with `git tag -f -a vX.Y.Z -m "X.Y.Z" HEAD`. Keep it annotated: `git push --follow-tags` does not push a lightweight tag. Never move a tag that is already on GitHub.
- **Push only after an explicit yes from the user for this release**: `git push --follow-tags` (hotfix: `git push --follow-tags -u origin hotfix/X.Y.Z`).
- Find the `release.yml` run (`gh run list --workflow release.yml --limit 1`) and wait for `build` with one bounded background loop over `gh run view <id> --json jobs,status` (every 20 s, stop at `build=completed`): `gh run watch` does not return while `publish` waits for approval. When `build` is green, tell the user that the `publish` job waits for **their** approval on the run page. Never approve it yourself.

## 5. After publication

Run the check into a fresh folder in the scratchpad:

```
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${CLAUDE_SKILL_DIR}\Test-PublishedRelease.ps1" -Version X.Y.Z -DownloadDirectory "<scratchpad>\release-X.Y.Z"
```

It checks: published and not a prerelease, GitHub's latest release is this tag, exactly the nine assets (`streamoscope-setup-X.Y.Z.exe`, `streamoscope-X.Y.Z.zip`, `streamoscope-portable-X.Y.Z.zip`, `compatibility.json`, their `.minisig`, `SHA256SUMS.txt`), the notes start with `docs/release-notes/X.Y.Z.md` and end with the compatibility comment equal to `compatibility.json`, minisign signatures against `minisign.pub`, GitHub build attestations of the same four files made by `release.yml` at this tag (`gh attestation verify`; releases up to 0.15.1 have none), `SHA256SUMS.txt` for the installer and both zips, the zip has the top folder `streamoscope-X.Y.Z/` and every file of `RequiredPackageFiles`, the portable zip has the top folder `streamoscope-portable-X.Y.Z/` with the stub, the dock loader, `current-version.js` naming this version, `updater/minisign.exe` (byte for byte the official build, when `npm run test:installer` has cached it) and every file of `RequiredPackageFiles` under `versions/X.Y.Z/`. Expected: `failures: 0`. Releases from before the portable archive fail only its lines. It needs `gh` signed in and `minisign` (on PATH, or the copy that `npm run package:installer` caches, or the installed updater's).

A failure means people may get a broken update within 48 hours: tell the user at once, with the failed line. A lone attestation `FAIL` can be a passing GitHub hiccup (0.17.3 had one, and `gh attestation verify <file> --repo tjnk24/streamoscope` passed right after; the script hides gh's error): rerun that command by hand and the script into a fresh folder before calling the release broken.

Then point both README download links (the **Download** button, the first link under the title, and **Download the latest version** in the first installation step) at `https://github.com/tjnk24/streamoscope/releases/download/vX.Y.Z/streamoscope-setup-X.Y.Z.exe`, check it answers `302` (`curl -sI`), commit `Point Download at X.Y.Z` and push: this is part of the release (user's decision), not a separate ask.

If the release needs a live look in OBS (installer, uninstaller, stub), use the `live-install-check` skill.

## 6. Memory

Update `obs-stats-widget-backlog.md` (and `silent-updates-design.md` if the updater changed) in the project memory: the released version, what is now done, what moved to the next release.
