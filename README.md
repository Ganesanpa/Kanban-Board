<div align="center">

# Kanban Board

**Organize your work. Simplify your workflow.**

A fast, accessible, production-quality Kanban app built with React, TypeScript and Zustand.
Drag-and-drop boards, filters, undo, dark mode, and your data stays in your browser.

[**Live Demo**](YOUR-LIVE-URL) · [Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started)

![CI](https://github.com/YOUR-USERNAME/kanban-board/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-180%2B-success)
![Accessibility](https://img.shields.io/badge/a11y-axe_tested-success)

![Landing page](docs/LandingPage.png)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Data Model](#data-model)
- [Keyboard and Accessibility](#keyboard-and-accessibility)
- [Testing](#testing)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Overview

Kanban Board is a portfolio-grade productivity app inspired by tools like Linear and Trello. It is built to show how a real front-end product is engineered: normalized state, validated persistence, accessible drag and drop, URL-driven filters, and a thorough test suite.

**Design goals**

| Goal | How it is met |
|---|---|
| Feels instant | Normalized state, per-card subscriptions, `memo`, one store write per drag |
| Never loses data | Versioned localStorage, Zod validation, integrity repair, undo for deletes |
| Works for everyone | Keyboard drag and drop, screen-reader announcements, axe-tested pages |
| Works everywhere | Mobile-first layout, touch-sized controls, safe-area support |
| Easy to maintain | Feature-based folders, pure logic separated from UI, strict TypeScript |

---

## Screenshots

### Landing Page

<div align="center">
<img src="docs/LandingPage.png" alt="Kanban Board Landing Page" width="100%" />
</div>

### Main Board

<div align="center">
<img src="docs/MainBoardPage.png" alt="Kanban Board Main Board Page" width="100%" />
</div>

### Boards Page

<div align="center">
<img src="docs/BoardsPage.png" alt="Kanban Boards Page" width="100%" />
</div>

### Task Management

<div align="center">
<img src="docs/taskPage.png" alt="Kanban Task Management Page" width="100%" />
</div>

### Light and Dark Themes

<table>
<tr>
<th>Light Theme</th>
<th>Dark Theme</th>
</tr>
<tr>
<td><img src="docs/LightTheme.png" alt="Kanban Board Light Theme" width="100%" /></td>
<td><img src="docs/DarkTheme.png" alt="Kanban Board Dark Theme" width="100%" /></td>
</tr>
</table>

---

## Features

### Boards and tasks
- Multiple boards with a color, description and progress bar
- Custom columns that can be renamed, added, deleted, and flagged as **done** columns
- Rich tasks: description, **priority** (Low, Medium, High), color-coded **labels**, **due dates**, **assignees** and **checklists**
- Overdue detection that ignores completed tasks
- Per-board **members and labels** management

### Drag and drop
- Move cards between columns and reorder within a column
- Mouse, touch (press and hold) and full **keyboard** support
- Lifted drag overlay, live drop preview, Escape to cancel
- Screen-reader announcements that use real task and column names

### Find and focus
- Search across titles, descriptions and checklist items
- Filter by priority, label, assignee and due state (overdue, today, next 7 days, none)
- Sort by priority or due date without changing your manual order
- **Filters live in the URL**, so any view is shareable and survives a refresh

### Safety net
- **Undo** for deleted tasks, columns and boards, restored in their original position
- Confirmation dialogs for destructive actions
- Data validated and repaired on load, so corrupted storage cannot crash the app
- Error boundary that keeps navigation usable if a page fails

### Polish
- Dashboard with total, completed, pending and overdue stats
- Light, dark and system themes with **no flash on load**
- Responsive layout: collapsible sidebar, mobile drawer, snap-scrolling columns, full-screen modals on phones
- Toast notifications, empty states, skeleton-free instant loads
- Data synced between browser tabs

---

## Tech Stack

| Area | Technology |
|---|---|
| Framework | React 19 with Vite |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with semantic design tokens |
| State | Zustand with `persist` middleware |
| Routing | React Router |
| Drag and drop | @dnd-kit |
| Forms | React Hook Form and Zod |
| UI primitives | Radix UI (Dialog, Dropdown Menu) |
| Icons | Lucide React |
| Dates | date-fns |
| Notifications | Sonner |
| Testing | Vitest, React Testing Library, jest-axe |
| CI/CD | GitHub Actions, Vercel |

---

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

### Installation

```bash
git clone https://github.com/YOUR-USERNAME/kanban-board.git
cd kanban-board
npm install
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`).

> No environment variables or backend are required. All data is stored in your browser.

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run all tests once |
| `npm run test:coverage` | Run tests with a coverage report in `coverage/` |
| `npm run verify` | Typecheck, test and build (the same checks CI runs) |

---

## Project Structure

```
src/
├── app/               App shell, providers, theme and toaster wiring
├── components/
│   ├── ui/            Reusable primitives: Button, Input, Modal, DropdownMenu...
│   └── layout/        AppLayout, Sidebar, Topbar, MobileNav
├── features/
│   ├── landing/       Marketing page and static board preview
│   ├── dashboard/     Stats and recent boards
│   ├── boards/        Board view, columns, canvas (DnD), filters, settings
│   ├── tasks/         Task card, modal, form pieces, priority and due logic
│   └── theme/         Theme toggle and resolved-theme hook
├── stores/            Zustand stores, persistence, schema, integrity, snapshots
├── services/          Storage wrapper and undoable deletes
├── hooks/             Shared hooks
├── lib/               Pure helpers (dates, ids, theme, text)
├── routes/            Router configuration
├── types/             Shared domain types
└── test/              Test setup, helpers, a11y and flow tests
```

Code is grouped **by feature**, not by file type. Only genuinely shared code lives in the common folders.

---

## Architecture

### Normalized state

Boards, columns and tasks are stored as flat lookup tables linked by IDs instead of one nested tree.

```
boards:  { [id]: Board  { columnIds: string[] } }
columns: { [id]: Column { taskIds: string[], isDone } }
tasks:   { [id]: Task   { columnId, boardId, ... } }
```

Moving a task only touches two `taskIds` arrays. Each `TaskCard` subscribes to its own task, so editing one card re-renders one card.

### Drag preview is local, the store is written once

While dragging, a temporary layout lives in component state. The store is updated a single time on drop through `moveTask`. Pressing Escape simply discards the preview, so there is nothing to undo, and persistence writes once per drop instead of once per pixel.

### Pure logic, tested without a browser

Drag calculations (`dnd.ts`), filtering (`filters.ts`), statistics (`stats.ts`) and integrity checks (`integrity.ts`) are pure functions that take plain data. They are fully unit tested, which matters because jsdom has no layout engine for simulating real drags.

### Storage is untrusted input

Everything read from localStorage passes through two layers:

1. **Zod schemas** validate each entity on its own, including dates, so one bad task does not wipe a board.
2. **Mark-and-sweep repair** treats boards as roots, keeps everything reachable, fixes dangling references, and drops orphans.

Saved data is **versioned** with a `migrate` hook, so future schema changes upgrade old data automatically. Unreadable data is copied to a backup key before it can be overwritten.

### URL as the source of truth for filters

Search and filters are stored in the query string (`?q=bug&priority=high&sort=due`). That gives shareable links and working back and forward buttons. Updates use `replace`, so typing never floods the history. Stale values, like a deleted label, are sanitized away.

### Filters are a projection

Filtering and sorting only change what is displayed and never write to the store. Clearing them restores your exact manual order. Drag and drop pauses while a view is filtered, because reordering a partial list has no clear meaning.

### Undo without a global history stack

Because state is immutable, holding a reference to a deleted task is a perfect snapshot. Explicit restore actions put items back at their original position and report failure if their parent no longer exists. This avoids a generic undo stack that would also undo renames and drags.

### Design system with semantic tokens

Components use tokens such as `bg-surface` and `text-muted-foreground`, backed by CSS variables with light and dark values. Dark mode is a single class on `<html>`. An inline script in `index.html` applies the saved theme before first paint to prevent a flash.

### Responsive by capability, not only width

Breakpoints are combined with `(pointer: coarse)` for touch-sized targets and `(hover: hover)` for hover-only actions, so a 1024px tablet and a narrow desktop window each get the right behavior from the same DOM.

---

## Data Model

```ts
interface Board  { id; title; description; color; columnIds; members; labels; createdAt; updatedAt }
interface Column { id; boardId; title; taskIds; isDone }
interface Task   {
  id; boardId; columnId; title; description;
  priority: 'low' | 'medium' | 'high';
  labelIds; assigneeId: string | null;
  dueDate: string | null;      // yyyy-MM-dd
  checklist: { id; text; done }[];
  createdAt; updatedAt
}
```

A task counts as **completed** when it sits in a column marked `isDone`.

---

## Keyboard and Accessibility

| Key | Action |
|---|---|
| `Tab` | Move focus between cards, buttons and fields |
| `Enter` (on a card) | Open the task |
| `Space` (on a card) | Pick up the card |
| `Arrow keys` (while holding) | Move the card |
| `Space` (while holding) | Drop the card |
| `Escape` | Cancel a drag or close a dialog |

Other accessibility work:

- Skip-to-content links on every page
- Focus trapping and restoration in all dialogs and menus
- Labeled form fields with linked error and hint text
- Progress bars and status text exposed to assistive technology
- Respects `prefers-reduced-motion` and `prefers-color-scheme`
- Pinch zoom is never disabled
- Automated axe checks on the landing page, dashboard, boards and modals

---

## Testing

```bash
npm run test:run        # all tests
npm run test:coverage   # with coverage report
```

The suite has **180+ tests** in three layers:

- **Unit tests** for pure logic: stores, filters, drag calculations, persistence, integrity repair, schema validation
- **Component and integration tests** for full user flows: landing page to dashboard, create a board, add and edit a task, delete and undo, persistence across a reload
- **Accessibility tests** using jest-axe on every page and modal

Tests find elements by role and label, the way a user or screen reader would, so they fail when the real experience breaks. Color contrast cannot be computed in jsdom, so it is checked with Lighthouse.

---

## Deployment

The app is a static single-page build and deploys to any static host.

**Vercel (used for the live demo)**

1. Push the repo to GitHub
2. Import it at [vercel.com/new](https://vercel.com/new)
3. Keep the detected settings: build command `npm run build`, output directory `dist`

`vercel.json` rewrites unknown paths to `index.html`, so deep links such as `/boards/...` survive a refresh. For Netlify, `public/_redirects` does the same job.

Every push to `main` runs the CI workflow (typecheck, tests, build) in `.github/workflows/ci.yml`.

---

## Roadmap

- [ ] Backend API (FastAPI or Express with a database) behind the existing `services/` layer
- [ ] Authentication and per-user boards
- [ ] Real-time collaboration between members
- [ ] Column drag-and-drop reordering
- [ ] Task comments and activity log
- [ ] Import and export boards as JSON
- [ ] Route-level code splitting if the bundle grows
- [ ] End-to-end tests with Playwright

---

## Author

**Ganesan P**
B.E. Computer Science and Engineering, Mount Zion College of Engineering and Technology

- GitHub: [@YOUR-USERNAME](https://github.com/Ganesanpa)
- LinkedIn: [YOUR-LINKEDIN](www.linkedin.com/in/ganesan-p-a96614298)
- Live demo: [YOUR-LIVE-URL](YOUR-LIVE-URL)

If you find this project useful, a star on the repo is appreciated.
