# SkillSphere Database Schema

## ER Diagram (Text Representation)

```
User ──────────────────────────────────────────────
 │                                                  │
 ├──► FreelancerProfile (1:1)                       │
 ├──► ClientProfile (1:1)                           │
 │                                                  │
 ├──► Job [as client] (1:N)                         │
 ├──► Application [as freelancer] (1:N)             │
 ├──► Review [as reviewer/reviewee] (N:N)           │
 ├──► Message [as sender] (1:N)                     │
 ├──► Conversation [as participant] (N:N)           │
 ├──► Notification (1:N)                            │
 └──► Payment [as client/freelancer] (1:N)          │
                                                    │
Job ──────────────────────────────────────────────  │
 │                                                  │
 ├──► Application (1:N)                             │
 ├──► Milestone (1:N)                               │
 ├──► Review (1:N)                                  │
 └──► Category (N:1)                                │
                                                    │
Milestone ──────────────────────────────────────── │
 └──► Payment (1:1)                                 │
                                                    │
Conversation ──────────────────────────────────────│
 └──► Message (1:N)                                 │
```

---

## Collection Schemas

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String (required, min:2, max:50),
  email: String (required, unique, lowercase),
  password: String (hashed, min:8),
  role: String (enum: ['client', 'freelancer', 'admin'], default: 'client'),
  avatar: String (URL, default: null),
  googleId: String (sparse unique),
  isEmailVerified: Boolean (default: false),
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshTokens: [String],
  twoFactorSecret: String,
  isTwoFactorEnabled: Boolean (default: false),
  lastLogin: Date,
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}

Indexes: email (unique), googleId (sparse)
```

### FreelancerProfiles Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User, unique),
  title: String,
  bio: String (max: 2000),
  skills: [{
    name: String,
    level: String (enum: ['beginner', 'intermediate', 'expert'])
  }],
  hourlyRate: Number (min: 1),
  availability: String (enum: ['available', 'busy', 'unavailable']),
  location: {
    city: String,
    country: String,
    lat: Number,
    lng: Number
  },
  experience: [{
    company: String,
    role: String,
    from: Date,
    to: Date,
    description: String,
    current: Boolean
  }],
  education: [{
    school: String,
    degree: String,
    field: String,
    from: Date,
    to: Date
  }],
  certifications: [{
    name: String,
    issuer: String,
    date: Date,
    url: String
  }],
  portfolio: [{
    title: String,
    description: String,
    url: String,
    image: String,
    type: String (enum: ['web', 'mobile', 'design', 'other'])
  }],
  resume: String (URL),
  github: String (URL),
  linkedin: String (URL),
  website: String (URL),
  completedProjects: Number (default: 0),
  totalEarnings: Number (default: 0),
  onTimeDelivery: Number (percentage, default: 100),
  responseTime: Number (hours, default: 24),
  reputationScore: Number (default: 0, max: 100),
  badge: String (enum: ['none', 'bronze', 'silver', 'gold', 'diamond']),
  isApproved: Boolean (default: false),
  languages: [String],
  categories: [String],
  createdAt: Date,
  updatedAt: Date
}

Virtual: averageRating (computed from Reviews)
Indexes: user (unique), skills.name, location.city
```

### ClientProfiles Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User, unique),
  companyName: String,
  companySize: String (enum: ['1-10', '11-50', '51-200', '201-500', '500+']),
  industry: String,
  bio: String,
  location: {
    city: String,
    country: String
  },
  website: String,
  totalJobsPosted: Number (default: 0),
  totalSpent: Number (default: 0),
  isVerified: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Jobs Collection

```javascript
{
  _id: ObjectId,
  client: ObjectId (ref: User, required),
  title: String (required, min:10, max:100),
  description: String (required, min:50, max:5000),
  category: ObjectId (ref: Category),
  skills: [String],
  budget: {
    min: Number,
    max: Number,
    type: String (enum: ['fixed', 'hourly'])
  },
  location: {
    city: String,
    country: String,
    lat: Number,
    lng: Number,
    isRemote: Boolean (default: false)
  },
  deadline: Date,
  status: String (enum: ['open','in-progress','completed','cancelled'], default: 'open'),
  hiredFreelancer: ObjectId (ref: User),
  experienceLevel: String (enum: ['entry', 'intermediate', 'expert']),
  attachments: [String],
  views: Number (default: 0),
  savedBy: [ObjectId (ref: User)],
  applicantCount: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}

Indexes: status, category, skills, client, text(title, description)
```

### Applications Collection

