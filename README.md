# RBN Market - MLM Binary Tree Platform

🚀 Complete production-ready MLM (Multi-Level Marketing) Binary Tree platform with premium dark theme.

## 📋 Features

### Core MLM Features
- ✅ Binary Tree MLM Structure (3+3 per level)
- ✅ Automatic Rank System (7 ranks)
- ✅ Direct & Level Income Distribution
- ✅ E-Pin System (Digital activation)
- ✅ Weekly Payout System
- ✅ Wallet Management
- ✅ Bank Details Integration

### Admin Features
- ✅ Admin Dashboard with Analytics
- ✅ Google Authenticator 2FA
- ✅ E-Pin Generation & Management
- ✅ Weekly Payout Processing
- ✅ Excel Export (SBI/HDFC/ICICI Compatible)
- ✅ User Management
- ✅ Reports & Analytics

### User Features
- ✅ Dashboard with Income Overview
- ✅ Binary Tree Visualization
- ✅ Wallet & Transaction History
- ✅ Rank Progression
- ✅ E-Pin Management
- ✅ Bank Details Management
- ✅ Real-time Notifications

## 🛠 Tech Stack

### Frontend
- React 18+
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router DOM
- Axios
- React Hook Form
- Recharts

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT Authentication
- bcrypt
- Speakeasy (Google Authenticator)
- Multer
- ExcelJS

## 📁 Project Structure

```
rbn-market/
├── frontend/                  # React TypeScript Frontend
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── hooks/             # Custom hooks
│   │   ├── services/          # API services
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Utilities
│   │   ├── layouts/           # Layout components
│   │   └── App.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/                   # Node.js Express Backend
│   ├── src/
│   │   ├── routes/            # API routes
│   │   ├── controllers/       # Route controllers
│   │   ├── middleware/        # Custom middleware
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Utilities
│   │   ├── config/            # Configuration
│   │   └── server.ts
│   ├── prisma/                # Database schema
│   ├── uploads/               # File uploads
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- Git

### Installation

#### 1. Clone Repository
```bash
git clone https://github.com/darksoham/rbn-market.git
cd rbn-market
```

#### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Configure DATABASE_URL in .env
# DATABASE_URL="postgresql://user:password@localhost:5432/rbn_market"

# Run migrations
npx prisma migrate dev --name init

# Seed admin user
node scripts/seed-admin.js

# Start backend
npm run dev
```

#### 3. Frontend Setup
```bash
cd frontend
npm install

# Start frontend
npm run dev
```

## 🔐 Default Admin Credentials

**Email:** admin@rbnmarket.com
**Password:** Admin@123456

⚠️ **Change these credentials immediately in production!**

## 📊 Database Schema

- **users** - User accounts
- **admin_users** - Admin accounts with 2FA
- **tree_positions** - Binary tree structure
- **epins** - E-Pin inventory
- **epin_requests** - E-Pin purchase requests
- **wallets** - User wallets
- **incomes** - Income transactions
- **payouts** - Weekly payouts
- **bank_details** - User bank information
- **ranks** - User rank information
- **notifications** - User notifications

## 💰 MLM Plan

### Income Structure
- **Direct Income:** ₹200 per direct referral
- **Level 1 Income:** ₹100 (from direct's referral)
- **Level 2 Income:** ₹50 (from level 1's referral)
- **Rank Bonus:** Up to ₹5000 per rank

### Rank System
1. **Rising Starter** - 3+3 (6 members)
2. **Growth Warrior** - 7+7 (14 members)
3. **Target Crusher** - 30+30 (60 members)
4. **Power Performer** - 100+100 (200 members)
5. **Elite Achiever** - 300+300 (600 members)
6. **Master Leader** - 1000+1000 (2000 members)
7. **Ultimate Champion** - 3500+3500 (7000 members)

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/admin-login` - Admin login
- `POST /api/auth/forgot-password` - Password reset

### User
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/dashboard` - Dashboard data

### MLM
- `GET /api/tree/binary` - Get binary tree
- `GET /api/tree/members` - Get team members
- `GET /api/wallet/balance` - Get wallet balance

### E-Pins
- `POST /api/epins/request` - Request E-Pins
- `GET /api/epins/my-pins` - Get user's pins

### Admin
- `POST /api/admin/epins/create` - Create E-Pins
- `GET /api/admin/epin-requests` - Pending requests
- `POST /api/admin/epin-requests/approve` - Approve request
- `POST /api/admin/payouts/generate` - Generate weekly payout

## 🔒 Security Features

- ✅ JWT Token Authentication
- ✅ bcrypt Password Hashing
- ✅ Google Authenticator 2FA (Admin)
- ✅ Role-based Access Control
- ✅ SQL Injection Prevention (Prisma)
- ✅ File Upload Validation
- ✅ CORS Protection
- ✅ Rate Limiting

## 📦 Deployment

### Frontend (Vercel)
```bash
npm i -g vercel
cd frontend
vercel
```

### Backend (Railway/Render)
- Connect GitHub repository
- Set environment variables
- Deploy

## 📄 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/rbn_market
JWT_SECRET=your-secret-key
ADMIN_JWT_SECRET=admin-secret-key
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password
NODE_ENV=development
PORT=5000
```

### Frontend (.env.local)
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=RBN Market
```

## 📧 Support

For support, email: support@rbnmarket.com

## 📄 License

MIT License - See LICENSE file for details

## 👨‍💻 Author

RBN Market Development Team

---

**Last Updated:** 2026-05-08
**Version:** 1.0.0
