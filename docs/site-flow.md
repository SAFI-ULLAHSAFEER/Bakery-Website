# LAAM Shawarma & Falafel — Website Flow Guide

This document explains how the website works: who uses it (personas), what each persona does, and which part of the system runs behind each action.

---

## 1. The Big Picture

The website is one Next.js application with **three separate areas**:

| Area | Who uses it | URL |
|------|-------------|-----|
| **Public website** | Customers (guests + registered) | `/{en\|fr\|ar}/...` |
| **Customer portal** | Registered customers | `/{en\|fr\|ar}/portal/...` |
| **Staff & Admin backoffice** | Cashier, kitchen, manager, owner | `/staff/...` and `/admin/...` |

All three talk to the **same database (PostgreSQL)** through one server layer. The website also sends email/SMS/WhatsApp messages and talks to the **Juice** payment provider (sandbox by default).

---

## 2. Personas

### Persona A — Guest Visitor (not logged in)
- Opens the site for the first time.
- Sees the intro animation once, browses the menu, prices, and "Find us" info.
- Can place an order **without creating an account** using name + mobile (+ optional email).
- Can track the order with an order number/token, or claim the order into an account later.
- Can sign up with a QR code at the counter or on the website.

### Persona B — Registered Customer
- Signs in with email/mobile + password (or resets password by email).
- Sees loyalty stamps/points, available rewards, order history, and a personal QR code (used when ordering at the counter).
- Can apply a loyalty reward and a coupon at checkout — discount is calculated live before placing the order.
- Orders are remembered on the device so the next checkout can offer "use same details as last order?".

### Persona C — Cashier / Staff (Till / POS)
- Logs in at `/staff/login`.
- Takes walk-in orders at the POS: looks up a customer by mobile/ID, scans their QR, adds products, applies coupons/rewards, takes payment (cash, card terminal, or Juice).
- Sees the Kitchen screen with incoming orders to prepare.

### Persona D — Manager / Owner (Admin)
- Logs in at `/admin` with role-based permissions (owner has everything; staff have selected permissions).
- Manages: orders (status, refunds), products & categories, customers, reward rules, coupons, marketing campaigns, reports & exports, branches, staff accounts, store settings, audit log, message outbox, security/2FA.

### Persona E — System (Automatic)
- Background jobs run on a schedule:
  - **Birthday rewards** — issue birthday reward to customers whose birthday is today.
  - **Daily job** — send due scheduled campaigns, expire old rewards/coupons.
  - **Expiry job** — mark expired rewards as expired.
  - **Retention job** — anonymise/clean old personal data per retention policy.

---

## 3. Scenario-wise Flows (When each thing is used)

### Scenario 1 — First-time visitor opens the website
1. Intro animation plays **once per browser session** (skippable, Esc works, auto-finishes). After that it never blocks again.
2. User lands on the Home page → can go to **Menu**, **Offers**, **Loyalty**, **About**, **Contact / Find us**.
3. Language can be switched between English, French, and Arabic.
4. **Behind the scenes:** static/server-rendered pages; no database writes; intro only touches browser session storage.