```javascript
{
  _id: ObjectId,
  job: ObjectId (ref: Job, required),
  freelancer: ObjectId (ref: User, required),
  coverLetter: String (required, min:100, max:2000),
  proposedRate: Number,
  estimatedDuration: String,
  status: String (enum: ['pending','accepted','rejected','withdrawn'], default: 'pending'),
  aiMatchScore: Number (0-100),
  attachments: [String],
  createdAt: Date,
  updatedAt: Date
}

Indexes: { job, freelancer } (unique compound), status, aiMatchScore
```

### Milestones Collection

```javascript
{
  _id: ObjectId,
  job: ObjectId (ref: Job, required),
  client: ObjectId (ref: User, required),
  freelancer: ObjectId (ref: User, required),
  title: String (required),
  description: String,
  amount: Number (required, min: 1),
  deadline: Date (required),
  status: String (enum: ['pending','in-progress','submitted','approved','rejected','paid'], default: 'pending'),
  submission: {
    description: String,
    attachments: [String],
    submittedAt: Date
  },
  approvedAt: Date,
  paidAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Conversations Collection

```javascript
{
  _id: ObjectId,
  participants: [ObjectId (ref: User)] (min: 2, max: 2),
  job: ObjectId (ref: Job),
  lastMessage: ObjectId (ref: Message),
  unreadCount: Map<String, Number>,
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}

Indexes: { participants } (unique sorted compound)
```

### Messages Collection

```javascript
{
  _id: ObjectId,
  conversation: ObjectId (ref: Conversation, required),
  sender: ObjectId (ref: User, required),
  content: String,
  type: String (enum: ['text','image','file','emoji'], default: 'text'),
  attachments: [{
    url: String,
    name: String,
    type: String,
    size: Number
  }],
  readBy: [{
    user: ObjectId (ref: User),
    readAt: Date
  }],
  isEdited: Boolean (default: false),
  editedAt: Date,
  createdAt: Date,
  updatedAt: Date
}

Indexes: conversation, createdAt (for sorting)
```

### Reviews Collection

```javascript
{
  _id: ObjectId,
  reviewer: ObjectId (ref: User, required),
  reviewee: ObjectId (ref: User, required),
  job: ObjectId (ref: Job, required),
  rating: Number (min: 1, max: 5, required),
  comment: String (min: 20, max: 1000),
  pros: [String],
  cons: [String],
  type: String (enum: ['client-to-freelancer', 'freelancer-to-client']),
  isPublic: Boolean (default: true),
  response: String,
  createdAt: Date,
  updatedAt: Date
}

Indexes: { reviewer, reviewee, job } (unique compound), reviewee + rating
```

### Notifications Collection

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User, required),
  type: String (enum: [
    'new_job', 'application_received', 'job_accepted',
    'milestone_approved', 'payment_released', 'message_received',
    'review_received', 'job_completed', 'application_rejected'
  ]),
  title: String,
  message: String,
  data: Mixed,
  isRead: Boolean (default: false),
  link: String,
  createdAt: Date
}

Indexes: user + isRead + createdAt
```

### Payments Collection

```javascript
{
  _id: ObjectId,
  milestone: ObjectId (ref: Milestone, required),
  client: ObjectId (ref: User, required),
  freelancer: ObjectId (ref: User, required),
  amount: Number (required),
  status: String (enum: ['pending','processing','completed','failed','refunded'], default: 'pending'),
  transactionId: String (unique),
  method: String (enum: ['simulated'], default: 'simulated'),
  metadata: Mixed,
  createdAt: Date,
  updatedAt: Date
}
```

### Skills Collection

```javascript
{
  _id: ObjectId,
  name: String (required, unique),
  slug: String (unique),
  category: String,
  icon: String,
  isActive: Boolean (default: true),
  createdAt: Date
}
```

### Categories Collection

```javascript
{
  _id: ObjectId,
  name: String (required, unique),
  slug: String (unique),
  description: String,
  icon: String,
  color: String,
  jobCount: Number (default: 0),
  isActive: Boolean (default: true),
  createdAt: Date
}
```

---

## Data Relationships Summary

| Relationship | Type | Description |
|---|---|---|
| User → FreelancerProfile | 1:1 | Each freelancer has one profile |
| User → ClientProfile | 1:1 | Each client has one profile |
| Client → Jobs | 1:N | One client can post many jobs |
| Job → Applications | 1:N | One job has many applications |
| Job → Milestones | 1:N | One job can have multiple milestones |
| Milestone → Payment | 1:1 | One payment per milestone |
| User ↔ Conversation | N:M | Two users share one conversation |
| Conversation → Messages | 1:N | One conversation has many messages |
| User → Reviews | N:M | Users review each other |
| Job → Category | N:1 | Jobs belong to one category |

---

## Seed Data

Run `npm run seed` to populate:
- 8 default Categories
- 50+ Skills
- 1 Admin user
- 5 sample Freelancers
- 3 sample Clients
- 10 sample Jobs
