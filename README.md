# PocketWise — Personal Expense & Financial Management System

A production-grade, full-stack personal finance application built with modern JavaScript. PocketWise allows individuals to track daily spending, set monthly category budgets, manage personal loans and repayments, inspect interactive annual analytics, and generate branded QR codes for transaction links and invoices.

---

## Key Features

### 1. Expense Tracking & Ledger
- **Complete CRUD**: Create, read, update, and delete expenses with descriptions, amounts, payment methods, dates, and optional notes.
- **Instant Filtering & Search**: Real-time client-side search across descriptions and notes, plus filtering by category and billing month.
- **Responsive Layout**: Desktop table ledger with category color pills and mobile card layout with quick action buttons.
- **Tabular Numerals**: Strict monospace numeric rendering (`tabular-nums`) to ensure vertical alignment of financial sums.

### 2. Category Management
- **Pre-populated Presets**: New accounts receive default categories with dedicated icons and color tags.
- **Full Customization**: Add new categories, select from predefined finance palettes, or pick any hex color.
- **Safe Soft Deletions (Archiving)**: Categories with historical expense or budget records are archived rather than deleted, preserving report integrity while hiding them from future expense pickers.

### 3. Monthly Budgets & Pace Monitoring
- **Category Limits**: Set monthly spending caps for individual categories across any selected month and year.
- **Live Progress Visualization**: Multi-state progress bars that transition from healthy emerald (`#0D9488`), to warning amber (`#F59E0B`), to over-budget crimson (`#E11D48`).
- **Real-Time Balance**: Summary cards calculating total budget allocated, actual spent, and remaining allowance.

### 4. Interactive Insights & Analytics
- **Overview Dashboard**:
  - Key financial metrics: Monthly spent, active budget, remaining allowance, comparison to previous month, and outstanding loans.
  - **Spending Trend**: 6-month historical area chart with custom gradients and interactive tooltips.
  - **Category Breakdown**: Inner-radius donut chart displaying monthly category allocations.
  - **Recent Activity**: Latest transactions with direct links to full ledger.
- **Annual Reports**:
  - 12-month spending bar chart for any selected year.
  - Total annual expenses, transaction volume, average transaction size, and top expense category.

### 5. Money Lent (Loan & Repayment Ledger)
- **Personal Lending**: Record money lent to family, friends, or associates with borrower name, amount, loan date, expected repayment date, and notes.
- **Repayment Tracking**: Log partial or full repayments with timestamps.
- **Dynamic Statuses**: Auto-computes total lent, amount recovered, remaining balance, and status tags (`Pending`, `Partially paid`, `Paid`).

### 6. Branded QR Code Generator
- **Custom QR Engine**: High-resolution SVG/PNG generator built on `qr-code-styling`.
- **Palette Presets**: Branded color options including PocketWise Deep Navy (`#1E3A5F`) and Emerald Mint (`#0D9488`), plus custom background/foreground color pickers.
- **Styling Customizations**: Multiple dot styles, corner square styles, corner dot styles, and center icon/logo uploads.
- **Cloud History**: Persistent MongoDB history for saved QR codes with one-click URL copying and image downloads (role-restricted to admin).

### 7. Authentication, PQSI & Security
- **Email & Password Authentication**: 12-round bcrypt password hashing with strong password validation (min 10 characters, uppercase, lowercase, numbers).
- **PocketWise Quick Sign-In (PQSI)**: Frictionless login using a unique 5–16 character code, verified via HMAC-SHA256 lookup hashes and bcrypt code hashing.
- **One-Click Demo Account**: Instant test session pre-populated with realistic financial data.
- **Session Architecture**: Short-lived JWT access tokens held in frontend memory (15 min) paired with rotating opaque refresh tokens in secure HttpOnly cookies (30 days).
- **Token Reuse Detection**: Immediate revocation of all user sessions if a compromised refresh token is reused.
- **DOB Identity Verification**: Secure self-service password resets verified through user date of birth.
- **Defensive API**: Helmet HTTP security headers, Express rate-limiting, CORS origin allowlisting, and user-scoped MongoDB queries.

