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
4. **Vendor Management (Interactive Overhaul)** - Dynamic status dropdown (Inquiry/Negotiating/Contract Sent/Booked/Completed) with color-coded badges, Search Saved Vendors autofill in Add modal, Budget Sync (auto-creates budget line items), Mail icon with pre-filled subject, Electric Blue row hover, inline-editable Cost and Phone
5. **Budget Management (Interactive)** - 4 summary cards, inline editing, payment method dropdown, color-coded badges, category icons, auto-calculated remaining balance
6. **Guest Management (Interactive)** - RSVP dropdown, inline editing, "+1" expanding sub-rows
7. **Seating Planner (Interactive)** - Floor plan background, shape-aware table cards, batch creation modal with segmented shape toggles, search-and-assign guests
8. **Timeline/Tasks** - Priority-sorted task list with toggle complete, progress bar
9. **Client Portal (Pro)** - Magic Links for read-only client access
10. **Smart-Nudge (Pro)** - RSVP/vendor reminders via email + in-app notifications
11. **AI Assistant (Pro)** - Gemini 3 Flash powered event planning assistant
12. **Pricing Page** - Starter ($9) vs Professional ($24) tiers
13. **Trial Gatekeeping** - 14-day trial, auto-downgrade, redirect to Upgrade screen
14. **Dark Mode** - Space Slate dark theme with neon blue accents

### Key API Endpoints
- `PATCH /api/events/{event_id}/vendors/{vendor_id}` - Inline vendor updates (status, cost, phone)
- `GET /api/vendors/saved` - Deduplicated vendors across all user events (for autofill)
- `PATCH /api/events/{event_id}/guests/{guest_id}` - Inline guest updates
- `PATCH /api/events/{event_id}/budget/{item_id}` - Inline budget updates
- `PATCH /api/events/{event_id}/seating/{table_id}` - Inline table updates
- `POST /api/events/{event_id}/seating/{table_id}/assign` - Assign guest to table
- `POST /api/events/{event_id}/seating/{table_id}/unassign` - Remove guest from table

## Testing Status
- iteration_4.json: Backend 27/27, Frontend 100% (budget/guests/seating)
- iteration_5.json: Backend 14/14, Frontend 100% (vendor overhaul)

## Prioritized Backlog

### P1 - Upcoming
- Geist Sans font integration
- Email verification block (Supabase email_confirmed_at)

### P2 - Future
- Smart-Nudge cron/trigger refinement
- Drag-and-drop for seating
- server.py route splitting (~700 lines)

## Key Files
- `/app/backend/server.py` - All backend routes
- `/app/frontend/src/App.js` - Routing, auth context, trial gate
- `/app/frontend/src/components/Dashboard.js` - Glassmorphism dashboard
- `/app/frontend/src/components/EventDetail.js` - Interactive event views (vendors, budget, guests, seating, timeline)
- `/app/frontend/src/components/UpgradeScreen.js` - Trial expiry upgrade page
- `/app/frontend/src/App.css` - Component styles, glassmorphism classes
- `/app/frontend/src/index.css` - CSS variables, theme definitions

## Credentials
- Test user: test_smoke@example.com / Test1234
- Test event: 51eb6a08-bdcc-4f06-8f5f-7018f35d2ece
