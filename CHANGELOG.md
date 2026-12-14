# Changelog

## 0.8.10-rc.1

- Stop pending Remote discovery and prevent late bootstrap, sidebar and toast work from restarting timers after browser plugin unload.

## 0.8.9

- Accept the DSH 0.2.1-rc.5 through 0.3 compatibility window for the Typert
  peer. Required capability checks remain fail-closed.

## 0.8.8 (2026-11-14)

- Correct Cordis and Schemastery peer ranges to their actual library versions.
  Use npm-compatible Typert prerelease ranges and cover the supported peer tuples.
- Pin the release toolchain and publish the same packed tarball attached to the release.

## 0.8.7 (2026-10-29)

- The composer-dock issue popover is now portaled to `document.body`. The
  conversation shell gives the composer its own compositor layer, so a
  `position: fixed` popover inside it was positioned against that transformed
  ancestor instead of the viewport and appeared far from the chip. With the
  portal, the viewport coordinates measured from the chip put the popover
  directly above it.

## 0.8.6 (2026-10-29)

- The machine prompt is no longer shown in the transcript. `composeHandoffPrompt`
  wraps it in invisible brackets; the model still receives the complete prompt
  (heading, link, metadata table, requirement), while the UserText rule replaces
  the bracketed block with only the issue card. The user's own appended text stays
  visible after the closing bracket.
- Messages sent before the brackets existed fall back to hiding the heading and
  the known prompt tail through the requirement line, so their transcript also
  collapses to the card plus the user text.

## 0.8.5 (2026-10-29)

- Updated the default handoff prompt to the requested wording: the requirement
  line is now `要求：先读 Issue 正文与关联 PR，确认验收标准后再动手，完成后跑相关测试并回报。`
  (the old `用 subagent_codex 执行具体改动` sentence is gone).
- Migration also upgrades the previous table default and its requirement-less
  edit to the new template, so existing profiles see the new prompt without
  manually resetting; a table prompt with a different requirement is preserved.

## 0.8.4 (2026-10-29)

- The sent-message card matcher now accepts the whitespace handoff marker before
  the prompt heading; without this the leading hair space hid the heading from
  the UserText rule and 0.8.3 messages fell back to plain text.

## 0.8.3 (2026-10-29)

- The draft marker is now a single **hair space** (`U+200A`, Unicode whitespace).
  That keeps the card visible, makes `/command` and `@reference` typed after the
  card work (the trigger sees a token boundary and the command leading guard's
  `trim()` removes the marker), and—because it is whitespace—never accumulates
  into the visible indentation seen in 0.8.2. The re-injection repair that caused
  those growing spaces is gone.
- A sent user message now shows the same 240×64 issue card: a UserText rule matches
  the prompt heading (`处理 GitHub Issue：owner/repo#number title`) and folds the
  table's state into the card. The card links to the issue URL. The metadata table
  still renders as a table below it.
- The rule and renderer are registered through `uiConversation.userText` and
  `conversation.user.text.node`, so existing messages are upgraded too.

## 0.8.2 (2026-10-29)

- Typing a slash command or a skill reference after the pending card now works:
  the invisible draft marker ends with a regular space, so the trigger token is
  preceded by whitespace instead of being glued to a non-whitespace marker.
- The composer card is a real link to the issue (opens the issue URL), not a panel
  navigation; the remove control stays a sibling so it never triggers the link.
- Sent user text keeps a clickable issue reference: a UserText rule matches
  `owner/repo#number` (the prompt's own heading) and renders a GitHub chip in the
  transcript. Both the composer card and the transcript chip open the issue URL;
  the metadata table stays a real table.

## 0.8.1 (2026-10-29)

- Typing in the composer no longer removes the pending issue card. The invisible
  draft marker is now seeded as the new Session's initial prompt (instead of being
  written by an effect after the composer mounted), so it exists before the first
  keystroke; the card also no longer withdraws just because a draft update did not
  carry the marker. If an editor normalizes the marker away, the composer adds it
  back once per distinct draft without overwriting the typed text.
- Restored clear-to-cancel once the marker was definitely present: emptying the
  composer withdraws the card locally (the store keeps the handoff so a Workspace
  transfer can still recover it).

## 0.8.0 (2026-10-29)

- The pending handoff now looks like DSH's own draft attachment: a 240×64
  rounded card with the GitHub glyph, `owner/repo#number`, state + title, and a
  hover-only remove control. It is no longer a small pill floating over the
  editor: the composer reserves the card's height, so the caret and typed text
  can never land on top of it, and the card itself is not editable.
- Switching Workspace no longer loses the card. The card lives in an invisible
  draft sentinel (`U+2063` + zero-width space), which DSH transfers with the
  draft to the new Session; the remounted composer recovers the card from the
  store. The card is cleared only on send, explicit remove, or a new handoff.
- The default handoff prompt now uses a Markdown metadata table, so the prompt
  renders as a real table in the transcript. Pre-table prompts of the old shape
  are migrated once on load; Settings' Reset to default applies the new template.
- Added render-smoke coverage for the pending card and unit coverage for the
  sentinel and prompt migration.

## 0.7.1 (2026-10-29)

