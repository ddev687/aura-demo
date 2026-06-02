# Setup Guide

## Prerequisites

- Node.js 16+ installed
- PostgreSQL 12+ installed
- AWS S3 bucket created
- Stripe account (test mode)

## Step 1: Database Setup

### macOS with Homebrew

```bash
brew install postgresql
brew services start postgresql
```

### Create Database

```bash
psql -U postgres
```

Then in psql:
```sql
CREATE DATABASE media_monetization;
\q
```

## Step 2: AWS S3 Setup

1. Go to [AWS Console](https://console.aws.amazon.com)
2. Create an S3 bucket (e.g., `media-monetization-uploads`)
3. Create IAM user with S3 access:
   - Go to IAM > Users > Create User
   - Attach policy: `AmazonS3FullAccess`
   - Create access key
4. Copy Access Key ID and Secret Access Key

## Step 3: Stripe Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Get your API keys from Developers > API keys:
   - Publishable Key (pk_test_...)
   - Secret Key (sk_test_...)

## Step 4: Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=media_monetization
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_random_secret_key_here

STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here

AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=media-monetization-uploads

PORT=5000
NODE_ENV=development
MIN_WITHDRAWAL=5000
```

Install and migrate:
```bash
npm install
npm run migrate
npm run dev
```

Backend should start at `http://localhost:5000`

## Step 5: Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend should start at `http://localhost:3000`

## Testing the App

### 1. Create Account
- Go to http://localhost:3000
- Click "Sign Up"
- Enter email, username, password

### 2. Upload File
- Go to Dashboard
- Drag and drop an image or video
- See balance increase

### 3. Delete Upload
- Click Delete on any upload
- See balance decrease

### 4. Request Withdrawal
- Need balance ≥ $50.00
- Click "Request Withdrawal"
- Complete Stripe payment in test mode

### 5. Check Transactions
- Click "Transactions" tab
- View all earnings and withdrawals

## Test Stripe Card

Use this test card in Stripe payment form:
- **Card Number**: 4242 4242 4242 4242
- **Expiry**: 12/34
- **CVC**: 123

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
- Make sure PostgreSQL is running: `brew services start postgresql`
- Check credentials in `.env`

### S3 Upload Error
```
Error: NoCredentialsError
```
- Verify AWS credentials in `.env`
- Check IAM user has S3 permissions

### Stripe Error
```
Error: Invalid API Key
```
- Get fresh keys from Stripe Dashboard
- Make sure you're using secret key on backend

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
- Kill process: `lsof -ti:5000 | xargs kill -9`
- Or change PORT in `.env`

## Next: Deploy to Production

See production deployment guides:
- **Backend**: Deploy to Render, Railway, or AWS
- **Frontend**: Deploy to Vercel or Netlify
- **Database**: Use AWS RDS or Railway
- **Storage**: Use AWS S3 (already configured)
- **Update environment variables** in production
