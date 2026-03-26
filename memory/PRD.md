# EventCraft - Professional Event Planner

## Problem Statement
Build a full event planner application (not limited to weddings). Support all event types, beautiful polished design with rich detail views, comprehensive planning features.

## Architecture
- **Frontend**: React 18 + Framer Motion + React Router + Recharts
- **Backend**: FastAPI (Python) + MongoDB
- **Auth**: JWT-based custom authentication
- **Design**: Playfair Display (headings) + DM Sans (body), organic earthy palette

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

## What's Been Implemented

### V1 (Jan 2026)
- [x] Landing page with hero, features grid, event types, testimonials, CTA
- [x] JWT authentication (register/login/logout)
- [x] Dashboard with event overview stats, filtering, search
- [x] All CRUD operations for Events, Vendors, Budget, Guests, Tasks, Seating
- [x] Event detail page with 6 tabbed views

### V2 Enhancement (Jan 2026)
- [x] **Clickable feature cards** on landing page with detailed modal overlays (image, description, key capabilities for each feature)
- [x] **Image mosaic hero** with 4-image grid layout
- [x] **Stats bar** with platform statistics
- [x] **Enhanced dashboard** with:
  - Welcome banner with date, personalized greeting, image gallery
  - 5 stat cards with icons and trend indicators
  - Task progress bar with percentage
  - Budget usage progress bar with over-budget warnings
  - Color-coded event type bars on cards
- [x] **Typography upgrade**: Playfair Display (headings) + DM Sans (body)
- [x] **Images throughout**: Hero mosaic, feature cards, event type cards, welcome banner, auth page
- [x] **Dark event types section** with image thumbnails
- [x] **Enhanced CTA section** with decorative elements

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
- Dark mode toggle

## Next Tasks
1. Google Calendar integration when user provides credentials
2. Inline editing for all data tables
3. Event analytics with charts/graphs