- The composer dock's linked-issue chip now refreshes its card from GitHub: a new
  `linkedCards` Remote method batches aliased `issue(number:)` lookups for the
  linked numbers (body excluded), and the store refreshes the chips when links are
  loaded, when the panel polls, when the window regains focus, and whenever the
  issue appears in the loaded list. Closing an issue (or a stale placeholder for a
  link restored after restart) now turns the dot red instead of leaving it green.
- Added a render-smoke assertion that a closed linked issue renders the red dot.

## 0.7.0 (2026-10-29)

- Fixed the milestone filter never reaching GitHub: the Host's Remote wire
  validator (`normalizeRequest`) whitelisted request fields but not `milestone` /
  `milestoneNumber`, so the client's filters were silently dropped before the
  list query. The validator now accepts both (and has regression tests).
- The detail pane renders the **complete** issue body as sanitized GitHub-flavored
  Markdown (headings, lists, task lists, code blocks, tables, links, images)
  instead of a fixed-height box of raw text; the pane is wider (420px) and
  scrolls independently.
- Faster interactions:
  - filter changes update the select and start the list request immediately, while
    the preference save runs in parallel (one round trip instead of two);
  - bootstrap reads status, preferences and the scope catalog concurrently and
    picks default organization/repository without extra list requests;
  - the detail body and its mentioned-PR timeline are fetched in parallel, so the
    pane shows as soon as the body arrives.
- Dependencies `marked` and `dompurify` are build-time dev dependencies bundled
  into the browser half; the published package still installs nothing extra.

## 0.6.0 (2026-10-29)

- The project filter is gone. The cascade is now **organization → repository →
  milestone → assignee → state**: the organization and repository are required,
  the first organization and its first repository are selected automatically, and
  the repository is a plain dropdown (no searchable "all repositories" state).
- The repository dropdown only lists repositories of the selected organization, and
  the milestone dropdown is loaded from that repository (open and closed
  milestones). Changing organization or repository resets the dependent choices.
- Listing now uses the repository's exact `issues` connection with server-side
  `filterBy`, instead of the global search. State, assignee and milestone filters
  are applied by GitHub, `totalCount` is authoritative, and `@me` is resolved to
  the viewer's login. This fixes the milestone filter not narrowing the list: the
  connection wants the milestone *number* (`filterBy.milestoneNumber`), not its
  title; a title-only request falls back to the search qualifier.
- Removed the Projects v2 scope warning from Settings and the project-related
  documentation.
- The fixed toolbar / independent list and detail scrolling from 0.5.0 are
  unchanged.

## 0.5.0 (2026-10-29)

- The panel's cascade toolbar is now a fixed strip: the page title, the six-field
  filter row (organization / project / repository / milestone / assignee / state)
  and the search stay in place while only the issue list scrolls. The detail pane
  is a second, independently scrollable column.
- The six filters are one weighted grid row at normal widths (the repository and
  milestone fields are wider); narrow windows fall back to wrapping.
- New milestone filter: a dropdown populated from the selected repository's
  milestone list (or accumulated from loaded issues in an all-repositories scope).
  It is persisted with the other filters and sent as a `milestone:"..."` search
  qualifier (or the repo-issues `filterBy.milestone` filter). Projects v2 boards
  have no milestone filter, so the control is disabled there.
- A headless render check of the panel layout keeps the toolbar fixed and verifies
  that list and detail scroll separately (development aid, not shipped).

## 0.4.7 (2026-10-28)

First public release. Earlier numbered entries were development snapshots before the package was published.

