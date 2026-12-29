<div align="center">

# Kanban Board

**Organize your work. Simplify your workflow.**

A fast, accessible, production-quality Kanban app built with React, TypeScript and Zustand.
Drag-and-drop boards, filters, undo, dark mode, and your data stays in your browser.

[**Live Demo**]([YOUR-LIVE-URL](https://kanban-board-gamma-black.vercel.app/)) · [Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started)

![CI](https://github.com/Ganesanpa/kanban-board/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-180%2B-success)
![Accessibility](https://img.shields.io/badge/a11y-axe_tested-success)

![Landing page](doc/LandingPage.png)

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
<img src="doc/LandingPage.png" alt="Kanban Board Landing Page" width="100%" />
</div>

### Main Board

<div align="center">
<img src="doc/MainBoardPage.png" alt="Kanban Board Main Board Page" width="100%" />
</div>

### Boards Page

<div align="center">
<img src="doc/BoardsPage.png" alt="Kanban Boards Page" width="100%" />
</div>

### Task Management

<div align="center">
<img src="doc/taskPage.png" alt="Kanban Task Management Page" width="100%" />
</div>

### Light and Dark Themes

<table>
<tr>
<th>Light Theme</th>
<th>Dark Theme</th>
</tr>
<tr>
<td><img src="doc/LightTheme.png" alt="Kanban Board Light Theme" width="100%" /></td>
<td><img src="doc/DarkTheme.png" alt="Kanban Board Dark Theme" width="100%" /></td>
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

## Deployment

The app is a static single-page build and deploys to any static host.

**Vercel (used for the live demo)**

1. Push the repo to GitHub
2. Import it at [vercel.com/new](https://vercel.com/new)
3. Keep the detected settings: build command `npm run build`, output directory `dist`

`vercel.json` rewrites unknown paths to `index.html`, so deep links such as `/boards/...` survive a refresh. For Netlify, `public/_redirects` does the same job.

Every push to `main` runs the CI workflow (typecheck, tests, build) in `.github/workflows/ci.yml`.

## Author

**Ganesan P**
B.E. Computer Science and Engineering, Mount Zion College of Engineering and Technology

- GitHub: [@YOUR-USERNAME](https://github.com/Ganesanpa)
- LinkedIn: [YOUR-LINKEDIN](www.linkedin.com/in/ganesan-p-a96614298)
- Live demo: [YOUR-LIVE-URL](YOUR-LIVE-URL)

If you find this project useful, a star on the repo is appreciated.
