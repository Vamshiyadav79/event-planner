# EventCraft - Product Requirements Document

## Problem Statement
Full-stack Event Planning application ("EventCraft") with a "Boutique" Glassmorphism design, advanced interactive features, and strict access logic. Tech stack: React + FastAPI + MongoDB + Supabase Auth (keys) + Emergent LLM (Gemini 3 Flash) + Resend emails.

## Core Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) - all routes, MongoDB collections
- **Frontend**: React (`/app/frontend/src/`) - Glassmorphism UI, Tailwind CSS
- **Auth**: JWT-based with MongoDB users, Supabase keys in env
- **AI**: Gemini 3 Flash via Emergent LLM Key
- **Email**: Resend for nudge/reminder emails
- **Database**: MongoDB (events, guests, budget_items, seating, tasks, vendors, etc.)

## What's Been Implemented

### Completed Features (as of March 27, 2026)
1. **Full Auth System** - Register/Login with JWT, tier-based access (Starter/Professional/Trial)
2. **Events CRUD** - Create, read, update, delete events with type/status/date/budget
3. **Dashboard (Glassmorphism)** - KPI cards with Progress Rings, filter tabs, search, milestone sidebar, AI assistant slide-out panel, quick-start empty state cards
4. **Vendors CRUD** - Full vendor management with categories and status
5. **Budget Management (Interactive)** - 4 summary cards (Estimated/Actual/Paid/Remaining), inline editing of actual cost/paid amount, payment method dropdown, color-coded badges (Paid=Green, Partial=Yellow, Unpaid=Red), category icons, auto-calculated remaining balance
6. **Guest Management (Interactive)** - RSVP dropdown (Pending/Confirmed/Declined/Maybe), inline editing of name/email/meal, "+1" expanding sub-rows with name/meal fields, add/remove +1 functionality
7. **Seating Planner (Interactive)** - Floor plan dot-grid background, table cards with shapes (round/rectangle/square/oval), click-to-edit table name/shape/capacity, search-and-assign guests to tables, unassign with X button, occupancy-based border colors
8. **Timeline/Tasks** - Priority-sorted task list with toggle complete, progress bar
9. **Client Portal (Pro)** - Magic Links for read-only client access
10. **Smart-Nudge (Pro)** - RSVP/vendor reminders via email + in-app notifications
11. **AI Assistant (Pro)** - Gemini 3 Flash powered event planning assistant
12. **Pricing Page** - Starter ($9) vs Professional ($24) tiers
13. **Trial Gatekeeping** - 14-day trial, auto-downgrade to Starter when expired, redirect to Upgrade screen
14. **Upgrade Screen** - Professional feature list, pricing, CTA buttons
15. **Dark Mode** - Space Slate dark theme with neon blue accents, works across all components

### Backend PATCH Endpoints (for inline editing)
- `PATCH /api/events/{event_id}/guests/{guest_id}` - Inline guest updates
- `PATCH /api/events/{event_id}/budget/{item_id}` - Inline budget updates  
- `PATCH /api/events/{event_id}/seating/{table_id}` - Inline table updates
- `POST /api/events/{event_id}/seating/{table_id}/assign` - Assign guest to table
- `POST /api/events/{event_id}/seating/{table_id}/unassign` - Remove guest from table

## Testing Status
- Backend: 100% (27/27 tests passed) - `/app/test_reports/iteration_4.json`
- Frontend: 100% (all features working)
- Dark mode: Verified across Dashboard, Budget, Guests, Seating tabs

## Prioritized Backlog

### P1 - Upcoming
- Geist Sans font integration (currently using Inter)
- Email verification block (check email_confirmed_at before dashboard access)

### P2 - Future
- Smart-Nudge cron/trigger refinement for automated reminders
- Drag-and-drop for seating (current is search-and-assign)
- `server.py` route splitting if it grows beyond 700 lines

## Key Files
- `/app/backend/server.py` - All backend routes (~660 lines)
- `/app/frontend/src/App.js` - Routing, auth context, trial gate
- `/app/frontend/src/components/Dashboard.js` - Glassmorphism dashboard
- `/app/frontend/src/components/EventDetail.js` - Interactive event views
- `/app/frontend/src/components/UpgradeScreen.js` - Trial expiry upgrade page
- `/app/frontend/src/App.css` - Component styles, glassmorphism classes
- `/app/frontend/src/index.css` - CSS variables, theme definitions

## Credentials
- Test user: test_smoke@example.com / Test1234
- Test event: 51eb6a08-bdcc-4f06-8f5f-7018f35d2ece
