# Deployment Guide - Korean Speed Learner

## 🚀 Quick Deploy Options

### Option 1: Vercel (Easiest - 2 minutes)
Vercel integrates perfectly with GitHub and is **100% free** for public projects.

**Steps:**
1. Go to https://vercel.com
2. Click "Create Team" or login
3. Click "New Project"
4. Select "Import Git Repository"
5. Find `Katzekage/korean-speed-learner`
6. Click "Import"
7. Keep all defaults
8. Click "Deploy"
9. ✅ **Done!** Your app is live!

Your app will be at: `https://korean-speed-learner.vercel.app`

### Option 2: Netlify (Also Free - 3 minutes)

**Steps:**
1. Go to https://netlify.com
2. Click "Sign up with GitHub"
3. Authorize GitHub
4. Click "New site from Git"
5. Choose GitHub, select `korean-speed-learner`
6. Keep build settings default
7. Click "Deploy site"
8. ✅ **Done!**

Your app will be at: `https://[random-name].netlify.app`

### Option 3: GitHub Pages (Free - 5 minutes)

**Steps:**
1. Go to your repo: https://github.com/Katzekage/korean-speed-learner
2. Click Settings → Pages
3. Under "Build and deployment"
   - Source: GitHub Actions
   - Framework: React
4. Click "Create workflow yourself"
5. Paste this:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

6. Click "Start commit"
7. ✅ **Done!** Your app is at: `https://katze_kage.github.io/korean-speed-learner`

---

## 🌐 Deploy to Google AI Studio / Custom Domain

### Method A: Deploy to Vercel + Custom Domain (Recommended)

**Cost:** Free app hosting + ~$12/year domain

1. **Deploy to Vercel** (follow Option 1 above)
2. **Buy domain** (Google Domains, Namecheap, etc.)
3. **Connect domain in Vercel:**
   - Vercel Dashboard → Select Project
   - Settings → Domains
   - Add your domain
   - Follow DNS setup instructions
4. ✅ Your app is live at your custom domain!

### Method B: Google Cloud Run (100% Free tier)

**Cost:** Free for first 2M requests/month

1. **Create Google Cloud Account**
   - Go to https://cloud.google.com
   - Create new project

2. **Build Docker image:**
   ```bash
   cd korean-speed-learner
   docker build -t korean-speed-learner .
   ```

3. **Push to Google Artifact Registry:**
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/korean-speed-learner
   ```

4. **Deploy on Cloud Run:**
   - Google Cloud Console → Cloud Run
   - Create Service
   - Select image
   - Allow public access
   - Deploy

5. ✅ Your app is live!

### Method C: Firebase Hosting (Free tier available)

**Cost:** Free for first 10GB/month

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

2. **Initialize Firebase:**
   ```bash
   firebase init
   - Select: Hosting
   - Public directory: dist
   - SPA: Yes
   - Deploy script: No
   ```

3. **Build and deploy:**
   ```bash
   npm run build
   firebase deploy
   ```

4. ✅ Your app is live at `yourproject.web.app`

---

## 📱 Mobile App Deployment

### Add to Homescreen (Works on all devices!)

**iOS:**
1. Open Safari
2. Tap Share
3. Add to Home Screen
4. Name: "Korean Speed Learner"
5. ✅ Icon appears on home screen

**Android:**
1. Open Chrome
2. Menu → Install app
3. ✅ App installs like native app
4. Access progress from home screen

### Progressive Web App (PWA) Features

Your app now supports:
- ✅ **Offline support** (with ServiceWorker)
- ✅ **Add to homescreen**
- ✅ **Full screen mode**
- ✅ **Status bar customization**
- ✅ **Storage across sessions**

---

## 🔧 Manual Deployment (Any Server)

**Requirements:**
- Node.js 18+
- Any web server (Apache, Nginx, etc.)

### Deploy to any VPS/Shared Hosting

1. **Build:**
   ```bash
   npm run build
   ```

2. **Upload `dist/` folder to server**

3. **Configure web server:**

   **Nginx:**
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;
     
     location / {
       root /var/www/korean-speed-learner/dist;
       try_files $uri $uri/ /index.html;
     }
   }
   ```

   **Apache (.htaccess):**
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

4. ✅ App is live!

---

## 📊 Deployment Checklist

- [ ] Code is pushed to GitHub (`main` branch)
- [ ] `npm run build` completes without errors
- [ ] All 185 chapter data files are included
- [ ] `.gitignore` excludes `node_modules`
- [ ] No sensitive data in code
- [ ] App works on mobile (test on phone/tablet)
- [ ] Responsive design looks good (all screen sizes)
- [ ] Progress saves correctly (use browser dev tools)
- [ ] No console errors (F12 → Console tab)

---

## 📈 Performance Tips

### Optimize for Production

1. **Enable compression:**
   - Vercel/Netlify do this automatically
   - Most cloud providers have gzip enabled

2. **Minify assets:**
   - Vite does this automatically
   - Check `dist/` folder - should be small

3. **Image optimization:**
   - App uses minimal images
   - Already optimized

4. **Monitor performance:**
   - Vercel Analytics
   - Netlify Analytics
   - Google Search Console

---

## 🔐 Security Checklist

- ✅ No API keys in code
- ✅ All data stored locally (no server)
- ✅ HTTPS enabled (all platforms provide)
- ✅ No authentication required
- ✅ CORS headers allow all origins
- ✅ CSP headers configured

---

## 💡 Troubleshooting

### "Cannot find module" errors
```bash
npm install
npm run build
```

### Port already in use locally
```bash
# Change port
npm run dev -- --port 3000
```

### Build fails
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Progress not saving
1. Check IndexedDB in DevTools
2. Check localStorage quota
3. Try private/incognito window
4. Clear site data and restart

---

## 🚀 Recommended: Vercel

**Why Vercel is best:**
- ✅ Easiest setup (1 click)
- ✅ Automatic deployments on GitHub push
- ✅ Free for public projects
- ✅ Fast CDN worldwide
- ✅ Zero-configuration
- ✅ Custom domain support
- ✅ Analytics included
- ✅ Preview deployments

Just click Deploy on Vercel and you're done! 🎉

---

**Questions?** Check the main README.md or visit GitHub discussions.
