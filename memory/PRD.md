# EventCraft - Product Requirements Document

## Problem Statement
Build a premium event coordination platform with AI-powered features, client portal, smart nudge system, and comprehensive event management (vendors, budget, guests, timeline, seating).

## Architecture
- **Frontend**: React + Framer Motion + Shadcn UI
- **Backend**: FastAPI + MongoDB
- **Auth**: Custom JWT (email/password + magic link)
- **AI**: Gemini via Emergent LLM Key (AI Assistant + Smart-Nudge)
- **Styling**: CSS variables, glassmorphism, dark/light themes

## File Structure (Post-Refactor)
```
/app/frontend/src/components/
  EventDetail.js          (345 lines - thin orchestrator)
  tabs/
    OverviewTab.js        (280 lines - KPIs, countdown, donut, activity)
    VendorsTab.js         (397 lines - vendor table + AddVendorModal)
    BudgetTab.js          (285 lines - budget table + PaidCell + AddBudgetModal)
    GuestsTab.js          (290 lines - guest table + AddGuestModal)
    TimelineTab.js        (774 lines - tasks + calendar + AddTaskModal)
    SeatingTab.js         (271 lines - seating cards + AddTableModal)
  shared/
    FormHelpers.js        (54 lines - EmptyState, FI, FS, CrudTab, ModalForm)
    MealCombo.js          (90 lines - meal preference combobox)
  PortalTab.js            (331 lines - client portal management)
  NudgeTab.js             (420 lines - smart-nudge system)
  ClientPortal.js         (public portal route)
  CurrencyContext.js      (currency formatting)
  Dashboard.js            (event list + create event)
  Auth.js                 (login/register/magic link)
  AIAssistant.js          (floating AI chat)
```

## Completed Features
- [x] Custom JWT Auth (email/password + magic link)
- [x] Dashboard with event CRUD
- [x] Event Detail with 8 tabs (Overview, Vendors, Budget, Guests, Timeline, Seating, Portal, Nudge)
- [x] Client Portal (public route /portal/:token, glassmorphism, password gate, planner toggles)
- [x] Budget & Currency system (inline editing, per-event currency, data-driven status)
- [x] Smart-Nudge (AI message generation via Gemini, recurrence rules, manual targeting)
- [x] Vendor validation (email regex, phone formatting, 65+ country codes)
- [x] Budget status badges (Paid/Partial/Unpaid) with overpayment protection
- [x] **Code refactoring** - EventDetail.js 2883 → 345 lines (88% reduction) ✅

## Prioritized Backlog
### P1
- [ ] Seating Planner Drag-and-Drop / Search & Assign
- [ ] Smart-Nudge Cron Scheduler (backend recurring emails)

### P2
- [ ] Quick-Add Templates (budgeting/vendor templates by event type)
- [ ] server.py route splitting (~1100 lines)

## Test Credentials
- Email: testrefactor@eventcraft.com / Password: Test123!
- Test event: 703a4d83-1dba-4ac3-b7b9-990ce2b70d64
