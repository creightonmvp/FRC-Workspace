# FRC Engineering Workspace — Development Roadmap

This is the living feature queue for the FRC Engineering Workspace for teams 1810 and 9316. Statuses describe what is actually present in the repository; a planned item is not considered complete just because it is described here.

## Status key

- **Done (prototype):** implemented in the current frontend, usually using this browser's local storage.
- **Next:** the next practical development priorities.
- **Planned:** agreed product requirements that still need implementation.
- **Infrastructure-dependent:** requires a secure backend, database, file storage, CAD engine, or external service.

## Done — frontend prototype

- [x] Dashboard with both teams, sample projects, team selector, and project search.
- [x] Project cards and project detail drawer.
- [x] Create projects with a description and design goal/mechanism details.
- [x] Subsystem navigation and local folder creation, including nested folders.
- [x] Rename, copy, move, and delete project actions in the prototype.
- [x] Engineering notes: create, save, and delete locally.
- [x] Testing records: create, save, and delete locally.
- [x] Per-project discussion comments with author label and timestamp; local delete action.
- [x] Attach multiple files to a project, list/download/remove them locally.
- [x] JSON backup and restore for projects, folders, notes, tests, discussions, and project attachments.
- [x] Hardware library landing page linking to the six approved suppliers.
- [x] CAD workspace landing page with Onshape link and CAD workflow guidance.
- [x] AI assistant prototype that produces a static design-review checklist (not a connected AI service).
- [x] GitHub Pages deployment workflow.

## Next — practical frontend work

1. [ ] Improve project and subsystem organization: clearer project metadata, folder browsing, and empty states.
2. [ ] Add administrator-only workspace structure controls in the prototype: manage official subsystem names and protect official folders from ordinary edits.
3. [ ] Add a people-and-access management prototype: manually created user records, viewer/designer roles, and per-subsystem edit assignments. This is UI-only until backed by secure authentication and server-side authorization.
4. [ ] Improve the activity/history view so local actions are easier to review.
5. [ ] Improve project discussions with clearer editing context and better attachment handling.
6. [ ] Add hardware catalog data structures and filters before attempting supplier data synchronization.

## Planned — product features

### Accounts and permissions
- [ ] No public signup; workspace owner/admin creates accounts.
- [ ] Viewer and designer roles; users cannot self-elevate permissions.
- [ ] Admin-managed account access and password resets.
- [ ] Everyone can view both teams' work.
- [ ] Designers receive explicit subsystem assignments; assignment does not automatically grant edit rights.
- [ ] Restrict the official robot assembly to assigned people.
- [ ] Owner-only creation, deletion, and renaming of official subsystem folders.

### Projects, folders, and collaboration
- [ ] Personal folders for each student, with nested folders and personal experiments/mechanisms.
- [ ] Copy parts or mechanisms from personal work into team subsystems as independent copies.
- [ ] Autosave, version history, restore, and change attribution.
- [ ] Shared multi-user editing with live presence and conflict handling.
- [ ] Project chat/comments, with optional references to a part or CAD location.
- [ ] Global search across projects, CAD parts, hardware, drawings, tests, and engineering notes.
- [ ] Dashboard showing both teams, project activity, active users, and updates.

### CAD workspace
- [ ] Large interactive 3D workspace with parts/tools, parameter controls, and AI assistant.
- [ ] Mechanism templates with adjustable dimensions, wheel sizes, shaft spacing, ratios, mounting holes, angles, clearances, motors, and materials.
- [ ] Recommend a starting template using design goal, envelope, selected hardware, and team knowledge.
- [ ] Keep customized designs separate from original templates.
- [ ] Submit reusable templates for owner approval (Draft/Pending/Approved/Rejected).
- [ ] Decimal-inch display; accept fractions and decimals; accurate internal calculations.
- [ ] Measurement tools for distances, angles, hole spacing, clearances, shaft spacing, bearing alignment, and bolt circles.
- [ ] Import common CAD formats and preserve the original imported file.
- [ ] Manual export on request (STEP/STP, STL, 3MF, DXF, and other supported formats).
- [ ] Generate engineering drawings only when explicitly requested, with review before finalizing.

