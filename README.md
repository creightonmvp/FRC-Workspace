# FRC Engineering Workspace

A frontend prototype for a shared engineering workspace for FRC teams 1810 and 9316.

## Live prototype

https://creightonmvp.github.io/FRC-Workspace/

## Run locally

```bash
npm install
npm run dev
```

## Current prototype features

- Dashboard for both teams, project search, and project details.
- Create projects with descriptions and design goals.
- Subsystem navigation and nested local folders.
- Rename, copy, move, and delete project actions.
- Engineering notes and testing records saved in this browser.
- Per-project discussion comments.
- Project file attachments with download and remove controls.
- JSON backup and restore for local workspace data.
- Approved supplier link directory.
- CAD workspace guidance and Onshape link.
- AI design-review checklist prototype.

## Important limitations

This is still a frontend prototype. Projects, folders, notes, tests, discussions, and attachments are stored in the current browser; they are not shared with other students or computers. Browser storage can be cleared or run out of space, so use the backup feature.

The hardware page is a supplier link directory, not a verified live parts catalog. The CAD page is not a 3D CAD editor. The AI page is not connected to a live AI engineering service. There is no secure login, account management, server-side permissions, shared database, or real-time collaboration yet.

## Development roadmap

See [ROADMAP.md](./ROADMAP.md) for the complete feature queue, status definitions, and infrastructure-dependent work.
