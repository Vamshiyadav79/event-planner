# EventCraft - Product Requirements Document

## Problem Statement
Full-stack Event Planning application ("EventCraft") with a "Boutique" Glassmorphism design, advanced interactive features, and strict access logic.

## Core Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) - all routes, MongoDB collections
- **Frontend**: React (`/app/frontend/src/`) - Glassmorphism UI, Geist Sans font
- **Auth**: JWT-based with MongoDB users, Supabase keys in env
- **AI**: Gemini 3 Flash via Emergent LLM Key
- **Email**: Resend for nudge/reminder emails
- **Database**: MongoDB

## Completed Features (as of March 31, 2026)
1. Full Auth System - JWT, tier-based access
2. Events CRUD
3. Dashboard (Glassmorphism) - KPI cards, Progress Rings, milestone sidebar, AI assistant
4. Event Overview Command Center - Countdown timer, 4 KPI progress gauges, Budget Donut Chart, Activity Feed, Milestones, Quick Actions
5. Vendor Management (Interactive) - 5-status dropdown, Saved Vendors autofill, Budget Sync, Mail icon, inline edit
6. Budget Management (Interactive) - 4 summary cards, inline editing, payment method, color-coded badges
7. Guest Management (Interactive) - Unlimited dependents, MealCombo (presets + custom), Phone + WhatsApp, auto-save, chevron expand, RSVP on dependents
8. Seating Planner - Batch creation, shape toggles, search-and-assign
9. **Timeline/Tasks (Overhauled + Polished)** - 2-column layout (task list + unified Glassmorphism sidebar), neon blue animated progress bar, responsibility badges with truncation (max 120px), clickable priority pill badges (cycle Low/Medium/High/Urgent), inline editing of title/due date, **Elite Calendar Navigation** (glassmorphism 3x4 month grid + scrollable year picker with hover effects, "Jump to Today" shortcut, click-outside-to-close), Task Status donut, Focus Mode (next 48h, urgent/high priority first), **Fixed Add Task modal** (local state for inputs — no focus jump bug, auto-focus on mount only, segmented priority, AI Reminder toggle, **Electric Blue calendar icon** in date picker with hover glow)
10. **Global Currency System** - CurrencyContext with 7 currencies (USD/EUR/GBP/INR/CAD/AUD/AED), `Intl.NumberFormat` for locale-aware symbol placement, currency selector in Dashboard nav bar, persisted to backend via PATCH /api/auth/settings, all hardcoded $ replaced with dynamic `fmt()` across Dashboard/Budget/Vendors/Overview
10. Client Portal (Pro) - Magic Links
11. Smart-Nudge (Pro) - Email reminders
12. AI Assistant (Pro) - Gemini 3 Flash
13. Pricing Page
14. Trial Gatekeeping - 14-day trial, Upgrade screen
15. Dark Mode - Space Slate + neon blue
16. Geist Sans Font

### MOCKED: AI Reminder toggle sets flag in DB but actual 24h email cron not built yet

## Testing Status
- iteration_4: Backend 27/27, Frontend 100% (budget/guests/seating)
- iteration_5: Backend 14/14, Frontend 100% (vendor overhaul)
- iteration_6: Backend 94%, Frontend 100% (guest overhaul)
- iteration_7: Frontend 22/22 100% (overview command center)
- iteration_8: Backend 100%, Frontend 20/20 100% (timeline overhaul)
- iteration_9: Frontend 12/12 100% (modal focus fix, interactive calendar, sidebar unification, truncation)
- iteration_10: Frontend 11/11 100% (calendar month navigation, today shortcut, quick-add, hover effects, filter persistence)
- iteration_11: Frontend 22/22 100% (ALL modal focus-jump fixes: Vendor/Table/Budget/Guest, calendar year+month dropdowns, filter persistence)
- iteration_12: Backend 8/8, Frontend 14/14 100% (Elite Calendar NavPopover, Date Picker icon, Global Currency System with Intl.NumberFormat, 7 currencies, persistence)
- iteration_13: Backend 15/15, Frontend 14/14 100% (Forgot Password, Magic Link sign-in, Password Reset, success confirmation UI, all auth flows)
- iteration_14: Backend 10/10, Frontend 12/13 96% (AI Assistant deep integration: context injection, strict persona, glassmorphism bubbles, quick suggestions, event selector, Pro gating)

## Prioritized Backlog
### P1
- Email verification block (Supabase email_confirmed_at)
- AI Reminder cron job (send email 24h before deadline)

### P2
- Smart-Nudge cron automation
- Drag-and-drop seating
- server.py route splitting

## Key Files
- `/app/backend/server.py` - All backend routes (~710 lines)
- `/app/frontend/src/components/EventDetail.js` - Interactive event views
- `/app/frontend/src/components/Dashboard.js` - Glassmorphism dashboard
- `/app/frontend/src/App.js` - Routing, auth context, trial gate

## Credentials
- Test user: test_smoke@example.com / Test1234
- Test event: 51eb6a08-bdcc-4f06-8f5f-7018f35d2ece
