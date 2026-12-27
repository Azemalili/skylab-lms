# Administrator Redesign, Step 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the LMS the artboard's shared look, menu, table page and Overview without changing content or functions.

**Architecture:** New styles live in `src/styles/app.css` (importing `styles/app/*.css`), scoped under `.app-shell` and loaded after `index.css`, so sign-in is untouched. Rules only the old shell used are deleted from `index.css`. Three small shared components carry the layout changes.

**Tech Stack:** React 19, React Router 7, TanStack Query 5, plain CSS, Vitest 4.

**Spec:** `docs/superpowers/specs/2026-12-27-admin-redesign-design.md`

## Global Constraints
- No change outside `lms-frontend/` and `docs/`; no API call, permission check or visible string changes.
- Only new words: "Më shumë", "Më shumë veprime", "Navigimi i shpejtë".
- Breakpoints: 1280px (narrow menu), 1024px (bottom menu), 640px (phone).
- Touch targets at least 44px from 1024px down; visible focus; reduced motion respected.
- Never run against the shared Filess database.

## Review Focus
- An archived row has no "Ndrysho": its first action must still be visible (RowActions test).
- A person with one action, or none: no empty "⋯" menu (RowActions test).
- "⋯" on the last row of a scrolling table: the menu must not be cut off (browser check).
- Parent and student have fewer menu items than the bottom menu has places (AppShell test).
- A long form in the side panel: the save button stays reachable (browser check).

### Task 1: Look and page heading
**Files:** Create `src/styles/app.css`, `src/styles/app/{tokens,shell,parts,overview}.css`, `src/components/layout/PageHeading.jsx`. Modify `src/main.jsx`, `src/styles/index.css`, `package.json`, and the heading in ResourcePage, OverviewPage, ApplicationsPage, AttendancePage, EvaluationsPage, PaymentsPage, TeachersPage, UsersPage, SettingsPage.
**Produces:** `PageHeading({ eyebrow, title, description, children })`; children are the actions.
- [ ] Add `@fontsource-variable/montserrat`; write tokens from the spec.
- [ ] Replace each `page-heading` block with `PageHeading`, passing the same strings.
- [ ] `npm test && npm run lint` pass; commit.

### Task 2: Menu
**Files:** Modify `AppShell.jsx`, `NavigationIcon.jsx`. Test `AppShell.test.jsx`.
- [ ] Test: an administrator sees all 13 menu labels in the original order; the bottom menu shows the first 5 and "Më shumë"; "Më shumë" adds `is-open` to the side menu; a student gets 2 items and "Më shumë".
- [ ] Run, see it fail; implement; run, see it pass; commit.

### Task 3: Side panel and row actions
**Files:** Modify `Modal.jsx`, `ResourcePage.jsx`, `ResourcePage.test.jsx`, and add `side` to the administrator pages' form pop-ups. Create `components/common/RowActions.jsx`. Tests `Modal.test.jsx`, `RowActions.test.jsx`.
**Produces:** `Modal({ …, side = false })`; `RowActions({ actions, name })` with `actions: [{ label, onClick, primary?, danger? }]`, falsy entries ignored.
- [ ] Tests: `side` adds `is-side` and ConfirmDialog has none; the `primary` action is visible, else the first; others appear after opening "Më shumë veprime"; Escape closes and returns focus; one action has no "⋯"; none renders nothing.
- [ ] Change the existing "Hiq" tests to open the menu first; the permission they prove stays the same.
- [ ] Run, see them fail; implement; run, see them pass; commit.

### Task 4: Overview
**Files:** Modify `OverviewPage.jsx`. Test `OverviewPage.test.jsx`.
- [ ] Test: with fixed data, the four numbers, labels and notes and the "Hapësira juaj SkyLab është e lidhur." section all appear.
- [ ] Implement as one bordered strip and one section; commit.

### Task 5: Check
- [ ] Compare page text before and after; look at 1440, 1180, 820 and 390px; run tests, lint and build.