---

## Technology Stack

### Frontend
- **Framework:** React 18, Vite 6 (JavaScript)
- **Routing:** React Router v6
- **Styling:** Tailwind CSS v4, custom utility tokens
- **Data Visualization:** Recharts
- **Icons:** Lucide React
- **QR Engine:** `qr-code-styling`

### Backend
- **Runtime:** Node.js (v20+ / v22 LTS)
- **Web Framework:** Express 4
- **Database:** MongoDB with Mongoose ODM (v8)
- **Authentication:** `jsonwebtoken`, `bcryptjs`, HttpOnly cookies
- **Security:** `helmet`, `express-rate-limit`, `cors`
- **Email Service:** Nodemailer (SMTP) and Resend SDK

---

## Project Structure

```text
Personal-Expense-Management-System/
├── client/                               # Frontend React application
│   ├── public/                           # Static public assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                       # Accessible UI primitive library
│   │   │   │   ├── Badge.jsx             # Status and count badges
│   │   │   │   ├── Button.jsx            # Deep navy primary & secondary buttons
│   │   │   │   ├── Card.jsx              # Flat cards & section containers
│   │   │   │   ├── EmptyState.jsx        # Standardized empty state placeholders
│   │   │   │   ├── FormField.jsx         # Accessible form inputs with label/error
│   │   │   │   ├── Input.jsx             # Standard text & numeric inputs
│   │   │   │   ├── Modal.jsx             # Accessible backdrop & dialog shell
│   │   │   │   ├── Select.jsx            # Native custom styled selects
│   │   │   │   └── index.js              # Barrel export for UI components
│   │   │   └── Layout.jsx                # Responsive shell, sidebar & sticky topbar
│   │   ├── lib/
│   │   │   └── api.js                    # Fetch wrapper with auto token refresh
│   │   ├── pages/
│   │   │   ├── MoneyLentPage.jsx         # Personal loan & repayment tracking
│   │   │   └── QRCodeGenerator.jsx       # QR designer with cloud history
│   │   ├── App.jsx                       # Routing, state coordination, and views
│   │   ├── main.jsx                      # Vite entry point
│   │   └── styles.css                    # Tailwind CSS v4 setup and color theme
│   ├── .env.example                      # Client environment template
│   ├── package.json
│   └── vite.config.js
├── server/                               # Backend Express REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                     # MongoDB Mongoose connection handler
│   │   ├── middleware/
│   │   │   └── auth.js                   # JWT verification & req.user injection
│   │   ├── models/
│   │   │   ├── Budget.js                 # Monthly category budget schema
│   │   │   ├── Category.js               # Category metadata & archive flag
│   │   │   ├── Expense.js                # Core transaction records
│   │   │   ├── Lending.js                # Loan records & repayment subdocuments
│   │   │   ├── OneTimeToken.js           # Password reset tokens
│   │   │   ├── QRCode.js                 # Saved QR code designs
│   │   │   ├── RefreshSession.js         # Rotating session hashes
│   │   │   └── User.js                   # User credentials, PQSI hashes & currency
│   │   ├── routes/
│   │   │   ├── auth.js                   # Register, login, PQSI, refresh, logout
│   │   │   ├── budgets.js                # Category budget management
│   │   │   ├── categories.js             # Category management & archiving
│   │   │   ├── expenses.js               # Transaction CRUD & aggregation
│   │   │   ├── insights.js               # Dashboard & annual report metrics
│   │   │   ├── lending.js                # Loans and repayment tracking
│   │   │   ├── qrCodes.js                # QR code CRUD (Admin restricted)
│   │   │   └── settings.js               # Profile, currency, and PQSI code settings
│   │   ├── utils/
│   │   │   ├── pqsi.js                   # HMAC & bcrypt code validation
│   │   │   └── tokens.js                 # JWT & HttpOnly cookie configuration
│   │   └── server.js                     # App initialization & middleware pipeline
│   ├── .env.example                      # Server environment template
│   └── package.json
└── README.md
```

