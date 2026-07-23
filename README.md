# SkillSphere – AI-Powered Hyperlocal Freelance Ecosystem

<div align="center">
  <h3>🚀 Connect. Create. Succeed.</h3>
  <p>A production-ready, enterprise-grade MERN Stack platform connecting Clients and Freelancers with AI-powered job matching.</p>

  ![Node.js](https://img.shields.io/badge/Node.js-18+-green)
  ![React](https://img.shields.io/badge/React-18-blue)
  ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
  ![License](https://img.shields.io/badge/License-MIT-yellow)
</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## 🌟 Overview

SkillSphere is a hyperlocal freelance marketplace that uses AI to intelligently match clients with the best freelancers based on skills, experience, ratings, location, and budget. The platform features real-time communication, milestone-based payments, a reputation system, and comprehensive analytics.

### Key Highlights
- 🤖 **AI Job Matching** — Weighted cosine similarity algorithm ranks freelancers with a match score
- 💬 **Real-time Chat** — Socket.io powered chat with typing indicators and read receipts
- 🏆 **Reputation System** — Automatic Bronze/Silver/Gold/Diamond badges
- 📊 **Analytics Dashboards** — Chart.js powered insights for all user roles
- 🔐 **Enterprise Security** — JWT, refresh tokens, 2FA, rate limiting, CORS, Helmet

---

## ✨ Features

### For Clients
- Post and manage jobs with detailed requirements
- AI-powered freelancer recommendations with match scores
- Milestone-based project tracking and payment release
- Real-time chat with hired freelancers
- Rate and review freelancers
- Analytics dashboard with spending insights

### For Freelancers
- Rich portfolio system with images, videos, GitHub links
- AI job recommendations tailored to your skills
- Reputation scoring with tiered badges
- Real-time job alerts and notifications
- Milestone submission and payment tracking
- Earnings analytics dashboard

### For Admins
- User management (approve freelancers, deactivate accounts)
- Job moderation and status management
- Review moderation
- Platform-wide analytics and reporting
- Fraud detection flags

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 + Vite | UI Framework & Build Tool |
| TailwindCSS | Styling |
| Redux Toolkit | State Management |
| React Router v6 | Client-side Routing |
| Framer Motion | Animations |
| Chart.js | Analytics Charts |
| Socket.io Client | Real-time Features |
| React Hook Form + Yup | Form Validation |
| Axios | HTTP Client |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js + Express | API Server |
| MongoDB + Mongoose | Database |
| JWT + Bcrypt | Authentication |
| Socket.io | WebSockets |
| Passport.js | Google OAuth |
| Nodemailer | Email |
| Multer + Cloudinary | File Uploads |
| Speakeasy | 2FA TOTP |
| Helmet + CORS | Security |
| express-rate-limit | Rate Limiting |

---

## 📁 Project Structure

```
skillsphere/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   ├── cloudinary.js
│   │   └── passport.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── freelancerController.js
│   │   ├── clientController.js
│   │   ├── jobController.js
│   │   ├── applicationController.js
│   │   ├── reviewController.js
│   │   ├── chatController.js
│   │   ├── milestoneController.js
│   │   ├── paymentController.js
│   │   ├── notificationController.js
│   │   ├── adminController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   ├── models/
│   │   ├── User.js
│   │   ├── FreelancerProfile.js
│   │   ├── ClientProfile.js
│   │   ├── Job.js
│   │   ├── Application.js
│   │   ├── Milestone.js
│   │   ├── Conversation.js
│   │   ├── Message.js
│   │   ├── Review.js
│   │   ├── Notification.js
│   │   ├── Payment.js
│   │   ├── Skill.js
│   │   └── Category.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── freelancerRoutes.js
│   │   ├── clientRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── chatRoutes.js
│   │   ├── milestoneRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── adminRoutes.js
│   │   └── analyticsRoutes.js
│   ├── services/
│   │   ├── emailService.js
│   │   └── aiMatchingService.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── client/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Navbar.jsx
    │   │   │   ├── Sidebar.jsx
    │   │   │   ├── Footer.jsx
    │   │   │   └── DashboardLayout.jsx
    │   │   ├── ui/
    │   │   │   ├── Button.jsx
    │   │   │   ├── Input.jsx
    │   │   │   ├── Card.jsx
    │   │   │   ├── Badge.jsx
    │   │   │   ├── Modal.jsx
    │   │   │   ├── Spinner.jsx
    │   │   │   ├── StarRating.jsx
    │   │   │   ├── SkillTag.jsx
    │   │   │   ├── AIScoreBadge.jsx
    │   │   │   └── ReputationBadge.jsx
    │   │   ├── cards/
    │   │   │   ├── JobCard.jsx
    │   │   │   ├── FreelancerCard.jsx
    │   │   │   ├── ReviewCard.jsx
    │   │   │   └── ApplicationCard.jsx
    │   │   ├── charts/
    │   │   │   ├── LineChart.jsx
    │   │   │   ├── BarChart.jsx
    │   │   │   ├── DoughnutChart.jsx
    │   │   │   └── StatsCard.jsx
    │   │   ├── features/
    │   │   │   ├── MilestoneTracker.jsx
    │   │   │   ├── ChatWindow.jsx
    │   │   │   ├── PortfolioGallery.jsx
    │   │   │   ├── SearchFilterPanel.jsx
    │   │   │   ├── NotificationDropdown.jsx
    │   │   │   └── AIRecommendations.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── hooks/
    │   │   ├── useAuth.js
    │   │   ├── useSocket.js
    │   │   ├── useDebounce.js
    │   │   ├── useInfiniteScroll.js
    │   │   └── useLocalStorage.js
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── AboutPage.jsx
    │   │   ├── NotFoundPage.jsx
    │   │   ├── auth/
    │   │   │   ├── LoginPage.jsx
    │   │   │   ├── SignupPage.jsx
    │   │   │   ├── ForgotPasswordPage.jsx
    │   │   │   ├── ResetPasswordPage.jsx
    │   │   │   └── VerifyEmailPage.jsx
    │   │   ├── dashboard/
    │   │   │   ├── ClientDashboard.jsx
    │   │   │   ├── FreelancerDashboard.jsx
    │   │   │   └── AdminDashboard.jsx
    │   │   ├── jobs/
    │   │   │   ├── JobsPage.jsx
    │   │   │   ├── JobDetailPage.jsx
    │   │   │   ├── CreateJobPage.jsx
    │   │   │   └── ApplyJobPage.jsx
    │   │   ├── profile/
    │   │   │   ├── ProfilePage.jsx
    │   │   │   └── EditProfilePage.jsx
    │   │   ├── ApplicationsPage.jsx
    │   │   ├── ChatPage.jsx
    │   │   ├── NotificationsPage.jsx
    │   │   ├── SettingsPage.jsx
    │   │   ├── AnalyticsPage.jsx
    │   │   └── admin/
    │   │       ├── AdminUsersPage.jsx
    │   │       ├── AdminJobsPage.jsx
    │   │       └── AdminReportsPage.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── jobService.js
    │   │   ├── freelancerService.js
    │   │   ├── chatService.js
    │   │   ├── applicationService.js
    │   │   ├── milestoneService.js
    │   │   ├── notificationService.js
    │   │   └── analyticsService.js
    │   ├── store/
    │   │   ├── index.js
    │   │   ├── authSlice.js
    │   │   ├── jobsSlice.js
    │   │   ├── chatSlice.js
    │   │   ├── notificationsSlice.js
    │   │   └── uiSlice.js
    │   ├── utils/
    │   │   ├── constants.js
    │   │   ├── helpers.js
    │   │   └── validators.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB Atlas account (free)
- Cloudinary account (free)
- Google Cloud Console project (for OAuth)
- Gmail account with App Password

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/skillsphere.git
cd skillsphere
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../client
npm install
```

4. **Set up environment variables**
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# Frontend  
cp client/.env.example client/.env
# Edit client/.env with your values
```

5. **Seed the database (optional)**
```bash
cd backend
npm run seed
```

6. **Start development servers**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

7. **Open the app**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Default Admin Account
```
Email: admin@skillsphere.com
Password: Admin@123456
```

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/skillsphere

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
REFRESH_TOKEN_EXPIRE=7d

# Frontend URL
CLIENT_URL=http://localhost:5173

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

## 📚 API Documentation

See [API_DOCS.md](./API_DOCS.md) for the complete API reference.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/google` | Google OAuth |
| GET | `/api/jobs` | List all jobs |
| POST | `/api/jobs` | Create job |
| GET | `/api/freelancers/ai/recommendations` | AI match |
| POST | `/api/applications` | Apply to job |
| GET | `/api/chat/conversations` | Get chats |
| GET | `/api/analytics/users` | User analytics |

---

## 🗄️ Database Schema

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for full ER diagram and collection schemas.

---

## 🌐 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step deployment guides for:
- **Frontend** → Vercel
- **Backend** → Render
- **Database** → MongoDB Atlas

---

## 🔐 Security Features

- JWT authentication with short-lived access tokens (15min)
- Refresh token rotation stored in DB
- Password hashing with bcryptjs (salt rounds: 12)
- Google OAuth 2.0
- Email verification required
- TOTP-based Two-Factor Authentication
- Rate limiting per IP (auth: 15 req/15min, API: 100 req/15min)
- HTTP security headers via Helmet
- CORS whitelist
- XSS protection via express-mongo-sanitize
- Input validation on all endpoints
- Role-based access control (RBAC)

---

## 🤖 AI Matching Algorithm

The matching score is computed as:

```
matchScore = (
  skillOverlap     × 0.35 +   // Jaccard similarity of skill sets
  ratingScore      × 0.20 +   // (avgRating / 5)
  experienceMatch  × 0.15 +   // Level match
  budgetFit        × 0.15 +   // Hourly rate vs budget
  locationScore    × 0.10 +   // Distance-based (0-100)
  completionRate   × 0.05     // On-time delivery %
) × 100
```

Freelancers are ranked by this score and returned with a score breakdown.

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.

---

<div align="center">
  <p>Built with ❤️ for the SkillSphere Internship Project</p>
  <p>⭐ Star this repo if you found it helpful!</p>
</div>
