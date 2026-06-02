# Media Monetization Platform

A web application that allows users to upload photos and videos to earn money. Similar to KLED.ai but with a simpler monetization model.

## Features

✅ **User Authentication** - Register, login, profile management
✅ **Media Uploads** - Upload photos (JPG, PNG) and videos (MP4, WebM)
✅ **Auto-Approval** - Uploads are automatically approved and earnings are credited
✅ **Wallet System** - Track balance with real-time updates
✅ **Fixed Pricing** - $1 per photo, $5 per video
✅ **Withdrawals** - Request cash withdrawal at $50 minimum
✅ **Transaction History** - View all earnings and withdrawals
✅ **Stripe Integration** - Secure payment processing

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: React + React Router
- **Database**: PostgreSQL
- **Storage**: AWS S3
- **Payments**: Stripe

## Project Structure

```
media-monetization/
├── backend/
│   ├── src/
│   │   ├── config/        # Database config
│   │   ├── controllers/   # Business logic
│   │   ├── middleware/    # Auth, validation
│   │   ├── routes/        # API endpoints
│   │   ├── utils/         # S3, Stripe helpers
│   │   └── server.js      # Express app
│   ├── scripts/
│   │   └── migrate.js     # Database setup
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/         # Login, Dashboard
│   │   ├── components/    # Reusable components
│   │   ├── context/       # Auth context
│   │   ├── hooks/         # Custom hooks
│   │   ├── utils/         # API client
│   │   ├── assets/        # Styles, images
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── README.md
└── SETUP.md
```

## Quick Start

### 1. Database Setup

Install PostgreSQL and create database:

```bash
psql -U postgres
CREATE DATABASE media_monetization;
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials:
# - Database credentials
# - JWT_SECRET (any random string)
# - Stripe keys
# - AWS S3 credentials

npm install
npm run migrate  # Create tables
npm run dev      # Start server at http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev      # Start at http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires auth)

### Uploads
- `POST /api/uploads/upload` - Upload file (requires auth, multipart/form-data)
- `GET /api/uploads` - Get user's uploads (requires auth)
- `DELETE /api/uploads/:id` - Delete upload (requires auth)

### Withdrawals
- `POST /api/withdrawals/request` - Request withdrawal (requires auth)
- `GET /api/withdrawals` - Get withdrawal history (requires auth)
- `GET /api/withdrawals/history/transactions` - Get transaction history (requires auth)

## Environment Variables

### Backend (.env)
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=media_monetization
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

PORT=5000
NODE_ENV=development
MIN_WITHDRAWAL=5000
```

## Earnings

- **Photo** (JPG, PNG): $1.00
- **Video** (MP4, WebM): $5.00
- **Minimum Withdrawal**: $50.00

## Next Steps

1. ✅ Project scaffolding complete
2. 🚀 Install dependencies
3. 🔐 Set up database
4. 🔑 Configure AWS S3 and Stripe
5. 🧪 Test authentication flow
6. 📤 Test file uploads
7. 💰 Test withdrawal flow
8. 🚢 Deploy to production

## Notes

- Auto-approval enabled - uploads earn instantly
- Stripe payments are in test mode (replace keys for production)
- S3 bucket must be configured before uploads
- JWT tokens expire after 24 hours
