# Changelog

## [v0.2.19](https://github.com/hatappi/guidiff/compare/v0.2.18...v0.2.19) - 2026-12-01

- feat: add --overview-html for a visual overview tab by @hatappi in https://github.com/hatappi/guidiff/pull/62

## [v0.2.18](https://github.com/hatappi/guidiff/compare/v0.2.17...v0.2.18) - 2026-09-26

- feat(ui): add a GitHub-style copy file path button by @hatappi in https://github.com/hatappi/guidiff/pull/60

## [v0.2.17](https://github.com/hatappi/guidiff/compare/v0.2.16...v0.2.17) - 2026-09-21

- fix(cli): keep guide section checkboxes across restarts by @hatappi in https://github.com/hatappi/guidiff/pull/58

## [v0.2.16](https://github.com/hatappi/guidiff/compare/v0.2.15...v0.2.16) - 2026-09-21

- feat(ui): show the repository name in the header and tab title by @hatappi in https://github.com/hatappi/guidiff/pull/56

## [v0.2.15](https://github.com/hatappi/guidiff/compare/v0.2.14...v0.2.15) - 2026-09-19

- feat: Ask AI chat panel backed by the local claude CLI by @hatappi in https://github.com/hatappi/guidiff/pull/54

## [v0.2.14](https://github.com/hatappi/guidiff/compare/v0.2.13...v0.2.14) - 2026-09-17

- feat(ui): default the guide pane to 35% of the viewport by @hatappi in https://github.com/hatappi/guidiff/pull/52

## [v0.2.13](https://github.com/hatappi/guidiff/compare/v0.2.12...v0.2.13) - 2026-09-13

- fix(ui): drop the "Marked as viewed — collapsed" note by @hatappi in https://github.com/hatappi/guidiff/pull/50

## [v0.2.12](https://github.com/hatappi/guidiff/compare/v0.2.11...v0.2.12) - 2026-09-12

- fix(ui): shorten the done screen auto-close countdown to 5s by @hatappi in https://github.com/hatappi/guidiff/pull/48

## [v0.2.11](https://github.com/hatappi/guidiff/compare/v0.2.10...v0.2.11) - 2026-09-04

- fix(ui): drop guide sections whose anchored files left the diff by @hatappi in https://github.com/hatappi/guidiff/pull/46

## [v0.2.10](https://github.com/hatappi/guidiff/compare/v0.2.9...v0.2.10) - 2026-08-24

- Make the guide language configurable with a default by @hatappi in https://github.com/hatappi/guidiff/pull/41
- feat: review a GitHub pull request by passing its URL by @hatappi in https://github.com/hatappi/guidiff/pull/43
- feat: streamline review submission with a split button and shortcuts by @hatappi in https://github.com/hatappi/guidiff/pull/44
- feat: focus the comment box as soon as the form opens by @hatappi in https://github.com/hatappi/guidiff/pull/45

## [v0.2.9](https://github.com/hatappi/guidiff/compare/v0.2.8...v0.2.9) - 2026-08-02

- chore: git-ignore superpowers spec/plan docs by @hatappi in https://github.com/hatappi/guidiff/pull/37
- feat: render guide text as a markdown subset by @hatappi in https://github.com/hatappi/guidiff/pull/39

## [v0.2.8](https://github.com/hatappi/guidiff/compare/v0.2.7...v0.2.8) - 2026-08-02

- feat: make the guide column width resizable by dragging by @hatappi in https://github.com/hatappi/guidiff/pull/35

## [v0.2.7](https://github.com/hatappi/guidiff/compare/v0.2.6...v0.2.7) - 2026-08-01

- feat: show version info in CLI and web UI by @hatappi in https://github.com/hatappi/guidiff/pull/33

## [v0.2.6](https://github.com/hatappi/guidiff/compare/v0.2.5...v0.2.6) - 2026-07-26

- ci: restrict npm trusted publishing to the release environment by @hatappi in https://github.com/hatappi/guidiff/pull/31

## [v0.2.5](https://github.com/hatappi/guidiff/compare/v0.2.4...v0.2.5) - 2026-07-26

- feat: auto-scroll to the next file or section when marked viewed by @hatappi in https://github.com/hatappi/guidiff/pull/29

## [v0.2.4](https://github.com/hatappi/guidiff/commits/v0.2.4) - 2026-07-25

