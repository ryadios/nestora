# Nestora Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
bun install
```

### 2. Set Up Environment Variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

**Required:**
- `DATABASE_URL` - Your PostgreSQL database URL
- `BETTER_AUTH_SECRET` - Random secret key for auth
- `BETTER_AUTH_URL` - Your app URL (http://localhost:3000 for dev)

**Optional (for full functionality):**
- Google OAuth credentials for social login
- Polar credentials for real payment processing

### 3. Set Up Database
```bash
# Run migrations
bunx prisma migrate dev

# Seed sample data
bun prisma/seed.ts
```

### 4. Start Development Server
```bash
bun run dev
```

Visit: `http://localhost:3000`

---

## Creating an Owner Account

### Method 1: Sign Up Through UI ✅ Recommended

1. Go to `http://localhost:3000/auth/signup`
2. **Select "List Property" (Owner role)** using the role selector
3. Fill in your details and sign up
4. You'll be redirected to `/dashboard/owner`

### Method 2: Convert Existing User

If you already have an account, run this script:
```bash
bun scripts/set-user-role.ts your-email@example.com owner
```

### Method 3: Via Prisma Studio

1. Open Prisma Studio:
   ```bash
   bunx prisma studio
   ```
2. Go to the `User` table
3. Find your user and change `role` from `tenant` to `owner`
4. Save and refresh your browser

---

## Accessing Dashboards

### Owner Dashboard
- URL: `http://localhost:3000/dashboard/owner`
- Features:
  - 📊 Statistics overview (properties, occupancy, revenue)
  - 🏠 Property management (CRUD operations)
  - 📝 Application reviews (approve/reject tenants)
  - 👥 Tenant management
  - 💰 Payment tracking
  - 📈 Analytics

### Tenant Dashboard
- URL: `http://localhost:3000/dashboard/tenant`
- Features:
  - 🔍 Browse and filter listings
  - 📋 Submit rental applications
  - 🏡 View current rental
  - 💳 Make payments
  - 🔧 Request maintenance

---

## Polar Payment Setup

### Development Mode (No Polar Account Needed)

**The system works WITHOUT Polar configured!**

When Polar credentials are not set, the app automatically:
- Simulates successful payments
- Marks payments as completed immediately
- Allows you to test the full workflow

This is perfect for development and testing.

### Production Mode (With Polar)

When you're ready for real payments:

#### 1. Create Polar Account
Visit: [https://polar.sh](https://polar.sh)

#### 2. Get API Credentials
1. Go to Settings → Developers → API Keys
2. Create a new API key
3. Copy your Organization ID
4. Copy the API key

#### 3. Configure Webhook
1. In Polar: Settings → Webhooks → Add Endpoint
2. URL: `https://yourdomain.com/api/webhooks/polar`
3. Events to subscribe to:
   - `checkout.created`
   - `checkout.updated`
   - `order.created`
4. Copy the webhook secret

#### 4. Add to .env
```bash
POLAR_ACCESS_TOKEN="polar_secret_xxxxx"
NEXT_PUBLIC_POLAR_ORGANIZATION_ID="your-org-id"
POLAR_WEBHOOK_SECRET="whsec_xxxxx"
```

#### 5. Restart Server
```bash
# Stop current server (Ctrl+C)
bun run dev
```

### Testing Payments

**Without Polar (Dev Mode):**
1. Create an owner account
2. Add a property
3. As a tenant, apply for the property
4. As owner, approve the application
5. As tenant, go to Payments and click "Pay Now"
6. Payment completes instantly ✅

**With Polar (Real Payments):**
1. Follow the same steps above
2. Click "Pay Now" redirects to Polar checkout
3. Complete test payment with Polar's test cards
4. Webhook confirms payment
5. You return to success page

---

## Database Seeding

The seed script creates sample data:
- 1 owner user
- 20 properties around VIT Bhopal
- Various room types, prices, and amenities

```bash
bun prisma/seed.ts
```

**Seed User Credentials:**
- Email: `owner@example.com`
- Password: (set during seed or manually)
- Role: `owner`

---

## Common Issues

### "crypto module" Error in Middleware
**Fixed!** We removed middleware. Auth is now handled in pages using `requireOwner()` and `requireTenant()`.

### Can't Access Owner Dashboard
Make sure:
1. You selected "Owner" role during signup
2. Your user's `role` field is set to `owner` in the database
3. You're logged in

### Payments Not Working
**This is expected in dev mode!** Payments are simulated when Polar isn't configured. This is intentional for development.

### Database Connection Errors
Check your `DATABASE_URL` in `.env` is correct and the database is running.

---

## Next Steps

### For Development:
1. ✅ Create owner account (done!)
2. ✅ Add some properties
3. ✅ Create tenant account (new browser/incognito)
4. ✅ Apply for properties as tenant
5. ✅ Approve as owner
6. ✅ Test payment flow

### For Production:
1. Set up Polar account
2. Configure webhook endpoint
3. Test with real payment processor
4. Deploy application
5. Update environment variables

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: Better-auth with role-based access
- **Payments**: Polar (optional in dev)
- **UI**: shadcn/ui + Tailwind CSS 4
- **Maps**: MapLibre GL
- **Forms**: React Hook Form + Zod

---

## Need Help?

- Check the plan file: `.claude/plans/dazzling-swinging-crescent.md`
- View database: `bunx prisma studio`
- Check logs: Look at server console output
- Environment issues: Compare your `.env` with `.env.example`
