# SkillSphere Deployment Guide

## Overview

| Service | Platform | Free Tier |
|---------|----------|-----------|
| Frontend | Vercel | ✅ Yes |
| Backend | Render | ✅ Yes |
| Database | MongoDB Atlas | ✅ Yes (512MB) |
| Files | Cloudinary | ✅ Yes (25GB) |

---

## Step 1: MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account → Create a free **M0** cluster
3. **Database Access**: Create a user with password
4. **Network Access**: Add `0.0.0.0/0` (allow all IPs for Render)
5. Click **Connect** → **Drivers** → Copy the connection string
6. Replace `<password>` with your actual password
7. Add `/skillsphere` before the `?` in the URI

Your URI will look like:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/skillsphere?retryWrites=true&w=majority
```

---

## Step 2: Cloudinary Setup

1. Go to [cloudinary.com](https://cloudinary.com) → Create free account
2. Go to **Dashboard**
3. Copy: Cloud Name, API Key, API Secret

---

## Step 3: Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project: **SkillSphere**
3. Go to **APIs & Services** → **OAuth consent screen**
   - External user type
   - App name: SkillSphere
   - Add your email as test user
4. Go to **Credentials** → **Create Credentials** → **OAuth Client ID**
   - Application type: Web application
   - Name: SkillSphere Web
   - Authorized JavaScript origins:
     - `http://localhost:5173` (dev)
     - `https://your-frontend.vercel.app` (prod)
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (dev)
     - `https://your-backend.onrender.com/api/auth/google/callback` (prod)
5. Copy **Client ID** and **Client Secret**

---

## Step 4: Gmail App Password (Nodemailer)

1. Go to your Google Account → **Security**
2. Enable **2-Step Verification**
3. Go to **App passwords** → Select **Mail** → **Other**
4. Name it "SkillSphere" → Generate
5. Copy the 16-character password (this is your `EMAIL_PASS`)

---

## Step 5: Deploy Backend to Render

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/skillsphere.git
git push -u origin main
```

2. Go to [render.com](https://render.com) → Create free account
3. **New** → **Web Service** → Connect GitHub repo
4. Configure:
   - **Name**: skillsphere-backend
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: Free

5. **Environment Variables** — Add all from `backend/.env`:
```
NODE_ENV=production
PORT=5000
MONGODB_URI=<your atlas uri>
JWT_SECRET=<strong random string>
JWT_EXPIRE=15m
REFRESH_TOKEN_SECRET=<another strong random string>
REFRESH_TOKEN_EXPIRE=7d
CLIENT_URL=https://your-frontend.vercel.app
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=<gmail app password>
GOOGLE_CLIENT_ID=<your client id>
GOOGLE_CLIENT_SECRET=<your client secret>
GOOGLE_CALLBACK_URL=https://your-backend.onrender.com/api/auth/google/callback
CLOUDINARY_CLOUD_NAME=<your cloud name>
CLOUDINARY_API_KEY=<your api key>
CLOUDINARY_API_SECRET=<your api secret>
```

6. Click **Create Web Service**
7. Wait for deploy (2-5 minutes)
8. Copy your Render URL (e.g., `https://skillsphere-backend.onrender.com`)

> ⚠️ **Note**: Render free tier spins down after 15 minutes of inactivity. First request may take 30-60 seconds.

---

## Step 6: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → Create free account
2. **New Project** → Import your GitHub repo
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

4. **Environment Variables** — Add:
```
VITE_API_URL=https://your-backend.onrender.com
VITE_SOCKET_URL=https://your-backend.onrender.com
VITE_GOOGLE_CLIENT_ID=<your google client id>
```

5. Click **Deploy**
6. Copy your Vercel URL (e.g., `https://skillsphere.vercel.app`)

---

## Step 7: Update URLs

After both are deployed:

1. **In Render**: Update `CLIENT_URL` to your Vercel URL
2. **In Google Console**: Add Vercel URL to authorized origins + Render URL to redirect URIs
3. **In Vercel**: `VITE_API_URL` and `VITE_SOCKET_URL` = your Render URL

---

## Step 8: Verify Deployment

Test these endpoints in your browser or Postman:

```
GET https://your-backend.onrender.com/api/auth (should return 404 or method not allowed)
POST https://your-backend.onrender.com/api/auth/register
GET https://your-backend.onrender.com/api/jobs
```

Then open your Vercel URL and test the full flow:
1. Register as Client
2. Register as Freelancer
3. Post a job (as client)
4. Apply to job (as freelancer)
5. Chat

---

## Custom Domain (Optional)

- **Vercel**: Go to Settings → Domains → Add your domain
- **Render**: Go to Settings → Custom Domain → Add domain + update DNS

---

## Monitoring

- **Render**: Built-in logs under your service's Logs tab
- **MongoDB Atlas**: Performance Advisor + Cluster Metrics
- **Vercel**: Analytics tab (real-time + Web Vitals)

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors | Ensure `CLIENT_URL` in Render matches exact Vercel URL |
| Socket.io not connecting | Check `VITE_SOCKET_URL` and Render allows WebSockets |
| Google OAuth fails | Verify callback URLs in Google Console |
| Email not sending | Check Gmail App Password is correct, 2FA enabled |
| MongoDB connection fails | Check IP whitelist is `0.0.0.0/0` |
| Images not uploading | Verify Cloudinary credentials |