- Scaffold bun workspaces monorepo and add schema contracts by @hatappi in https://github.com/hatappi/guidiff/pull/1
- Collect git diffs and persist per-file viewed state by @hatappi in https://github.com/hatappi/guidiff/pull/2
- Add review API server and blocking CLI entrypoint by @hatappi in https://github.com/hatappi/guidiff/pull/3
- Add React review UI with full diff view by @hatappi in https://github.com/hatappi/guidiff/pull/4
- Add review interactions: comments, guide pane and submit flow by @hatappi in https://github.com/hatappi/guidiff/pull/5
- Single-binary build, Claude Code plugin, and README by @hatappi in https://github.com/hatappi/guidiff/pull/6
- Guide-driven section navigation and dark mode by @hatappi in https://github.com/hatappi/guidiff/pull/7
- Boundary-synced continuous scrolling and file-exclusive guide sections by @hatappi in https://github.com/hatappi/guidiff/pull/8
- feat(ui): Linear-style single scroll flow with overview accordion by @hatappi in https://github.com/hatappi/guidiff/pull/9
- Improve file-changes comment UX: cmd+enter, drag selection, file comments by @hatappi in https://github.com/hatappi/guidiff/pull/10
- docs: add CLAUDE.md for Claude Code guidance by @hatappi in https://github.com/hatappi/guidiff/pull/11
- docs(skill): keep importance labels out of guide section titles by @hatappi in https://github.com/hatappi/guidiff/pull/13
- fix(ui): unify button styles and add pointer cursor by @hatappi in https://github.com/hatappi/guidiff/pull/12
- feat(ui): make the overview panel itself the collapse control by @hatappi in https://github.com/hatappi/guidiff/pull/14
- fix(ui): keep file header visible while scrolling long diffs by @hatappi in https://github.com/hatappi/guidiff/pull/15
- docs: require dogfooding freshly built binary to verify changes by @hatappi in https://github.com/hatappi/guidiff/pull/16
- fix(ui): render line breaks in guide summaries and descriptions by @hatappi in https://github.com/hatappi/guidiff/pull/17
- feat(ui): sync section reviewed checkbox with file viewed state by @hatappi in https://github.com/hatappi/guidiff/pull/18
- chore: unify version declaration and add package license metadata by @hatappi in https://github.com/hatappi/guidiff/pull/19
- feat: publish guidiff to npm as prebuilt binaries by @hatappi in https://github.com/hatappi/guidiff/pull/20
- fix(ui): raise base font size from 12px to 14px by @hatappi in https://github.com/hatappi/guidiff/pull/21
- feat(ui): auto-close the done screen after 10 seconds by @hatappi in https://github.com/hatappi/guidiff/pull/22
- feat(ui): float the file comment form below the sticky file header by @hatappi in https://github.com/hatappi/guidiff/pull/23
- ci: automate releases with tagpr and npm trusted publishing by @hatappi in https://github.com/hatappi/guidiff/pull/24
- fix: make typecheck work under bun's isolated install layout by @hatappi in https://github.com/hatappi/guidiff/pull/26
- feat: suggest code changes from a review comment by @hatappi in https://github.com/hatappi/guidiff/pull/27

## [v0.2.4](https://github.com/hatappi/guidiff/commits/v0.2.4) - 2026-07-24

- Scaffold bun workspaces monorepo and add schema contracts by @hatappi in https://github.com/hatappi/guidiff/pull/1
- Collect git diffs and persist per-file viewed state by @hatappi in https://github.com/hatappi/guidiff/pull/2
- Add review API server and blocking CLI entrypoint by @hatappi in https://github.com/hatappi/guidiff/pull/3
- Add React review UI with full diff view by @hatappi in https://github.com/hatappi/guidiff/pull/4
- Add review interactions: comments, guide pane and submit flow by @hatappi in https://github.com/hatappi/guidiff/pull/5
- Single-binary build, Claude Code plugin, and README by @hatappi in https://github.com/hatappi/guidiff/pull/6
- Guide-driven section navigation and dark mode by @hatappi in https://github.com/hatappi/guidiff/pull/7
- Boundary-synced continuous scrolling and file-exclusive guide sections by @hatappi in https://github.com/hatappi/guidiff/pull/8
- feat(ui): Linear-style single scroll flow with overview accordion by @hatappi in https://github.com/hatappi/guidiff/pull/9
- Improve file-changes comment UX: cmd+enter, drag selection, file comments by @hatappi in https://github.com/hatappi/guidiff/pull/10
- docs: add CLAUDE.md for Claude Code guidance by @hatappi in https://github.com/hatappi/guidiff/pull/11
- docs(skill): keep importance labels out of guide section titles by @hatappi in https://github.com/hatappi/guidiff/pull/13
- fix(ui): unify button styles and add pointer cursor by @hatappi in https://github.com/hatappi/guidiff/pull/12
- feat(ui): make the overview panel itself the collapse control by @hatappi in https://github.com/hatappi/guidiff/pull/14
- fix(ui): keep file header visible while scrolling long diffs by @hatappi in https://github.com/hatappi/guidiff/pull/15
- docs: require dogfooding freshly built binary to verify changes by @hatappi in https://github.com/hatappi/guidiff/pull/16
- fix(ui): render line breaks in guide summaries and descriptions by @hatappi in https://github.com/hatappi/guidiff/pull/17
- feat(ui): sync section reviewed checkbox with file viewed state by @hatappi in https://github.com/hatappi/guidiff/pull/18
- chore: unify version declaration and add package license metadata by @hatappi in https://github.com/hatappi/guidiff/pull/19
- feat: publish guidiff to npm as prebuilt binaries by @hatappi in https://github.com/hatappi/guidiff/pull/20
- fix(ui): raise base font size from 12px to 14px by @hatappi in https://github.com/hatappi/guidiff/pull/21
- feat(ui): auto-close the done screen after 10 seconds by @hatappi in https://github.com/hatappi/guidiff/pull/22
- feat(ui): float the file comment form below the sticky file header by @hatappi in https://github.com/hatappi/guidiff/pull/23
- ci: automate releases with tagpr and npm trusted publishing by @hatappi in https://github.com/hatappi/guidiff/pull/24
