# 🚀 Deployment Guide for Re-Insure

## Overview
This guide covers deploying both the backend and frontend to production.

**Backend Options:** Heroku, Railway, Render, or DigitalOcean  
**Frontend Options:** Vercel, Netlify, or GitHub Pages

---

## OPTION 1: Deploy Backend to Railway (Easiest ⭐)

### Step 1: Create Railway Account
1. Go to https://railway.app
2. Sign up with GitHub
3. Authorize Railway to access your GitHub account

### Step 2: Create New Project
1. Click "Create New Project"
2. Select "Deploy from GitHub Repo"
3. Find and select `jetbackrewards-spec/Re-Insure`
4. Select branch: `production-app`
5. Click "Deploy"

### Step 3: Configure Environment
1. Go to Project Settings → Variables
2. Add these environment variables:
   ```
   PORT=5000
   NODE_ENV=production
   JWT_SECRET=use_a_strong_random_string_here
   ```
   (Generate a secure secret: https://generate-random.org/)

3. Click "Save"
4. Railway will auto-deploy when you push changes

### Step 4: Get Your Backend URL
1. Click your deployment
2. Click "Public URL" (usually `https://your-project-name.railway.app`)
3. Save this URL - you'll need it for frontend

---

## OPTION 2: Deploy Backend to Render

### Step 1: Create Render Account
1. Go to https://render.com
2. Sign up with GitHub
3. Connect your GitHub account

### Step 2: Create New Web Service
1. Click "+ New" → "Web Service"
2. Connect your GitHub repo
3. Select `jetbackrewards-spec/Re-Insure`
4. Configure:
   - **Name:** `re-insure-api`
   - **Region:** Choose closest to you
   - **Branch:** `production-app`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free tier works fine

### Step 3: Add Environment Variables
1. Scroll to "Environment"
2. Add:
   ```
   PORT=5000
   NODE_ENV=production
   JWT_SECRET=your_secure_secret_key
   ```
3. Click "Create Web Service"

### Step 4: Get Your Backend URL
- Render will assign a URL like `https://re-insure-api.onrender.com`
- Save this for frontend configuration

---

## OPTION 3: Deploy Backend to Heroku

### Step 1: Install Heroku CLI
```bash
# On Mac
brew tap heroku/brew && brew install heroku

# On Windows/Linux
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

### Step 2: Login to Heroku
```bash
heroku login
```

### Step 3: Create Heroku App
```bash
cd Re-Insure
heroku create re-insure-api
```

### Step 4: Set Environment Variables
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secure_secret_key
```

### Step 5: Deploy
```bash
# Deploy from production-app branch
git push heroku production-app:main
```

### Step 6: Get Your Backend URL
```bash
heroku open
```
Your URL will be `https://re-insure-api.herokuapp.com`

---

# 🎨 Deploy Frontend to Vercel (Recommended)

### Step 1: Create Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel

### Step 2: Import Project
1. Click "Add New" → "Project"
2. Click "Import Git Repository"
3. Find `jetbackrewards-spec/Re-Insure`
4. Click "Import"

### Step 3: Configure Build
1. Select these settings:
   - **Framework Preset:** Create React App
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

2. Under "Environment Variables", add:
   ```
   REACT_APP_API_URL=https://your-backend-url.com
   ```
   (Use the backend URL from Railway/Render/Heroku above)

3. Click "Deploy"

### Step 4: Get Your Frontend URL
- Vercel will automatically assign a URL like `https://re-insure.vercel.app`
- Your app is now live! 🎉

---

# 🎨 Deploy Frontend to Netlify (Alternative)

### Step 1: Create Netlify Account
1. Go to https://netlify.com
2. Sign up with GitHub
3. Connect GitHub

### Step 2: Add New Site
1. Click "Add new site" → "Import an existing project"
2. Select `jetbackrewards-spec/Re-Insure`
3. Configure:
   - **Branch:** `production-app`
   - **Build Command:** `cd client && npm run build`
   - **Publish Directory:** `client/build`

### Step 3: Add Environment Variables
1. Go to Site Settings → Build & Deploy → Environment
2. Add:
   ```
   REACT_APP_API_URL=https://your-backend-url.com
   ```

3. Trigger a redeploy

---

# 🗄️ Database

SQLite database is included in your repo. When you deploy:
- **Railway/Render/Heroku:** Database is created automatically in `/data.db`
- Data persists between deployments

⚠️ **Important:** Make sure to add your admin account before going live!

```bash
# SSH into your deployed backend
# Then run:
sqlite3 data.db
INSERT INTO admins (email, password) VALUES ('your@email.com', 'securepassword');
```

---

# ✅ Testing Your Deployment

### Test Backend
```bash
curl https://your-backend-url.com/api/health
# Should return: {"status":"Server is running!"}
```

### Test Frontend
1. Visit your frontend URL
2. Fill out refund form
3. Submit
4. Click "Admin" button
5. Login with admin credentials
6. See refund in dashboard

---

# 🔒 Security Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Change admin password in production
- [ ] Enable HTTPS (automatic on Vercel/Railway/Render)
- [ ] Set NODE_ENV=production
- [ ] Regularly update dependencies
- [ ] Never commit .env file to GitHub

---

# 📞 Troubleshooting

### Backend won't start
```bash
# Check logs
railway logs  # or heroku logs --tail  or render logs
# Make sure all environment variables are set
```

### Frontend can't connect to backend
1. Check that `REACT_APP_API_URL` is set correctly
2. Backend URL must be the full URL (with https://)
3. Make sure CORS is enabled in backend (it is by default)

### Database issues
1. Check that `/data.db` exists
2. Verify admin user was created
3. Check logs for SQL errors

---

# 🎯 Next Steps

1. Deploy backend first (Railway/Render/Heroku)
2. Deploy frontend (Vercel/Netlify)
3. Test everything works
4. Share your live URL!
5. Monitor logs for errors
6. Plan for scaling if needed

**Need help with any step? Let me know!** 👍
