# Free Deployment Guide - Hotel POS

## Free Deployment to Render.com

### Step 1: Create MongoDB Atlas Account (Free Database)
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a new cluster (Free tier)
4. Go to "Database Access" → Create username/password
5. Go to "Network Access" → Add IP 0.0.0.0/0 (allow all)
6. Go to "Databases" → Connect → Copy your connection string
7. Replace `<username>` and `<password>` with your credentials
8. This is your `MONGODB_URI`

**Connection String Format:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hotel_pos?retryWrites=true&w=majority
```

### Step 2: Push to GitHub
1. Create a new repository on GitHub (free account)
2. Initialize git in your project folder:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hotel-pos.git
git push -u origin main
```

### Step 3: Deploy on Render.com
1. Go to https://render.com
2. Sign up with GitHub account
3. Click "New +" → "Web Service"
4. Select your GitHub repository
5. Configure:
   - **Name:** hotel-pos
   - **Region:** Choose closest to you
   - **Branch:** main
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
6. Add Environment Variable:
   - **Key:** `MONGODB_URI`
   - **Value:** Your MongoDB connection string from Step 1
7. Click "Create Web Service"
8. Wait for deployment (5-10 minutes)
9. Your app will be live at: `https://hotel-pos-xxxxx.onrender.com`

### Step 4: Update Frontend API URL
In your `index.html`, find the `API_URL` line and update it:

```javascript
const API_URL = "https://hotel-pos-xxxxx.onrender.com/api";
```

Replace `xxxxx` with your actual Render app name.

### Free Tier Limits:
- ✅ Render.com: Unlimited requests (will warm down after 15 min inactivity)
- ✅ MongoDB Atlas: 512MB storage (enough for most use)

### Keep Your App Alive:
To prevent Render from putting your app to sleep:
- Add a monitor that pings your app every 10 minutes
- Or upgrade to paid plan (optional)

---

**Need Help?**
- Render Docs: https://render.com/docs
- MongoDB Docs: https://docs.mongodb.com/atlas
