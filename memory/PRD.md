# EventCraft - Product Requirements Document

## Problem Statement
Full-stack Event Planning application ("EventCraft") with a "Boutique" Glassmorphism design, advanced interactive features, and strict access logic. Tech stack: React + FastAPI + MongoDB + Supabase Auth (keys) + Emergent LLM (Gemini 3 Flash) + Resend emails.

## Core Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) - all routes, MongoDB collections
- **Frontend**: React (`/app/frontend/src/`) - Glassmorphism UI, Geist Sans font
- **Auth**: JWT-based with MongoDB users, Supabase keys in env
- **AI**: Gemini 3 Flash via Emergent LLM Key
- **Email**: Resend for nudge/reminder emails
- **Database**: MongoDB (events, guests, budget_items, seating, tasks, vendors, etc.)

## What's Been Implemented

### Completed Features (as of March 27, 2026)
1. **Full Auth System** - Register/Login with JWT, tier-based access
2. **Events CRUD** - Create, read, update, delete events
3. **Dashboard (Glassmorphism)** - KPI cards with Progress Rings, filter tabs, search, milestone sidebar, AI assistant
4. **Event Overview Command Center** - Countdown timer to event date, 4 KPI cards with animated circular progress gauges (Budget/Guests/Tasks/Seats), SVG Donut Chart for budget category breakdown (real data), Live Activity Feed sidebar (RSVP/vendor/task updates from real data), Next Milestones bar with days countdown, 3 Quick Action buttons (Invite Guests → modal, Log Expense → modal, Message Vendor → tab)
5. **Vendor Management (Interactive)** - Dynamic 5-status dropdown, Search Saved Vendors autofill, Budget Sync, Mail icon, inline-editable Cost+Phone, Electric Blue hover
6. **Budget Management (Interactive)** - 4 summary cards, inline editing, payment method dropdown, color-coded badges, category icons
7. **Guest Management (Interactive)** - Unlimited dependents, Meal dropdown (6 options), Phone+WhatsApp icon, Auto-save on blur, Chevron expand/collapse, Notes/Allergies, editing row highlight
8. **Seating Planner** - Batch table creation, segmented shape toggles, search-and-assign guests
9. **Timeline/Tasks** - Priority-sorted, toggle complete, progress bar
10. **Client Portal (Pro)** - Magic Links
11. **Smart-Nudge (Pro)** - Email reminders
12. **AI Assistant (Pro)** - Gemini 3 Flash
13. **Pricing Page** - Starter ($9) vs Professional ($24)
14. **Trial Gatekeeping** - 14-day trial, Upgrade screen
15. **Dark Mode** - Space Slate with neon blue accents
16. **Geist Sans Font** - Loaded via CDN, set as primary font

## Testing Status
- iteration_4: Backend 27/27, Frontend 100% (budget/guests/seating)
- iteration_5: Backend 14/14, Frontend 100% (vendor overhaul)
- iteration_6: Backend 94%, Frontend 100% (guest overhaul)
- iteration_7: Frontend 22/22 100% (overview command center)

## Prioritized Backlog
### P1 - Upcoming
- Email verification block (Supabase email_confirmed_at)

### P2 - Future
- Smart-Nudge cron/trigger refinement
- Drag-and-drop for seating
- server.py route splitting (~700 lines)

## Key Files
- `/app/backend/server.py` - All backend routes
- `/app/frontend/src/components/EventDetail.js` - Interactive event views (overview, vendors, budget, guests, seating, timeline)
- `/app/frontend/src/components/Dashboard.js` - Glassmorphism dashboard
- `/app/frontend/src/App.js` - Routing, auth context, trial gate
- `/app/frontend/src/App.css` - Component styles
- `/app/frontend/src/index.css` - CSS variables (Geist Sans)
- `/app/frontend/public/index.html` - Font CDN links

## Credentials
- Test user: test_smoke@example.com / Test1234
- Test event: 51eb6a08-bdcc-4f06-8f5f-7018f35d2ece
