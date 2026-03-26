# EventCraft - Professional Event Planner

## Problem Statement
Build a full event planner application (not limited to weddings). Support all event types, beautiful polished design, comprehensive planning features.

## Architecture
- **Frontend**: React 18 + Framer Motion + React Router
- **Backend**: FastAPI (Python) + MongoDB
- **Auth**: JWT-based custom authentication
- **Design**: Organic & Earthy theme (Cormorant Garamond + Manrope fonts)

## User Personas
1. **Event Planners** - Professional planners managing multiple events
2. **Corporate Managers** - Managing company events, conferences
3. **Individuals** - Planning personal celebrations (weddings, birthdays)

## Core Requirements
- All event types: Wedding, Corporate, Birthday, Conference, Social, Custom
- Event dashboard with stats overview
- Vendor management per event
- Budget tracker (estimated vs actual costs)
- Guest list & RSVP management
- Timeline / Checklist with priorities
- Seating arrangements with visual tables
- JWT authentication (register/login)

## What's Been Implemented (Jan 2026)
- [x] Landing page with hero, features bento grid, event types, testimonials, CTA
- [x] JWT authentication (register/login/logout)
- [x] Dashboard with event overview stats, filtering, search
- [x] Event CRUD (all 6 event types)
- [x] Vendor management (CRUD + category tracking)
- [x] Budget tracker (estimated/actual/paid tracking)
- [x] Guest list with RSVP toggling
- [x] Timeline/Checklist with priorities and completion
- [x] Seating arrangements with visual table display
- [x] Event detail page with tabbed navigation
- [x] Responsive, polished UI with animations

## Prioritized Backlog
### P0 (Deferred - User requested later)
- Google Calendar sync integration (credentials needed)

### P1
- Edit functionality for vendors, budget items, guests, tasks
- Drag-and-drop seating assignments from guest list
- Email invitations / RSVP links for guests

### P2
- Event templates for quick setup
- Export event data (PDF reports)
- Multi-user collaboration per event
- Notification system for upcoming deadlines
- Dark mode toggle

## Next Tasks
1. Google Calendar integration when user provides credentials
2. Inline editing for all data tables
3. Event analytics / reporting dashboard