- Redesigned the detail pane's action and session areas. Primary actions are now
  two real buttons with icons and equal height ("open session" primary, "new
  session" outlined); "open on GitHub" and "copy prompt" moved to subtle inline
  actions on the right. The linked-session list explains itself and gives each
  entry a status dot, title/workspace, an "open" button and an "unlink" button
  with a tooltip that unlinking never deletes the Session. The pane close control
  is now named "close detail" so it cannot be confused with unlinking.

## 0.4.6

- The linked issue chip under the composer shows the issue state as a colored dot
  (green open, red closed) instead of the "open/closed" words.
- Issue detail is split into a fast body request plus a lazy cross-referenced-PR
  request. The pane renders title/milestone/labels/assignees/linked PRs straight
  from the list card while the body loads; the mentioned-PR section shows a
  loading hint. Measured on mesh#2469: full detail cold ~5.0s -> body-only cold
  ~2.4s / warm ~0.6s; the timeline leg (~3.6s cold) loads after the pane is
  visible. Chips no longer trigger a detail request each (list lookup or
  placeholder instead).
- The detail pane now offers both actions when the issue is already linked:
  "enter Session" (most recent link) and "new Session for this issue". The
  handling-session list still lets you enter any linked Session; multiple links
  per issue are allowed (up to 20).

## 0.4.5

- The in-composer issue card now shows only the GitHub icon, `org/repo#number`
  and the remove control; the issue state ("open") belongs to the linked chip
  below and was redundant inside the card.
- Fix: sending could fail to record the issue link when the composer skipped the
  transient submitting phase (fast send). The intercepted send now confirms the
  draft cleared after submitting and records the link from that result; the phase
  observation stays as a backup (the link write is idempotent).

## 0.4.4

- The in-composer issue card no longer shows the redundant "pending" badge: the
  card itself is the pending state. It now shows only the issue icon,
  `org/repo#number`, the issue state (open/closed) and the remove control.

## 0.4.3

- The pending issue card now *is* the prompt: the composer stays empty (only an
  invisible placeholder keeps the native send enabled), the user may type extra
  instructions, and clicking send or pressing Enter converts the card into the
  rendered issue prompt plus the user's text and submits it. The card disappears
  and the linked chip appears below once the send is observed.
- Clearing the input or removing the card still withdraws the handoff and writes
  no link.
- `composeHandoffPrompt` is a pure, unit-tested helper; the send gesture is
  intercepted at the native submit button and the editor's Enter key.

## 0.4.2

- The pending issue now renders as a small chip inside the composer card itself
  (the `conversation.input.overlay` floating layer), matching the attachment-row
  style: `[issue icon] org/repo#number state pending x`. The prompt starts on the
  line below so nothing overlaps. The official attachment rail is untouched, so
  images/files keep their thumbnails, upload progress and drag-drop.
- Linked chips stay in the dock under the composer and still show logo, state,
  organization/repository and number with a detail popover.

## 0.4.1

- The pending handoff is now a proper attachment-style issue card above the
  composer: issue logo, state, `org/repo#number`, title, a pending badge, an open
  in panel action and remove. The prompt template is written into the input, so
  the user can append instructions before sending.
- The linked chip under the composer now carries the issue logo, its state label
  (open/closed), the organization/repository and the issue number; clicking it
  still opens the detail popover.
- If the issue is already linked, the panel's button is "enter Session" and no
  card is staged; the linked chip appears in that Session's composer dock.

## 0.4.0

- One-click handoff now opens a fresh Session instead of using the on-screen one.
  The Workspace is resolved by: source Session > a Session already linked to the
  same repository > directory/title matching the repository name > Host default.
- The pending handoff appears as an attachment-like bar above the composer
  (`pending · org/repo#number · title · open in panel · remove`), which is also
  visible in a blank new Session where the composer dock row below the input is
  not rendered. It is stamped with its target Session so no other composer can
  steal it.
- Only an observed send records the link; clearing or removing the pending bar
  withdraws it without writing anything.
- Dragging from the right column still stages into the current Session and shows
  the same pending bar.

## 0.3.1

- Fix: clearing the composer no longer records a handoff. Only an observed send
  (the composer entering `submitting`/`adjudicating` with the issue marker in the
  draft) links the issue to the Session; emptying or replacing the draft now just
  withdraws the pending chip and writes no link.
- Fix: a pending handoff can be stamped with its target Session (the drag drop
  path does), so only that Session's composer can consume it.
- The one-click handoff still lands in the on-screen Session; the earlier attempt
  to open a new Session was reverted because a blank Session does not render the
  composer dock, leaving the pending chip invisible.

## 0.3.0

- Co-visible right-column `Issues` tab: the same cascade-filtered list beside the
  Conversation; a header button or the right column's own add menu opens it.
- Drag an issue row from the right column into the composer to hand it to the
  current Session (the window accepts the drop; the right column itself cancels).
  The one-click handoff and the drop share one path.
- The composer chip moved to the compact dock under the input, names the
  organization (`org/repo#number`), and opens a detail popover with milestone,
  priority, linked PR, handling Session, and the open/unlink actions.
- The cascade toolbar is one aligned five-column grid; the repository count lives
  in the field placeholder.
- A persisted link now draws its chip immediately (degraded until the issue detail
  arrives) instead of waiting for the GitHub request.

## 0.2.0

- Cascade scope: organization → project/repository → assignee → state, with the
  organization, project and repository remembered across restarts.
- Organizations are the union of GraphQL and `/user/orgs`, so private
  memberships appear; organization repositories load on demand (all of them,
  forks included).
- Projects v2 items are filtered by GitHub's own filter DSL (open/closed,
  assignee) instead of scanning the first page locally, and the project `Status`
  field is shown on cards.
- Issue ↔ session handoff links: a staged prompt becomes a recorded handoff when
  it is submitted; the composer shows attachment-like chips with the issue, and
  the panel shows which session is handling an issue with a button to open it.
- Reliability: client services are read through a lazy `ctx.get` bridge (a Cordis
  context property read for an undeclared service threw and blanked the panel);
  clearing a filter over the Remote wire uses `null`, and an orphan project id is
  dropped on load. An offline `react-dom/server` render smoke test now covers the
  panel, dock, sidebar and drop target.

## 0.1.0

- First working version: GitHub panel (assigned/created/open/repo/project views,
  issue detail with milestone, labels, priority, assignees, linked and mentioned
  pull-request status), composer handoff strip with drag-and-drop, GitHub settings
  page (auth status, handoff behavior, prompt template).
- Host half reads the token from the `gh` CLI, talks GitHub GraphQL, and exposes
  the data over a self-mounted Typert Remote namespace; the browser never sees a
  token.
- Read-only by design.
