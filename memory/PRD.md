# EventCraft - Product Requirements Document

## Problem Statement
Build a premium event coordination platform with AI-powered features, client portal, smart nudge system, and comprehensive event management (vendors, budget, guests, timeline, seating).

## Architecture
- **Frontend**: React + Framer Motion + Shadcn UI + @hello-pangea/dnd
- **Backend**: FastAPI + MongoDB + APScheduler
- **Auth**: Custom JWT (email/password + magic link)
- **AI**: Gemini via Emergent LLM Key (AI Assistant + Smart-Nudge)
- **Styling**: CSS variables, glassmorphism, dark/light themes

## Backend Structure (Post-Split)
```
/app/backend/
  server.py             (~110 lines - thin app init + router registration + scheduler)
  core.py               (~195 lines - db, models, auth helpers, constants)
  routes/
    auth.py             (register, login, me, settings, forgot-pw, reset-pw, magic-link)
    events.py           (events CRUD + dashboard stats)
    vendors.py          (vendors CRUD + saved vendors)
    budget.py           (budget CRUD)
    guests.py           (guests CRUD)
    tasks.py            (tasks CRUD)
    seating.py          (seating CRUD + assign/unassign)
    portal.py           (magic links + client portal)
    ai_nudge.py         (AI chat + Smart-Nudge + generate-message)
    templates.py        (Quick-Add templates + pricing + health)
```

## Frontend Structure (Post-Refactor)
```
/app/frontend/src/components/
  EventDetail.js          (345 lines - thin orchestrator)
  tabs/
    OverviewTab.js        (280 lines - KPIs, countdown, donut, activity)
    VendorsTab.js         (397 lines - vendor table + AddVendorModal)
    BudgetTab.js          (~315 lines - budget table + PaidCell + AddBudgetModal + Template dropdown)
    GuestsTab.js          (290 lines - guest table + AddGuestModal)
    TimelineTab.js        (774 lines - tasks + calendar + AddTaskModal)
    SeatingTab.js         (~330 lines - DnD 2-panel layout + AddTableModal)
  shared/
    FormHelpers.js        (54 lines - EmptyState, FI, FS, CrudTab, ModalForm)
    MealCombo.js          (90 lines - meal preference combobox)
  PortalTab.js, NudgeTab.js, ClientPortal.js, CurrencyContext.js, etc.
```

## Completed Features
- [x] Custom JWT Auth (email/password + magic link)
- [x] Dashboard with event CRUD
- [x] Event Detail with 8 tabs
- [x] Client Portal (public route, glassmorphism, password gate)
- [x] Budget & Currency system (inline editing, per-event currency, data-driven status)
- [x] Smart-Nudge (AI message generation, recurrence rules, manual targeting)
- [x] Vendor validation (email regex, phone formatting, 65+ countries)
- [x] Budget status badges (Paid/Partial/Unpaid) with overpayment protection
- [x] EventDetail.js refactoring (2883 -> 345 lines)
- [x] **Seating Planner Drag-and-Drop** (2-panel layout, @hello-pangea/dnd, assign/unassign, pool search)
- [x] **Smart-Nudge Cron Scheduler** (APScheduler hourly, auto-resend for pending targets, next_send_at display)
- [x] **Quick-Add Templates** (6 event types: wedding/corporate/birthday/conference/social/custom, Apply Template button)
- [x] **server.py Route Splitting** (1064 -> ~110 lines, 10 route files + core.py shared module)

## Prioritized Backlog
*(All planned items completed)*

## Test Credentials
- Email: test2@eventcraft.com / Password: Test123!
- Event: 45e9ffbe-a5bf-4d86-92cd-dbfbe302a29e (Template Test)