---

## Environment Configuration

### Backend (`server/.env`)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | No | `5000` | Port for the Express REST API |
| `NODE_ENV` | No | `development` | Runtime mode (`development` or `production`) |
| `MONGODB_URI` | Yes | — | MongoDB connection string (e.g. `mongodb://127.0.0.1:27017`) |
| `MONGODB_DATABASE` | No | `expense_manager` | Target MongoDB database name |
| `CLIENT_ORIGIN` | Yes | `http://localhost:5173` | Comma-separated list of allowed frontend origins |
| `JWT_ACCESS_SECRET` | Yes | — | Random secret (min 32 characters) for signing access tokens |
| `PQSI_HMAC_SECRET` | Yes | — | Random secret (min 32 characters) for HMAC PQSI lookup hashes |
| `ACCESS_TOKEN_MINUTES` | No | `15` | Expiry duration for JWT access tokens |
| `REFRESH_TOKEN_DAYS` | No | `30` | Expiry duration for rotating refresh sessions |
| `COOKIE_SECURE` | No | `false` | Must be `true` in production with HTTPS |
| `COOKIE_SAME_SITE` | No | `strict` | Cookie SameSite policy (`strict`, `lax`, or `none`) |
| `SMTP_*` | No | — | Optional SMTP settings for email delivery |

### Frontend (`client/.env`)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_URL` | No | `http://localhost:5000/api` | Base URL pointing to the PocketWise backend API |

---

## Installation & Local Setup

### Prerequisites
- **Node.js**: v20.x or v22.x LTS
- **npm**: v10+
- **MongoDB**: MongoDB Community Server installed locally or a free MongoDB Atlas cluster connection URI

---

### Step 1: Start MongoDB
Ensure MongoDB is running locally on port `27017`:
```bash
# Verify MongoDB service status or run:
mongod --dbpath <path-to-data-directory>
```

---

### Step 2: Configure & Start Backend
Open a terminal in the project root:

```bash
cd server

# Create your local environment file
cp .env.example .env
```

Generate secure secrets for `JWT_ACCESS_SECRET` and `PQSI_HMAC_SECRET`. In Windows PowerShell:
```powershell
$bytes = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToBase64String($bytes)
```

Paste the generated string into both `JWT_ACCESS_SECRET` and `PQSI_HMAC_SECRET` in `server/.env`.

Install dependencies and start the development server:
```bash
npm install
npm run dev
```
The API will run at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

---

### Step 3: Configure & Start Frontend
Open a second terminal window:

```bash
cd client

# Create your frontend environment file
cp .env.example .env

# Install dependencies and start Vite dev server
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## REST API Documentation

All protected routes require an `Authorization: Bearer <token>` header containing a valid access token.

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | System status and service health |
| `POST` | `/api/auth/register` | Public | Register a new user with default categories |
| `POST` | `/api/auth/login` | Public | Sign in with email and password |
| `POST` | `/api/auth/login-pqsi` | Public | Fast sign-in using PocketWise Code |
| `POST` | `/api/auth/demo-login` | Public | One-click instant demo session |
| `POST` | `/api/auth/refresh` | Cookie | Rotate refresh session & get fresh access token |
| `POST` | `/api/auth/logout` | Session | Revoke refresh token and clear cookies |
| `GET` | `/api/auth/me` | Authenticated | Retrieve profile data for the active user |
| `POST` | `/api/auth/forgot-password` | Public | Request password reset token using DOB verification |
| `POST` | `/api/auth/reset-password` | Public | Set new password using verified reset token |
| `POST` | `/api/auth/change-password` | Authenticated | Change password with current password confirmation |

### Expenses (`/api/expenses`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/expenses` | Authenticated | List all user expenses |
| `POST` | `/api/expenses` | Authenticated | Record a new expense |
| `PATCH` | `/api/expenses/:id` | Authenticated | Update an existing expense record |
| `DELETE` | `/api/expenses/:id` | Authenticated | Permanently delete an expense |

