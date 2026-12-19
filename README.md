# FRC Engineering Workspace

A first-stage frontend prototype for a shared engineering workspace for FRC teams 1810 and 9316.

## Run locally

```bash
npm install
npm run dev
```

## Current prototype

- Workspace dashboard for both teams
- Team selector and project search
- Project cards and a project detail drawer
- Demo project creation flow
- Subsystem navigation
- Responsive layout

## Important limitations

This is currently a frontend-only prototype. Project creation is held in browser memory and is not shared between users or persisted after refresh. The dashboard includes sample data.

Not yet implemented: secure account creation/login, administrator-managed permissions, database and file storage, CAD editing/rendering, real-time collaboration, comments, version history, hardware catalog integrations, and AI engineering operations. These require a backend, storage, and additional engineering work before team use.

## Planned next stages

1. Authentication, administrator account management, and role-based permissions.
2. Persistent projects, folders, and file storage.
3. CAD import/view/export foundation.
4. Comments, version history, and collaboration.
5. Hardware library and engineering assistant integrations.
