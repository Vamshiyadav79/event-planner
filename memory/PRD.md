# EventCraft - Professional Event Planner (V3 Full Overhaul)

## Problem Statement
Full-stack system overhaul: Refactor into clean Premium SaaS design system (Geist/Inter font, monochrome palette, electric blue accents). Two tiers (Starter $9, Professional $24) with 14-day free trial. AI Assistant, Magic Link client portal, Smart-Nudge reminders. MongoDB primary + Supabase for auth/portals. Dark/Light mode.

## Architecture
- **Frontend**: React 18 + Framer Motion + React Router, Inter/Geist Mono fonts
- **Backend**: FastAPI (Python) + MongoDB (primary) + Supabase (auth/portals)
- **AI**: Gemini 3 Flash via Emergent Universal Key
- **Email**: Resend for Smart-Nudge reminders
- **Design**: Monochrome + Electric Blue (#2563eb), CSS Variables, Dark/Light mode

## What's Been Implemented (Jan 2026)

### V3 Full Overhaul
- [x] **Design System**: Inter + Geist Mono fonts, monochrome + electric blue accents, CSS variable-based theming
- [x] **Dark/Light Mode**: Full theme toggle across all pages with smooth transitions
- [x] **Landing Page**: Clean hero with trial badge, properly framed images (object-cover), no fake stats, no avatars, feature cards, event type grid with full images, inline pricing preview, CTA
- [x] **Pricing Page**: Starter ($9/mo) and Professional ($24/mo) tiers with 14-day free trial badge, no credit card required
- [x] **Auth**: Register with automatic 14-day Professional trial, login with tier info
- [x] **Dashboard**: 5 stat cards (monospace numbers), event grid with type-based colors, filter tabs, search
- [x] **AI Event Assistant** (Pro): Slide-out panel using Gemini 3 Flash, event-context-aware, conversation history, suggested prompts
- [x] **Client Portal / Magic Links** (Pro): Generate shareable read-only URLs for clients to view event budget/vendors/tasks. Copy-to-clipboard, expiry tracking, view counts
- [x] **Smart-Nudge** (Pro): Send RSVP reminders to pending guests + vendor contract reminders. Both in-app notifications + Resend email delivery
- [x] **Notifications**: Bell icon with unread count, auto-mark-as-read
- [x] **Event Management**: All CRUD for Events, Vendors, Budget, Guests, Tasks, Seating
- [x] **Tier Logic**: Starter limited to 5 events, Pro features gated (AI, Magic Links, Nudges)
- [x] **MongoDB**: Primary data store with application-level RLS (user_id filtering on all queries)

### Testing Results
- Backend: 96.7% pass rate (29/30 - AI budget limit is external, not code issue)
- Frontend: 95% pass rate (all core features working)
- AI Assistant: Verified working with Gemini 3 Flash
- Magic Links: Full flow verified (generate -> copy -> portal view)
- Smart-Nudge: Email sending verified via Resend

## Prioritized Backlog
### P0
- Google Calendar sync (user to provide credentials)
- Stripe payment integration for actual subscriptions

### P1
- Inline edit for all CRUD items
- Email templates for nudges (branded HTML)
- AI Assistant context for specific event data

### P2
- Event templates, PDF export, multi-user collaboration
- Supabase auth migration (from JWT)
- Analytics dashboard with charts

## Next Tasks
1. Stripe integration for real payment processing
2. Google Calendar sync
3. Enhanced email templates for nudges
