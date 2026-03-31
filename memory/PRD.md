# EventCraft - Product Requirements Document

## Problem Statement
Full-stack Event Planning application ("EventCraft") with a "Boutique" Glassmorphism design, advanced interactive features, and strict access logic.

## Core Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) - all routes, MongoDB collections
- **Frontend**: React (`/app/frontend/src/`) - Glassmorphism UI, Geist Sans font
- **Auth**: JWT-based with MongoDB users
- **AI**: Gemini 3 Flash via Emergent LLM Key
- **Email**: Resend for nudge/reminder emails
- **Database**: MongoDB
- **File Storage**: Local uploads served via FastAPI StaticFiles (`/api/uploads/`)

## Completed Features (as of March 31, 2026)
1. Full Auth System - JWT, tier-based access
2. Events CRUD
3. Dashboard (Glassmorphism) - KPI cards, Progress Rings, milestone sidebar, AI assistant
4. Event Overview Command Center - Countdown timer, 4 KPI progress gauges, Budget Donut Chart, Activity Feed, Milestones, Quick Actions
5. Vendor Management (Interactive) - 5-status dropdown, Saved Vendors autofill, Budget Sync, Mail icon, inline edit
6. Budget Management (Interactive) - 4 summary cards, inline editing, payment method, color-coded badges
7. Guest Management (Interactive) - Unlimited dependents, MealCombo (presets + custom), Phone + WhatsApp, auto-save, chevron expand, RSVP on dependents
8. Seating Planner - Batch creation, shape toggles, search-and-assign
9. **Timeline/Tasks (Overhauled + Polished)** - Elite Calendar Navigation, Task Status donut, Focus Mode
10. **Global Currency System** - CurrencyContext with 7 currencies, `Intl.NumberFormat`, per-event `event_currency` field
11. **Client Portal (Luxury Overhaul)** - PUBLIC route `/portal/:token`:
    - Luxury dark glassmorphism theme with gradient orbs
    - Animated countdown timer (days/hours/min/sec)
    - Visual progress rings for RSVPs, Tasks, Budget
    - Password gate for protected portals
    - Vendor sanitization (no contact info exposed)
    - Visibility toggles (Budget, Guests, Timeline) enforced server-side
    - Cover photo upload for hero background
    - Planner controls: PortalTab.js with toggles, password, sharing (Copy/WhatsApp/Email), live view analytics
    - Pro-tier gating: Starter users see blurred upgrade teaser
    - Backend security: data stripped from response when toggled off
12. **Smart-Nudge (Pro) Automation Overhaul** - Recurrence rules (Send Once / Every 3 Days / Weekly until Response), AI Personalize button (Gemini 3 Flash generates context-aware message with event date for urgency), Target Audience Preview (shows specific pending guests/vendors with emails, checkbox selection), Nudge History & Analytics table (Recipient, Type, Date, Recurrence, Status with auto-detection of responded recipients), Cancel recurring nudge, Electric Blue send button, gold Pro badge, glassmorphism form
13. AI Assistant (Pro) - Gemini 3 Flash, global floating panel
14. Pricing Page
15. Trial Gatekeeping - 14-day trial, Upgrade screen
16. Dark Mode - Space Slate + neon blue
17. Geist Sans Font
18. Auth Recovery - Forgot Password, Reset Password, Magic Link via Resend
19. **Budget Input & Currency Refactor** - Fixed zero-prefix bug (empty string state), inline currency picker in Create/Edit forms (USD/EUR/GBP/INR/CAD/AUD/AED), per-event `event_currency` in DB, inline editable Total Budget on Overview & Budget tabs (Enter to save), Enter/Esc keyboard handling on Create Event modal

### MOCKED: AI Reminder toggle sets flag in DB but actual 24h email cron not built yet

## Testing Status
- iteration_4: Backend 27/27, Frontend 100% (budget/guests/seating)
- iteration_5: Backend 14/14, Frontend 100% (vendor overhaul)
- iteration_6: Backend 94%, Frontend 100% (guest overhaul)
- iteration_7: Frontend 22/22 100% (overview command center)
- iteration_8: Backend 100%, Frontend 20/20 100% (timeline overhaul)
- iteration_9: Frontend 12/12 100% (modal focus fix, interactive calendar)
- iteration_10: Frontend 11/11 100% (calendar month navigation)
- iteration_11: Frontend 22/22 100% (ALL modal focus-jump fixes)
- iteration_12: Backend 8/8, Frontend 14/14 100% (Elite Calendar, Global Currency)
- iteration_13: Backend 15/15, Frontend 14/14 100% (Auth Recovery flows)
- iteration_14: Backend 10/10, Frontend 12/13 96% (AI Assistant deep integration)
- iteration_15: Backend 19/19, Frontend 100% (Client Portal luxury overhaul - security, toggles, password gate, progress rings)
- iteration_16: Backend 10/10, Frontend 100% (Budget input fix, per-event currency, inline budget edit, currency formatting across Vendors/Budget/Overview/Portal)
- iteration_17: Backend 11/11, Frontend 100% (Smart-Nudge automation overhaul - recurrence, AI personalize, target audience, nudge history, cancel recurring)

## Key Files
- `/app/backend/server.py` - All backend routes
- `/app/frontend/src/components/EventDetail.js` - Interactive event views (tabs)
- `/app/frontend/src/components/ClientPortal.js` - Luxury public portal view
- `/app/frontend/src/components/NudgeTab.js` - Smart-Nudge automation controls (extracted from EventDetail.js)
- `/app/frontend/src/components/PortalTab.js` - Planner controls for portal (extracted from EventDetail.js)
- `/app/frontend/src/components/Dashboard.js` - Glassmorphism dashboard
- `/app/frontend/src/components/AIAssistant.js` - Global floating AI chat
- `/app/frontend/src/components/CurrencyContext.js` - Global currency formatting
- `/app/frontend/src/App.js` - Routing, auth context, trial gate

## Key API Endpoints (Portal)
- `POST /api/events/{event_id}/magic-link` - Create portal link with toggles/password
- `GET /api/portal/{token}` - Public portal data (enforces toggles, strips sensitive info)
- `POST /api/portal/{token}/verify-password` - Unlock password-protected portals
- `PATCH /api/events/{event_id}/portal-settings/{link_id}` - Update portal settings
- `POST /api/events/{event_id}/cover-photo` - Upload cover photo
- `GET /api/events/{event_id}/magic-links` - List all links for an event

## Prioritized Backlog
### P1
- Smart-Nudge cron job automation (email 24h before deadline)
- Drag-and-drop / search-assign for Seating Planner

### P2
- Refactor EventDetail.js (~2600 lines -> break into tab components)
- server.py route splitting

## Credentials
- Test user: test_smoke@example.com / Test1234
- Test event: 51eb6a08-bdcc-4f06-8f5f-7018f35d2ece
