## ⚡ Deploy in 5 Minutes (Free)

### Option 1: Deploy with GitHub + Render.com (Easiest)

**What You Need:**
- GitHub account (free at github.com)
- Render.com account (free at render.com)

**Steps:**

#### 1️⃣ Push Code to GitHub
```bash
git init
git add .
git commit -m "Hotel POS - Ready for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hotel-pos.git
git push -u origin main
```

#### 2️⃣ Go to Render.com
- Sign in with GitHub
- Click "New +" → "Web Service"
- Connect your hotel-pos repository
- Fill in:
  - **Name:** hotel-pos
  - **Build Command:** `npm install`
  - **Start Command:** `node server.js`
  - **Plan:** Free ✓

#### 3️⃣ Add Database Environment Variable
- **Key:** `DB_HOST`
- **Value:** `localhost` (or your MySQL host)
- **Key:** `DB_USER` 
- **Value:** `root`
- **Key:** `DB_PASSWORD`
- **Value:** `Swaby@2417`
- **Key:** `DB_NAME`
- **Value:** `hotel_pos`

#### 4️⃣ Wait for Deployment ⏳
- Takes 5-10 minutes
- Live at: `https://hotel-pos-xxxxx.onrender.com`

#### 5️⃣ Update Frontend
In `index.html`, find this line and update it:
```javascript
const API_URL = "https://hotel-pos-xxxxx.onrender.com/api";
```

---

### Option 2: Deploy with Railway.app (Also Free)

1. Go to https://railway.app
2. Sign in with GitHub
3. Create new project → Deploy from GitHub repo
4. Follow similar steps as Render

---

**Questions?**
- Check DEPLOYMENT_GUIDE.md for detailed instructions
- Render Docs: https://render.com/docs
- Railway Docs: https://docs.railway.app
