# SkillSphere API Documentation

Base URL (Development): `http://localhost:5000/api`
Base URL (Production): `https://your-backend.onrender.com/api`

## Authentication

All protected endpoints require:
```
Authorization: Bearer <access_token>
```

---

## Auth Endpoints `/api/auth`

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password@123",
  "role": "freelancer",  // "client" | "freelancer"
  "skills": ["React", "Node.js"],  // freelancer only
  "hourlyRate": 25,                // freelancer only
  "city": "Mumbai",
  "companyName": "Acme Inc"        // client only
}

Response 201:
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "user": { "id", "name", "email", "role" },
  "accessToken": "eyJ...",
  "refreshToken": "eyJ..."
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password@123",
  "twoFactorToken": "123456"  // optional, if 2FA enabled
}

Response 200:
{
  "success": true,
  "user": { "id", "name", "email", "role", "avatar" },
  "accessToken": "eyJ...",
  "refreshToken": "eyJ...",
  "requiresTwoFactor": false
}
```

### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{ "refreshToken": "eyJ..." }

Response 200:
{ "accessToken": "eyJ..." }
```

### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{ "email": "john@example.com" }

Response 200:
{ "success": true, "message": "Password reset email sent." }
```

### Reset Password
```http
POST /api/auth/reset-password/:token
Content-Type: application/json

{
  "password": "NewPassword@123",
  "confirmPassword": "NewPassword@123"
}
```

### Verify Email
```http
GET /api/auth/verify-email/:token

Response 200:
{ "success": true, "message": "Email verified successfully." }
```

### Setup 2FA
```http
POST /api/auth/2fa/setup
Authorization: Bearer <token>

Response 200:
{
  "secret": "BASE32SECRET",
  "qrCodeUrl": "data:image/png;base64,..."
}
```

### Verify & Enable 2FA
```http
POST /api/auth/2fa/verify
Authorization: Bearer <token>

{ "token": "123456" }
```

---

## Users `/api/users`

### Get Current User
```http
GET /api/users/me
Authorization: Bearer <token>

Response 200:
{
  "user": { ...userFields },
  "profile": { ...profileFields }
}
```

### Update Profile
```http
PUT /api/users/me
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "name": "John Doe",
  "avatar": <file>
}
```

---

## Freelancers `/api/freelancers`

### List Freelancers
```http
GET /api/freelancers?page=1&limit=10&skills=React,Node&city=Mumbai&minRate=10&maxRate=100&availability=available&sort=rating

Response 200:
{
  "success": true,
  "freelancers": [...],
  "pagination": { "page", "limit", "total", "pages" }
}
```

### Get Freelancer Profile
```http
GET /api/freelancers/:id

Response 200:
{
  "freelancer": {
    "user": { "name", "email", "avatar" },
    "title", "bio", "skills", "portfolio",
    "experience", "education", "reputationScore",
    "badge", "averageRating", "reviewCount"
  }
}
```

### AI Freelancer Recommendations
```http
GET /api/freelancers/ai/recommendations?jobId=<jobId>
Authorization: Bearer <token>

Response 200:
{
  "recommendations": [
    {
      "freelancer": { ...profile },
      "matchScore": 95,
      "breakdown": {
        "skillOverlap": 98,
        "ratingScore": 90,
        "experienceMatch": 100,
        "budgetFit": 85,
        "locationScore": 100,
        "completionRate": 95
      }
    },
    ...
  ]
}
```

### Update Freelancer Profile
```http
PUT /api/freelancers/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Full Stack Developer",
  "bio": "Experienced developer...",
  "skills": [{"name": "React", "level": "expert"}],
  "hourlyRate": 30,
  "availability": "available",
  "location": { "city": "Mumbai", "country": "India" }
}
```

### Add Portfolio Item
```http
POST /api/freelancers/:id/portfolio
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "E-commerce App",
  "description": "Full stack shopping app",
  "url": "https://github.com/...",
  "type": "web",
  "image": <file>
}
```

---

## Jobs `/api/jobs`

### List Jobs
```http
GET /api/jobs?page=1&limit=10&category=<id>&skills=React&minBudget=100&maxBudget=5000&location=Mumbai&isRemote=true&status=open&experienceLevel=intermediate&search=developer&sort=newest

Response 200:
{
  "jobs": [...],
  "pagination": { "page", "limit", "total", "pages" }
}
```

### Create Job
```http
POST /api/jobs
Authorization: Bearer <token> (client role)
Content-Type: application/json

{
  "title": "React Developer Needed",
  "description": "Looking for an experienced React developer...",
  "category": "<categoryId>",
  "skills": ["React", "Redux", "TypeScript"],
  "budget": { "min": 500, "max": 2000, "type": "fixed" },
  "deadline": "2024-12-31",
  "experienceLevel": "intermediate",
  "location": { "city": "Mumbai", "isRemote": true }
}

Response 201:
{ "success": true, "job": { ...jobFields } }
```

### Get Job
```http
GET /api/jobs/:id

Response 200:
{
  "job": { ...jobFields, "client": { ...clientInfo } },
  "isSaved": false,
  "hasApplied": false
}
```

### Hire Freelancer
```http
PUT /api/jobs/:id/hire/:freelancerId
Authorization: Bearer <token> (client role)

Response 200:
{ "success": true, "message": "Freelancer hired successfully" }
```

### Toggle Save Job
```http
POST /api/jobs/:id/save
Authorization: Bearer <token>