### AI-assisted engineering
- [ ] Build a mechanism from a description or piece by piece.
- [ ] Use exact selected hardware and dimensions; never invent parts or silently substitute requirements.
- [ ] Preview all proposed changes with before/after views and a list of changed dimensions/components.
- [ ] Require explicit approval before applying changes; preserve the original design.
- [ ] Check mounting, clearances, collisions, movement range, and robot envelope.
- [ ] Recommend only real products from approved suppliers and show source/part information.
- [ ] Learn from team designs, documented lessons, and past failures.

### Hardware library
Approved supplier sources:
- [REV Robotics](https://www.revrobotics.com/)
- [AndyMark](https://www.andymark.com/)
- [West Coast Products](https://wcproducts.com/)
- [goBILDA](https://www.gobilda.com/)
- [SWYFT Robotics](https://swyftrobotics.com/)
- [McMaster-Carr](https://www.mcmaster.com/)

- [ ] Searchable, verified product catalog with manufacturer, part number, dimensions, material, weight, price when published, source, and CAD files.
- [ ] Filter by name, supplier, part number, category, dimensions, and material.
- [ ] Insert hardware into CAD, position/rotate, align faces/holes, assemble, and check collisions.
- [ ] Guided mechanism setup that collects required hardware categories and student selections before generation.
- [ ] Support quantities, multiple components, intended purpose, and location.
- [ ] Flag missing or incompatible hardware rather than guessing.

### Engineering checks, calculations, and testing
- [ ] On-demand checks for collision, clearance, mounting, hole alignment, hardware fit, envelope, and movement.
- [ ] Calculators for gear ratios, motor RPM/output speed, wheel speed, linear speed, torque, force, mechanical advantage, power, and efficiency.
- [ ] Explain assumptions and show calculation inputs/results.
- [ ] Motion simulation for intake, elevator, shooter, and other mechanisms using actual geometry.
- [ ] Game-piece movement simulation based on actual mechanism geometry.
- [ ] Engineering knowledge base of designs, versions, checks, problems, and lessons learned.
- [ ] Testing log with problem, affected mechanism/part, suspected cause, fix, result, media, and test details.
- [ ] Robot test database for RPM, cycle time, throughput, battery performance, reliability, failures, match performance, and revisions.
- [ ] Compare CAD predictions with measured robot results.

## Infrastructure-dependent work

These items cannot be made genuinely shared or secure by frontend-only code:

- [ ] Backend API and database for shared projects, folders, notes, tests, discussions, and permissions.
- [ ] Secure authentication, account provisioning, password reset, and server-side role enforcement.
- [ ] Shared file/object storage with access controls and upload limits.
- [ ] Real-time collaboration and reliable conflict resolution.
- [ ] CAD geometry kernel/viewer/import/export pipeline and drawing generation.
- [ ] Connected AI service with controlled access to project and hardware data.
- [ ] Supplier catalog ingestion and ongoing product/CAD-file verification.
- [ ] Engineering simulation services where browser-side calculations are insufficient.

## Current prototype limitations

The current website is a frontend prototype. Local records and attachments are stored in the browser, so they are not shared between students or computers. Browser storage can be cleared or run out of space; use the JSON backup feature. The current hardware page is a supplier link directory, not a verified parts database. The CAD page is a workflow landing page, not a 3D CAD editor. The AI page is a checklist prototype, not a live AI engineering system. There is no secure account system yet.
\n\n## Remaining implementation boundary\n\nPeople & Access and Workspace structure are local planning tools only. They do not authenticate users or enforce access. GitHub Pages is static hosting and cannot safely provide shared account records, private credentials, or server-side authorization. Secure account creation/password resets, shared database and file storage, cross-device data, realtime collaboration/presence, durable version history/audit trail, CAD import/geometry editing/export/drawings, verified supplier product synchronization, connected AI, and geometry-based simulation/checks remain infrastructure-dependent.\n