### Scenario 2 — Guest places an online order
1. Adds items to cart from Menu → cart is saved in the browser.
2. Goes to **Order** page → fills name, mobile, email (optional), chooses **Pickup** or **Delivery** (+ Rs 50), optional delivery address, notes, payment method (**Cash at counter** or **Juice online**).
3. Can optionally schedule the order for later (up to 7 days ahead, 10:00–21:30, min 20 minutes from now) or apply a coupon code.
4. **Discount preview:** as items/coupon change, the server calculates subtotal, discount, delivery fee, and total live (same calculation used when the order is actually created).
5. On "Place order": server validates everything, creates the order with an idempotency key (double-clicks can't duplicate), issues order number, emails confirmation, and shows the confirmation screen.
6. Tracking is saved in the browser; the header shows "Track order". The order can later be claimed into a customer account.

### Scenario 3 — Registered customer orders with reward + coupon
1. Customer signs in → checkout shows their loyalty summary instead of name/mobile fields.
2. Customer can pick one available reward (welcome, stamp, birthday, etc.) and enter a coupon code.
3. Server checks reward ownership + expiry + coupon rules (min spend, usage limit, validity) and shows the final price **before** confirming.
4. Order is placed, loyalty is updated: stamps/points earned, rewards consumed as **REDEEMED**, new reward issued if a stamp milestone is reached.
5. Portal → Orders shows the order with a **Track order** button; order lifecycle emails (placed, ready, completed, cancelled) are sent.

### Scenario 4 — Repeat order on same device
1. After a successful order, the browser remembers name, mobile, email, delivery address, and pickup/delivery choice.
2. Next time on the Order page, a prompt appears: **"Place this order with the same details as your last order?"**
   - **Yes** → fields are auto-filled.
   - **No** → fields stay empty for new details.
3. This memory is local to the device/browser, not to an account.

### Scenario 5 — Customer tracking & claiming a guest order
1. After placing an order (guest), the confirmation screen has **Track order**; the header also keeps a shortcut to the last tracked order.
2. `/track` shows live status of the order (placed → preparing → ready → completed).
3. `/claim` lets the customer attach a guest order to their account (verified by mobile/order details) so it appears in the portal history.

### Scenario 6 — Juice online payment
1. Customer chooses "Pay online with Juice" at checkout.
2. Server creates the order in pending-payment state and returns a Juice payment URL.
3. Customer is redirected to Juice; on return `/pay/juice` + `/api/payments/juice/return` confirms payment and moves the order to confirmed.
4. Cart is cleared only after the order is recorded; tracking still works.

### Scenario 7 — In-store order at the counter (POS)
1. Cashier opens `/staff/pos`, selects branch (staff only see assigned branches).
2. Finds customer by mobile/ID or QR scan → shows points, stamps, available rewards.
3. Adds products, applies coupon/reward, chooses payment (cash / card terminal / Juice) → checkout.
4. Server creates a POS order, updates loyalty, returns order number and any newly earned reward codes.
5. If no customer is attached, a claim link/QR is offered so the guest can claim it later.
6. Order appears on the **Kitchen** screen for preparation.

### Scenario 8 — Loyalty: earning and redeeming
- **Earning:** on each completed order (online or POS) stamps and points are added to the customer.
- **Rewards:** issued when rules are active (`RewardRule.isActive`):
  - Welcome reward on first visit (issued only once per customer).
  - Stamp milestone reward when stamps reach the required number.
  - Birthday reward (via birthday cron) if rule is active.
- **Redeeming:** customer picks an available, non-expired reward at checkout (online or POS); it is validated and marked **REDEEMED**.
- Admin → Rewards shows rules, issued rewards, and lets staff cancel/expire them.

### Scenario 9 — Marketing campaigns (owner/manager)
1. Admin → Campaigns creates a campaign: name, channel (Email/WhatsApp/SMS), audience, message, send-now or schedule, optional recurrence.
2. Email campaigns are delivered through the configured Gmail/SMTP account to **all active customers with a valid email** (in parallel batches).
3. WhatsApp/SMS need provider credentials; until then they are queued/recorded in the outbox.
4. Scheduled campaigns are picked up by the daily cron. Admin → Outbox shows the message log.
5. Campaigns can be edited or deleted while not yet sent; sent/cancelled ones are locked.

### Scenario 10 — Coupons
1. Admin → Coupons creates a coupon: code, percent or fixed Rs discount, min spend, max uses, valid-until date.
2. Customers enter it online at checkout (or cashier at POS) → server validates and applies the discount live.
3. Usage count increments when the order is placed.

### Scenario 11 — Admin daily operations
- **Orders:** list, filter, update status, refund (permission-based); customer gets lifecycle email.
- **Products & categories:** add/edit products, prices, availability, images, sort order; POS and website menu read the same data.
- **Customers:** search, view order history, stamps/points, rewards; export to CSV (`/api/exports/customers`).
- **Reports:** sales and loyalty reporting; exports for orders, rewards, audit.
- **Staff & security:** create staff, assign role/permissions and branches, 2FA/security settings, audit log of sensitive actions.
- **Store settings:** business info, loyalty configuration, delivery fee, etc.

### Scenario 12 — Sign up / sign in / password reset
1. Registration creates a customer account (welcome reward if the rule is active).
2. QR sign-up codes (Admin → QR) let customers register quickly in-store.
3. Forgot password sends a reset link by email; reset page sets a new password.
4. Portal profile lets customers update their details.

---

## 4. Website Architecture Diagram

```mermaid
flowchart TD
    subgraph People["Who uses the site"]
        Guest["Guest Visitor"]
        Cust["Registered Customer"]
        Cashier["Cashier / POS Staff"]
        Kitchen["Kitchen Staff"]
        Admin["Manager / Owner"]
        Cron["Scheduled Jobs (Cron)"]
    end

    subgraph Web["Next.js Website (single app)"]
        Public["Public Pages & Intro\nHome · Menu · Offers · Order · Track · Claim · Pay"]
        Portal["Customer Portal\nDashboard · Orders · Rewards · QR · Profile"]
        POS["Staff Area\nPOS · Kitchen · Staff Login"]
        AdminUI["Admin Backoffice\nOrders · Products · Customers · Rewards\nCoupons · Campaigns · Reports · Settings"]
        Actions["Server Actions\n(Checkout, POS, Admin, Auth)"]
        API["API Routes\nCron · Juice Return · Exports · QR"]
        Auth["Auth & RBAC\nSession · Permissions · Rate Limit"]
    end

    subgraph Core["Server Logic (lib/services)"]
        SOrders["Orders\nquote, create, status, refund"]
        Loyalty["Loyalty\nstamps, points, rewards"]
        Camp["Campaigns\nemail broadcast, schedule"]
        QR["QR & Claim\ntokens, claim guest orders"]
        Track["Tracking\nstatus + tracking tokens"]
        Notify["Notifications\nEmail · SMS · WhatsApp"]
        Juice["Juice Payment\nsandbox/live"]
    end

    DB[("PostgreSQL Database\nPrisma ORM")]
    Mail["Email / SMS / WhatsApp Providers"]
    Pay["Juice Payment Gateway"]

    Guest --> Public
    Cust --> Public
    Cust --> Portal
    Cashier --> POS
    Kitchen --> POS
    Admin --> AdminUI
    Cron --> API

    Public --> Actions
    Portal --> Actions
    POS --> Actions
    AdminUI --> Actions
    Public --> API
    Portal --> API

    Actions --> Auth
    AdminUI --> Auth
    POS --> Auth

    Actions --> SOrders
    Actions --> Loyalty
    Actions --> Camp
    Actions --> QR
    Actions --> Track
    API --> Camp
    API --> Loyalty
    API --> Juice

    SOrders --> DB
    SOrders --> Loyalty
    SOrders --> Notify
    Loyalty --> DB
    Camp --> DB
    Camp --> Notify
    QR --> DB
    Track --> DB
    Notify --> Mail
    Juice --> Pay
    Juice --> DB
```

### Simplified request flow (example: customer places an order)

```mermaid
sequenceDiagram
    participant U as Customer (Browser)
    participant W as Website (Next.js)
    participant S as Orders Service
    participant D as Database
    participant N as Email/SMS

    U->>W: Add items, enter details, click Place Order
    W->>W: Validate input, rate limit
    W->>S: createOnlineOrder(...)
    S->>D: Price items, check coupon/reward
    D-->>S: Discounts + total
    S->>D: Save order, update loyalty, create reward if due
    S->>N: Send order confirmation
    S-->>W: Order number + tracking path
    W-->>U: Confirmation screen (+ Track button)
```

---

## 5. Page / Route Map

### Public (customer-facing)
| Route | Purpose |
|-------|---------|
| `/{locale}` | Home with intro animation, highlights, locations |
| `/{locale}/menu`, `/{locale}/menu/[slug]` | Menu listing and product details |
| `/{locale}/offers` | Offers / coupons |
| `/{locale}/loyalty` | Loyalty programme explanation |
| `/{locale}/about`, `/contact` | Brand story and find-us/contact |
| `/{locale}/order` | Cart + checkout (guest or signed-in) |
| `/{locale}/order/confirmed` | Order confirmation |
| `/{locale}/track` | Track an order |
| `/{locale}/claim` | Claim a guest order into an account |
| `/{locale}/pay/juice` | Juice payment return page |
| `/{locale}/login`, `/register`, `/forgot-password`, `/reset-password` | Customer auth |

### Customer portal
| Route | Purpose |
|-------|---------|
| `/{locale}/portal` | Loyalty summary and quick actions |
| `/{locale}/portal/orders` | Order history + track buttons |
| `/{locale}/portal/rewards` | Available/used rewards |
| `/{locale}/portal/qr` | Personal QR for in-store scan |
| `/{locale}/portal/profile` | Profile details |

### Staff & Admin
| Route | Purpose |
|-------|---------|
| `/staff/login` | Staff sign-in |
| `/staff/pos` | Point of sale (till) |
| `/staff/kitchen` | Live kitchen order screen |
| `/admin` | Dashboard |
| `/admin/orders` | Order management |
| `/admin/products`, `/admin/categories` | Menu/catalog management |
| `/admin/customers`, `/admin/customers/[id]` | Customer directory + detail |
| `/admin/rewards` | Loyalty rules & issued rewards |
| `/admin/coupons` | Coupon management |
| `/admin/campaigns` | Email/WhatsApp/SMS campaigns |
| `/admin/qr` | Sign-up QR codes |
| `/admin/reports` | Sales/loyalty reports |
| `/admin/staff`, `/admin/security` | Staff accounts, permissions, 2FA |
| `/admin/branches` | Branch management |
| `/admin/settings` | Store & loyalty settings |
| `/admin/outbox`, `/admin/audit` | Message log and audit trail |

### API & cron endpoints
| Endpoint | Purpose |
|----------|---------|
| `/api/cron/daily` | Scheduled campaigns + daily maintenance |
| `/api/cron/birthday` | Birthday reward issuance |
| `/api/cron/expiry` | Expire rewards |
| `/api/cron/retention` | Data retention cleanup |
| `/api/payments/juice/return` | Juice payment callback |
| `/api/qr/token`, `/api/qr/download` | Customer QR token & download |
| `/api/exports/orders`, `/customers`, `/rewards`, `/audit` | CSV exports from admin |

---

## 6. One-line Summary per Part

- **Public site:** shows the brand, menu, offers and takes online orders for guests and customers.
- **Customer portal:** personal loyalty wallet — orders, rewards, QR, profile.
- **POS & Kitchen:** staff take walk-in orders and prepare online + in-store orders.
- **Admin:** controls catalog, customers, loyalty, coupons, campaigns, staff and reports.
- **Server services:** the single source of truth for pricing, loyalty, notifications, payments and tracking.
- **Database:** stores everything — orders, customers, rewards, coupons, campaigns, staff, audit logs.
- **Cron jobs + providers:** automation and outbound communication (email/SMS/WhatsApp/Juice).
