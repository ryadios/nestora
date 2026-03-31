# Nestora Payment Integration Setup Guide

This guide provides detailed step-by-step instructions for setting up Polar payment integration in the Nestora application.

## Overview

Nestora uses [Polar](https://polar.sh) as the primary payment processor for handling rent payments, security deposits, and other property-related transactions. This integration supports:

- ✅ Secure online payments via Polar checkout sessions
- ✅ Automatic payment status tracking via webhooks
- ✅ Real-time notifications for payment events
- ✅ Development mode for testing without real payments
- ✅ Comprehensive payment management for both tenants and owners

## Prerequisites

Before you begin, ensure you have:

- A Polar.sh account (free to create)
- Administrative access to your Nestora application
- Your application's public URL (for webhook configuration)
- Basic understanding of payment processing concepts

---

## Step 1: Create Your Polar Account

### 1.1 Sign Up for Polar
1. Go to [https://polar.sh](https://polar.sh)
2. Click "Sign Up" in the top right corner
3. Choose your sign-up method:
   - **Recommended:** Sign up with GitHub (faster verification)
   - Or use email/password
4. Complete the onboarding process
5. Verify your email address

### 1.2 Complete Your Profile
1. After logging in, click on your avatar in the top right
2. Select "Settings" from the dropdown
3. Complete your profile information:
   - Full name
   - Company name (if applicable)
   - Contact information
4. Save your changes

---

## Step 2: Set Up Your Organization

### 2.1 Access Organization Settings
1. In Polar dashboard, navigate to your organization
2. Go to **Settings** → **Organization**
3. Note your **Organization ID** - you'll need this later

### 2.2 Configure Organization Details
1. **Organization Name:**
   - Use your business name (e.g., "Nestora Properties", "Your Company Name")
   - This name will appear on customer payment pages

2. **Organization Description:**
   - Brief description of your property management business
   - Example: "Professional property management services"

3. **Website URL:**
   - Add your company website (optional but recommended)

4. **Support Email:**
   - Add a customer support email address
   - This will be displayed on payment pages for customer inquiries

### 2.3 Verify Your Organization
1. Polar may require additional verification for payment processing
2. Provide any requested business documentation
3. Wait for approval (typically 1-3 business days)

---

## Step 3: Generate API Credentials

### 3.1 Access Developer Settings
1. In Polar dashboard, go to **Settings** → **Developers**
2. Navigate to **API Keys** section

### 3.2 Create Organization Access Token (OAT)
1. Click **"Create API Key"** or **"New Organization Access Token"**
2. Fill in the details:
   - **Name:** `Nestora Production` (or `Nestora Development` for testing)
   - **Description:** `Payment processing for Nestora application`
3. Click **"Create API Key"**

### 3.3 Secure Your API Key
⚠️ **IMPORTANT:** Your Organization Access Token (OAT) is sensitive information. Treat it like a password.

1. **Copy the API Key Immediately:**
   - The key will only be shown once
   - It starts with `polar_oat_...`
   - Example: `polar_oat_h4UgjkmixHojZNmQ9iXnuXRCVMHDZS4HaTwlf2uMANK`

2. **Store It Securely:**
   - Save it in a password manager
   - Never commit it to version control
   - Never share it via email or chat
   - Never expose it in client-side code

### 3.4 Note Your Organization ID
1. In **Settings** → **Organization**, find your **Organization ID**
2. It should be in UUID format:
   - Example: `1dbfc517-0bbf-4301-9ba8-555ca42b9737`
3. Copy this ID - you'll need it for your environment configuration

---

## Step 4: Configure Webhook Endpoint

Webhooks are essential for real-time payment status updates. They notify your application when payment events occur.

### 4.1 Access Webhook Settings
1. In Polar dashboard, go to **Settings** → **Developers**
2. Navigate to **Webhooks** section
3. Click **"Create Webhook Endpoint"** or **"Add Webhook"**

### 4.2 Configure Webhook Details
1. **Endpoint URL:**
   ```
   https://yourdomain.com/api/webhooks/polar
   ```
   - Replace `yourdomain.com` with your actual domain
   - For local testing: Use ngrok or similar tunneling service

2. **Name:**
   ```
   Nestora Payment Webhook
   ```

3. **Format:** Select `JSON` (default)

4. **Events:** Select the following events for comprehensive payment tracking:

✅ **Checkout Events:**
- `checkout.created` - When a payment session is created
- `checkout.updated` - When checkout status changes

✅ **Order Events (if available):**
- `order.created` - When an order is created (post-payment)

✅ **Payment Events (if available):**
- `payment.created` - When a payment record is created
- `payment.completed` - When payment is successfully processed
- `payment.failed` - When payment processing fails

5. **Organization:** Ensure your organization is selected

### 4.3 Save Webhook Configuration
1. Click **"Create Webhook"** or **"Save"**
2. Polar will show you a test event to verify the endpoint
3. **Copy the Webhook Secret:** This is crucial for verifying webhook authenticity
   - It should start with `whsec_...`
   - Example: `whsec_aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890`

---

## Step 5: Configure Environment Variables

Add the following variables to your application's environment configuration.

### 5.1 Edit `.env` File
```bash
# Polar Payment Integration (Required for production payments)
# Get these from https://polar.sh/settings/developers
POLAR_ACCESS_TOKEN="paste_your_oat_here"
NEXT_PUBLIC_POLAR_ORGANIZATION_ID="paste_your_organization_id_here"
POLAR_WEBHOOK_SECRET="paste_your_webhook_secret_here"

# Application URL (for payment redirects)
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

### 5.2 Replace Placeholder Values
1. **POLAR_ACCESS_TOKEN:**
   - Paste the Organization Access Token (OAT) you copied in Step 3
   - Example: `polar_oat_h4UgjkmixHojZNmQ9iXnuXRCVMHDZS4HaTwlf2uMANK`

2. **NEXT_PUBLIC_POLAR_ORGANIZATION_ID:**
   - Paste the Organization ID from Step 3
   - Example: `1dbfc517-0bbf-4301-9ba8-555ca42b9737`

3. **POLAR_WEBHOOK_SECRET:**
   - Paste the webhook secret from Step 4
   - Example: `whsec_aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890`

4. **NEXT_PUBLIC_APP_URL:**
   - Set to your application's public URL
   - For production: `https://yourdomain.com`
   - For development: `http://localhost:3000`

### 5.3 Development Mode (Optional)
If you want to test without real payments, you can leave the Polar variables empty:

```bash
# For development/testing only
# POLAR_ACCESS_TOKEN=""
# NEXT_PUBLIC_POLAR_ORGANIZATION_ID=""
# POLAR_WEBHOOK_SECRET=""
```

When these are empty, the application will:
- Simulate successful payments
- Complete payments immediately
- Allow full testing of the payment flow

---

## Step 6: Test the Integration

### 6.1 Restart Your Application
```bash
# Stop the current server (if running)
# Press Ctrl+C

# Restart with new environment variables
bun run dev
```

### 6.2 Create Test Data
1. **Create a Test Property:**
   - Log in as an owner
   - Add a new property with test details
   - Set reasonable rent amount (e.g., ₹10,000)

2. **Create a Test Tenant:**
   - Either sign up as a new tenant or use an existing tenant account
   - Ensure the tenant has a different email than the owner

3. **Create Rental Agreement:**
   - As a tenant, apply for the test property
   - As an owner, approve the application
   - This creates a rental agreement with pending payments

### 6.3 Test Payment Flow

#### Scenario A: Development Mode (No Polar Configuration)
1. **Access Tenant Dashboard:**
   - Log in as the tenant
   - Go to `/dashboard/tenant/payments`

2. **Initiate Payment:**
   - You should see pending rent payment
   - Click "Pay Now" button
   - Payment should complete immediately (simulated)

3. **Verify Success:**
   - You should be redirected to success page
   - Payment status should show "Completed"
   - Owner should see the payment in their dashboard

#### Scenario B: Production Mode (With Polar)
1. **Access Tenant Dashboard:**
   - Log in as the tenant
   - Go to `/dashboard/tenant/payments`

2. **Initiate Payment:**
   - Click "Pay Now" for a pending payment
   - You should be redirected to Polar's secure checkout page

3. **Complete Test Payment:**
   - Use Polar's test card details:
     - **Card Number:** `4242 4242 4242 4242`
     - **Expiry Date:** Any future date (e.g., `12/25`)
     - **CVC:** Any 3 digits (e.g., `123`)
     - **Postal Code:** Any 5 digits (e.g., `12345`)

4. **Verify Payment:**
   - Complete the payment process
   - You should be redirected back to your application
   - Payment status should update to "Completed"
   - Check webhook logs in Polar dashboard

### 6.4 Test Webhook Integration
1. **Check Webhook Logs:**
   - In Polar dashboard, go to **Settings** → **Developers** → **Webhooks**
   - Click on your webhook endpoint
   - View recent webhook events and their status

2. **Verify Event Handling:**
   - Test `checkout.created` events
   - Test `checkout.updated` events
   - Verify payment status updates correctly

3. **Test Error Handling:**
   - Test failed payments (use declined test card: `4000 0000 0000 0002`)
   - Verify error messages are displayed correctly
   - Check that payment status updates appropriately

---

## Step 7: Configure Payment Methods

### 7.1 Supported Payment Methods
Nestora supports multiple payment methods through Polar:

| Method | Status | Description |
|--------|--------|-------------|
| **Polar Checkout** | ✅ Primary | Online card payments via Polar checkout sessions |
| **Bank Transfer** | ✅ Available | Manual bank transfers (owner verification) |
| **Cash** | ✅ Available | Cash payments (owner verification) |
| **Other** | ✅ Available | Custom payment methods |

### 7.2 Configure Payment Fees
Payment fees are automatically calculated based on the payment method:

- **Polar Checkout:** Fees determined by Polar (typically 2.9% + ₹30 for Stripe processing)
- **Bank Transfer:** 0% (manual processing)
- **Cash:** 0% (manual processing)
- **Other:** 0% (configurable)

### 7.3 Enable/Disable Methods
You can customize which payment methods are available by editing:
- `src/lib/polar.ts` - `PAYMENT_CONFIG.methods`

---

## Step 8: Set Up Recurring Payments

### 8.1 Automatic Rent Generation
Nestora automatically generates monthly rent payments:

1. **Cron Job Setup:**
   - Set up a cron job to run on the 1st of each month
   - Execute the `generateMonthlyPayments` function

2. **Example Cron Command:**
   ```bash
   0 0 1 * * curl -X POST https://yourdomain.com/api/cron/generate-payments \
     -H "Authorization: Bearer your-cron-secret"
   ```

### 8.2 Deposit Management
Security deposits are automatically created:
- When a rental agreement is signed
- Due within 7 days of agreement creation
- Can be paid separately from rent

### 8.3 Late Fee Configuration
Late fees can be configured:
- Automatic calculation for overdue payments
- Customizable fee amounts and grace periods
- Manual override capability

---

## Step 9: Go Live Checklist

Before deploying to production, complete this checklist:

### ✅ Security
- [ ] All Polar credentials are stored securely
- [ ] Environment variables are properly set
- [ ] Webhook endpoint is using HTTPS
- [ ] Webhook secret is configured correctly
- [ ] API keys have appropriate permissions
- [ ] OAT is never exposed in client-side code

### ✅ Configuration
- [ ] Organization details are complete and accurate
- [ ] Payment methods are configured as desired
- [ ] Webhook events are properly subscribed:
  - `checkout.created` ✅
  - `checkout.updated` ✅
  - `order.created` (if available) ✅
  - `payment.created` (if available) ✅
  - `payment.completed` (if available) ✅
  - `payment.failed` (if available) ✅
- [ ] Application URL is correct
- [ ] Currency settings match your region

### ✅ Testing
- [ ] Development mode testing completed
- [ ] Production mode testing with test cards
- [ ] Webhook integration verified
- [ ] Error handling tested
- [ ] Mobile responsiveness checked

### ✅ Compliance
- [ ] Privacy policy updated for payment processing
- [ ] Terms of service include payment terms
- [ ] Refund policy is clearly stated
- [ ] Contact information is up to date

### ✅ Monitoring
- [ ] Payment success monitoring set up
- [ ] Error alerting configured
- [ ] Webhook failure notifications
- [ ] Revenue reporting working

---

## Troubleshooting

### Common Issues and Solutions

#### 1. "Payment System Not Configured" Error
**Cause:** Missing or invalid Polar credentials
**Solution:**
- Verify all environment variables are set correctly
- Check for typos in API keys
- Ensure OAT has not expired
- Verify Organization ID is correct

#### 2. Webhook Not Receiving Events
**Cause:** Webhook URL incorrect or not accessible
**Solution:**
- Verify webhook URL is correct and publicly accessible
- Check SSL certificate validity
- Use tools like webhook.site for testing
- Ensure webhook events are properly selected in Polar dashboard

#### 3. Payment Status Not Updating
**Cause:** Webhook signature verification failed
**Solution:**
- Verify webhook secret is correct
- Check webhook logs in Polar dashboard
- Ensure webhook handler is working correctly
- Test webhook signature verification

#### 4. Test Cards Not Working
**Cause:** Using incorrect test card details
**Solution:**
- Use only Polar's official test cards:
  - Success: `4242 4242 4242 4242`
  - Declined: `4000 0000 0000 0002`
- Ensure test mode is enabled in Polar
- Check card details for accuracy

#### 5. Invalid Webhook Events Error
**Cause:** Polar has updated their webhook events
**Solution:**
- Use only the confirmed available events:
  - `checkout.created` ✅
  - `checkout.updated` ✅
- Remove any unavailable events like:
  - `checkout.completed` ❌ (not available)
  - `checkout.failed` ❌ (not available)
  - All product events ❌ (not available)
- Check Polar's latest documentation for current webhook events

#### 6. Authentication Errors
**Cause:** Using incorrect token type
**Solution:**
- Ensure you're using Organization Access Tokens (OAT), not Personal Access Tokens
- OATs start with `polar_oat_...`
- Use the correct header: `Authorization: Bearer polar_oat_...`

### Support Resources

- **Polar Documentation:** [https://polar.sh/docs](https://polar.sh/docs)
- **Polar API Reference:** [https://docs.polar.sh/api-reference](https://docs.polar.sh/api-reference)
- **Polar Support:** support@polar.sh
- **Nestora Issues:** Create an issue in the project repository

---

## Best Practices

### Security
- Never commit API keys or secrets to version control
- Use environment-specific configurations
- Regularly rotate API keys
- Monitor webhook payloads for suspicious activity
- Never expose OAT in client-side code

### Performance
- Implement payment caching where appropriate
- Use pagination for payment history
- Optimize database queries for payment data
- Handle webhook events efficiently

### User Experience
- Provide clear payment status indicators
- Send confirmation emails for all payments
- Offer multiple payment methods when possible
- Design mobile-friendly payment interfaces

### Business Logic
- Implement proper payment validation
- Handle currency conversions correctly
- Set up automated payment reminders
- Maintain detailed audit trails

---

## Conclusion

You have successfully set up Polar payment integration for Nestora! Your application can now:

- Process secure online payments via Polar checkout sessions
- Track payment status in real-time via webhooks
- Send automatic notifications for `checkout.created` and `checkout.updated` events
- Generate comprehensive payment reports
- Handle multiple payment methods

Remember to regularly:

- Monitor payment success rates
- Update Polar credentials if compromised
- Test webhook connectivity periodically
- Stay informed about Polar updates and changes
- Check Polar's documentation for the latest webhook events

---

**Important Notes:**
- **Available Webhook Events:** Only `checkout.created` and `checkout.updated` are confirmed available. Do not use `checkout.completed`, `checkout.failed`, or product events as they are not available in Polar's current API.
- **Authentication:** Use Organization Access Tokens (OAT) starting with `polar_oat_...`
- **Security:** Never expose OAT in client-side code or public repositories
- **Testing:** Use the provided test card numbers for testing payments

**Last Updated:** March 29, 2026  
**Version:** 2.1.0 (Updated with correct Polar API information)