Response 200:
{ "success": true, "isSaved": true }
```

---

## Applications `/api/applications`

### Get Applications
```http
GET /api/applications?status=pending&page=1&limit=10
Authorization: Bearer <token>

# Returns freelancer's applications OR client's received applications based on role
```

### Apply to Job
```http
POST /api/applications
Authorization: Bearer <token> (freelancer role)
Content-Type: application/json

{
  "job": "<jobId>",
  "coverLetter": "I am the perfect candidate because...",
  "proposedRate": 25,
  "estimatedDuration": "2 weeks"
}

Response 201:
{
  "success": true,
  "application": { ...applicationFields, "aiMatchScore": 87 }
}
```

### Update Application Status
```http
PUT /api/applications/:id/status
Authorization: Bearer <token> (client role)
Content-Type: application/json

{ "status": "accepted" }  // "accepted" | "rejected"
```

---

## Milestones `/api/milestones`

### Get Milestones for Job
```http
GET /api/milestones/job/:jobId
Authorization: Bearer <token>

Response 200:
{
  "milestones": [
    {
      "title", "description", "amount",
      "deadline", "status", "submission"
    }
  ],
  "totalAmount": 2000,
  "paidAmount": 500
}
```

### Create Milestone
```http
POST /api/milestones
Authorization: Bearer <token> (client role)
Content-Type: application/json

{
  "job": "<jobId>",
  "freelancer": "<freelancerId>",
  "title": "Design Phase",
  "description": "Complete all UI mockups",
  "amount": 500,
  "deadline": "2024-11-15"
}
```

### Submit Work (Freelancer)
```http
POST /api/milestones/:id/submit
Authorization: Bearer <token> (freelancer role)
Content-Type: multipart/form-data

{
  "description": "Completed all designs as specified",
  "attachments": <files>
}
```

### Approve Milestone (Client)
```http
PUT /api/milestones/:id/approve
Authorization: Bearer <token> (client role)

Response 200:
{ "success": true, "message": "Milestone approved and payment released" }
```

---

## Reviews `/api/reviews`

### Get Freelancer Reviews
```http
GET /api/reviews/freelancer/:id?page=1&limit=10

Response 200:
{
  "reviews": [...],
  "averageRating": 4.7,
  "ratingBreakdown": { "5": 45, "4": 12, "3": 3, "2": 1, "1": 0 }
}
```

### Create Review
```http
POST /api/reviews
Authorization: Bearer <token> (client role)
Content-Type: application/json

{
  "reviewee": "<freelancerId>",
  "job": "<jobId>",
  "rating": 5,
  "comment": "Excellent work! Very professional.",
  "pros": ["Fast delivery", "Great communication"],
  "cons": ["None"],
  "type": "client-to-freelancer"
}
```

---

## Chat `/api/chat`

### Get Conversations
```http
GET /api/chat/conversations
Authorization: Bearer <token>

Response 200:
{
  "conversations": [
    {
      "_id", "participants", "lastMessage",
      "unreadCount", "job"
    }
  ]
}
```

### Start Conversation
```http
POST /api/chat/conversations
Authorization: Bearer <token>
Content-Type: application/json

{
  "participantId": "<userId>",
  "jobId": "<jobId>"  // optional
}
```

### Get Messages
```http
GET /api/chat/conversations/:id/messages?page=1&limit=50
Authorization: Bearer <token>

Response 200:
{
  "messages": [...],
  "pagination": { ... }
}
```

---

## Notifications `/api/notifications`

### Get Notifications
```http
GET /api/notifications?page=1&limit=20&unreadOnly=false
Authorization: Bearer <token>

Response 200:
{
  "notifications": [...],
  "unreadCount": 5
}
```

### Mark All Read
```http
PUT /api/notifications/read-all
Authorization: Bearer <token>
```

---

## Analytics `/api/analytics`

### User Growth
```http
GET /api/analytics/users?period=12months
Authorization: Bearer <token> (admin)

Response 200:
{
  "data": [
    { "month": "Jan 2024", "clients": 45, "freelancers": 120 },
    ...
  ]
}
```

### Revenue Analytics
```http
GET /api/analytics/revenue?period=12months
Authorization: Bearer <token>

Response 200:
{
  "data": [
    { "month": "Jan 2024", "amount": 15000 },
    ...
  ],
  "totalRevenue": 150000
}
```

### Top Skills
```http
GET /api/analytics/top-skills

Response 200:
{
  "skills": [
    { "name": "React", "count": 342 },
    { "name": "Node.js", "count": 287 },
    ...
  ]
}
```

---

## Admin `/api/admin`

### Platform Stats
```http
GET /api/admin/stats
Authorization: Bearer <token> (admin role)

Response 200:
{
  "totalUsers": 5000,
  "totalFreelancers": 3500,
  "totalClients": 1500,
  "totalJobs": 1200,
  "totalRevenue": 250000,
  "activeJobs": 450,
  "pendingApprovals": 23
}
```

### Manage Users
```http
GET /api/admin/users?role=freelancer&status=active&search=john&page=1
Authorization: Bearer <token> (admin role)

PUT /api/admin/users/:id/status
{ "isActive": false }

PUT /api/admin/freelancers/:id/approve
{ "isApproved": true }
```

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": []  // validation errors array (optional)
}
```

| Status | Description |
|--------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (no/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