### Categories (`/api/categories`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/categories` | Authenticated | Retrieve user categories (active & archived) |
| `POST` | `/api/categories` | Authenticated | Create a new custom category |
| `PATCH` | `/api/categories/:id` | Authenticated | Rename, change color, or archive/restore category |
| `DELETE` | `/api/categories/:id` | Authenticated | Delete category (or auto-archive if history exists) |

### Budgets (`/api/budgets`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/budgets?month=M&year=Y` | Authenticated | Get budget limits and spent totals for period |
| `POST` | `/api/budgets` | Authenticated | Set or update a monthly category budget limit |
| `DELETE` | `/api/budgets/:id` | Authenticated | Remove an active budget limit |

### Insights & Analytics (`/api/insights`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/insights/dashboard` | Authenticated | Current month summary, 6-month trend, category breakdown |
| `GET` | `/api/insights/reports?year=Y` | Authenticated | 12-month analytics, totals, and top categories |

### Money Lent (`/api/lending`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/lending` | Authenticated | Get all loans and aggregated repayment balances |
| `POST` | `/api/lending` | Authenticated | Create a new loan record |
| `PATCH` | `/api/lending/:id` | Authenticated | Edit borrower, amount, due date, or notes |
| `DELETE` | `/api/lending/:id` | Authenticated | Delete a loan record and its payment history |
| `POST` | `/api/lending/:id/repayments` | Authenticated | Record a partial or full repayment amount |
| `DELETE` | `/api/lending/:id/repayments/:repaymentId` | Authenticated | Delete a recorded repayment entry |

### QR Code Generator (`/api/qr-codes`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/qr-codes` | Admin Only | List all generated QR code records |
| `POST` | `/api/qr-codes` | Admin Only | Save a newly styled QR code configuration |
| `DELETE` | `/api/qr-codes/:id` | Admin Only | Delete an individual QR code design |
| `DELETE` | `/api/qr-codes` | Admin Only | Clear all QR code history |

### Settings (`/api/settings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `PATCH` | `/api/settings/profile` | Authenticated | Update user full name and display currency |
| `GET` | `/api/settings/pqsi-status` | Authenticated | Check if PocketWise Quick Sign-In is enabled |
| `PATCH` | `/api/settings/pocketwise-code` | Authenticated | Set or update user's PocketWise Quick Sign-In code |

---

## Design System & Theme Tokens

PocketWise uses an intentional, high-contrast financial palette that avoids saturated gradients or heavy black blocks:

- **Primary Brand / Action:** PocketWise Deep Navy (`#1E3A5F` / `hover: #162C48`)
- **Positive / Income / Trend:** Emerald Teal (`#0D9488` / `text-teal-600` / `bg-teal-600`)
- **Warning / Pace:** Warm Amber (`#F59E0B` / `bg-amber-500`)
- **Destructive / Danger:** Soft Crimson (`#E11D48` / `bg-rose-600`)
- **Surfaces & Borders:** Slate White (`#FFFFFF`), Canvas (`#F8FAFC`), Hairline Border (`#E2E8F0`)
- **Typography:** Inter with OpenType tabular numerals (`tabular-nums`) enabled across all monetary amounts.

---

## Production Deployment Checklist

1. **HTTPS Enforcement**: Always run both the frontend and API over SSL/TLS. Set `COOKIE_SECURE=true`.
2. **CORS Allowlist**: Set `CLIENT_ORIGIN` to your explicit production domain(s) (e.g. `https://your-domain.vercel.app`).
3. **Cross-Site Cookies**: If hosting frontend and backend on separate domains (e.g. Vercel and Render), set `COOKIE_SAME_SITE=none` and ensure `COOKIE_SECURE=true`.
4. **Secrets**: Ensure `JWT_ACCESS_SECRET` and `PQSI_HMAC_SECRET` are generated with high-entropy cryptographically random bytes and never committed to source control.
5. **Database**: Connect to a secured MongoDB instance with authentication, TLS enabled, and automated backups.

---

## License

This project is licensed under the [MIT License](LICENSE).
