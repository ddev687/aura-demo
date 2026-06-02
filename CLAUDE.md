# Media Monetization Platform - Development Guide

## Project Overview

A full-stack web application (KLED.ai clone) where users upload photos/videos to earn money.

**Tech Stack**: Node.js/Express, React, PostgreSQL, AWS S3, Stripe

**Key Features**:
- User authentication (JWT)
- Photo/video uploads with auto-approval
- Wallet system ($1/photo, $5/video)
- Stripe payment processing
- Transaction history
- Minimum $50 withdrawal threshold

## Quick Start

```bash
# Terminal 1: Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run migrate  # Setup database
npm run dev      # Runs on localhost:5000

# Terminal 2: Frontend
cd frontend
npm install
npm run dev      # Runs on localhost:3000
```

## Project Structure

```
/backend/src/
  ├── controllers/  # Business logic (auth, uploads, withdrawals)
  ├── routes/       # API endpoints
  ├── middleware/   # Auth verification
  ├── utils/        # S3, Stripe helpers
  ├── config/       # Database connection
  └── server.js     # Express app entry

/frontend/src/
  ├── pages/        # AuthPage, Dashboard
  ├── components/   # PrivateRoute
  ├── context/      # AuthContext (user state)
  ├── hooks/        # useAuth
  ├── utils/        # API client (axios)
  └── App.jsx       # Router setup
```

## Key Database Schema

- **users** - id, email, password_hash, username, wallet_balance
- **uploads** - id, user_id, file_url, file_type, earnings, status
- **transactions** - id, user_id, amount, type (upload_earnings/withdrawal)
- **withdrawals** - id, user_id, amount, status, stripe_payment_intent_id

## API Endpoints

All endpoints require `Authorization: Bearer {token}` except /auth/register and /auth/login

### Auth
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get current user

### Uploads
- `POST /api/uploads/upload` - Upload file (multipart/form-data)
- `GET /api/uploads` - List user's uploads
- `DELETE /api/uploads/:id` - Delete upload

### Withdrawals
- `POST /api/withdrawals/request` - Request payout
- `GET /api/withdrawals` - List withdrawal history
- `GET /api/withdrawals/history/transactions` - List all transactions

## Configuration

### Environment Variables (Backend)

Create `backend/.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=media_monetization
DB_USER=postgres
DB_PASSWORD=<your_password>

JWT_SECRET=<any_random_string>

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

AWS_ACCESS_KEY_ID=<your_key>
AWS_SECRET_ACCESS_KEY=<your_secret>
AWS_REGION=us-east-1
AWS_S3_BUCKET=<your_bucket_name>

PORT=5000
NODE_ENV=development
MIN_WITHDRAWAL=5000
```

## Implementation Notes

### Authentication Flow
1. User registers → JWT token created → stored in localStorage
2. Every request includes token in Authorization header
3. `authMiddleware` verifies token before accessing protected routes

### Upload Flow
1. User selects file → uploaded to S3 via backend
2. File saved in DB with earnings amount
3. Wallet balance updated instantly (auto-approval)
4. Transaction recorded for history

### Withdrawal Flow
1. User requests withdrawal (needs balance ≥ $50)
2. Stripe PaymentIntent created
3. Balance deducted from wallet
4. User completes payment in modal
5. Withdrawal recorded when payment succeeds

## Common Tasks

### Add New Upload Earnings Type
1. Update `EARNINGS_PER_UPLOAD` in `backend/src/controllers/uploadController.js`
2. Add validation in file filter in `backend/src/routes/uploads.js`

### Change Min Withdrawal Amount
Update `MIN_WITHDRAWAL` in `.env` file (in cents)

### Modify Wallet UI
Edit `frontend/src/pages/Dashboard.jsx` - `.walletCard` section

### Add Transaction Filter
Extend `getTransactionHistory` in `backend/src/controllers/withdrawalController.js`

## Testing

### Test Cards (Stripe Test Mode)
- Success: 4242 4242 4242 4242 (exp: 12/34, cvc: 123)
- Decline: 4000 0000 0000 0002

### Test Flow
1. Register new account
2. Upload image/video
3. Check wallet balance increased
4. Request withdrawal
5. Complete Stripe payment
6. Verify transaction recorded

## Deployment Checklist

- [ ] Update all API keys (Stripe, AWS, JWT)
- [ ] Change NODE_ENV to production
- [ ] Set secure database password
- [ ] Enable HTTPS
- [ ] Set up proper error logging
- [ ] Configure CORS for frontend domain
- [ ] Run database migrations on production DB
- [ ] Test withdrawal flow end-to-end
- [ ] Set up monitoring/alerts

## Future Enhancements

- [ ] User profiles with avatar
- [ ] Upload approval workflow
- [ ] Analytics dashboard
- [ ] Tiered earning rates
- [ ] Bulk upload support
- [ ] Mobile app
- [ ] Direct bank transfers
- [ ] Referral system
- [ ] Content moderation
