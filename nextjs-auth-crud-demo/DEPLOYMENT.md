# Deployment Guide

## 🚀 Deploying Next.js Auth & CRUD Demo

This guide covers deployment to various platforms.

---

## Prerequisites

Before deploying, ensure:
- ✅ All code is committed to Git
- ✅ Environment variables are documented
- ✅ MongoDB connection string is ready
- ✅ JWT secret is generated
- ✅ Application builds successfully (`npm run build`)

---

## Option 1: Vercel (Recommended)

### Why Vercel?
- Built by the creators of Next.js
- Zero-config deployment
- Automatic SSL certificates
- Edge network for global performance
- Free tier available

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Select the project

3. **Configure Environment Variables**
   Add these in Vercel dashboard:
   ```
   MONGODB_URI=<your-mongodb-uri>
   JWT_SECRET=<your-secret-key>
   NEXT_PUBLIC_APP_URL=<your-vercel-url>
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live!

5. **Seed Database** (One-time)
   ```bash
   # Run locally or via Vercel CLI
   npm run seed
   ```

### MongoDB Atlas Setup (for Vercel)

1. Create account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a cluster (free tier available)
3. Create a database user
4. Whitelist Vercel's IP (or allow from anywhere: 0.0.0.0/0)
5. Get connection string
6. Add to Vercel environment variables

---

## Option 2: Railway

### Why Railway?
- Easy MongoDB hosting
- Built-in database provisioning
- Simple deployment process
- Fair pricing

### Steps

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up/Login with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add MongoDB**
   - Click "New" → "Database" → "Add MongoDB"
   - Railway automatically provisions MongoDB
   - Copy the connection string

4. **Set Environment Variables**
   - Go to your project
   - Click "Variables"
   - Add:
     ```
     MONGODB_URI=<railway-mongodb-uri>
     JWT_SECRET=<your-secret-key>
     NEXT_PUBLIC_APP_URL=<your-railway-url>
     ```

5. **Deploy**
   - Push to GitHub
   - Railway automatically deploys
   - Check deployment logs

6. **Seed Database**
   ```bash
   # Use Railway CLI or run locally
   npm run seed
   ```

---

## Option 3: DigitalOcean App Platform

### Why DigitalOcean?
- Full control over infrastructure
- Scalable droplets
- Managed databases available
- Good documentation

### Steps

1. **Create DigitalOcean Account**
   - Go to [digitalocean.com](https://digitalocean.com)
   - Sign up for an account

2. **Create App**
   - Go to "Apps" → "Create App"
   - Connect your GitHub repository
   - Select the repository and branch

3. **Configure Build Settings**
   - Build Command: `npm run build`
   - Run Command: `npm start`
   - Node Version: 18.x or higher

4. **Add MongoDB**
   - Create a Managed MongoDB cluster
   - Or use MongoDB Atlas
   - Get connection string

5. **Set Environment Variables**
   ```
   MONGODB_URI=<your-mongodb-uri>
   JWT_SECRET=<your-secret-key>
   NEXT_PUBLIC_APP_URL=<your-app-url>
   NODE_ENV=production
   ```

6. **Deploy**
   - Click "Deploy"
   - Wait for build
   - Access your app

---

## Option 4: Self-Hosted (VPS)

### Requirements
- Ubuntu 20.04+ server
- Node.js 18+
- PM2 (process manager)
- Nginx (reverse proxy)
- MongoDB (local or remote)

### Steps

1. **Setup Server**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs

   # Install PM2
   sudo npm install -g pm2

   # Install MongoDB (optional)
   # Follow: https://docs.mongodb.com/manual/installation/
   ```

2. **Clone Repository**
   ```bash
   git clone <your-repo-url>
   cd nextjs-auth-crud-demo
   npm install
   ```

3. **Set Environment Variables**
   ```bash
   # Create .env.local
   cat > .env.local << EOF
   MONGODB_URI=mongodb://localhost:27017/nextjs-auth-crud-demo
   JWT_SECRET=<your-secret-key>
   NEXT_PUBLIC_APP_URL=http://your-domain.com
   NODE_ENV=production
   EOF
   ```

4. **Build Application**
   ```bash
   npm run build
   ```

5. **Start with PM2**
   ```bash
   pm2 start npm --name "nextjs-app" -- start
   pm2 save
   pm2 startup
   ```

6. **Setup Nginx**
   ```nginx
   # /etc/nginx/sites-available/nextjs-app
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   ```bash
   sudo ln -s /etc/nginx/sites-available/nextjs-app /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

7. **Setup SSL (Optional)**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

8. **Seed Database**
   ```bash
   npm run seed
   ```

---

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/dbname` or `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for JWT signing | `your-super-secret-key-here` |
| `NEXT_PUBLIC_APP_URL` | Your application URL | `https://your-app.vercel.app` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |

---

## Post-Deployment Checklist

### ✅ Security
- [ ] HTTPS is enabled
- [ ] JWT_SECRET is strong and unique
- [ ] MongoDB has authentication enabled
- [ ] Environment variables are set correctly
- [ ] CORS is configured properly

### ✅ Database
- [ ] MongoDB is accessible
- [ ] Connection string is correct
- [ ] Database is seeded with initial data
- [ ] Indexes are created (automatic with Mongoose)

### ✅ Functionality
- [ ] Can access the login page
- [ ] Can register a new user
- [ ] Can login with credentials
- [ ] Dashboard loads correctly
- [ ] Can view employees
- [ ] CRUD operations work
- [ ] Export functions work
- [ ] Dark mode toggles correctly

### ✅ Performance
- [ ] Pages load quickly
- [ ] Images are optimized
- [ ] No console errors
- [ ] API responses are fast

---

## Monitoring & Maintenance

### Logs
**Vercel:**
- View in Vercel dashboard
- Real-time logs available

**Railway:**
- Click on deployment
- View build and runtime logs

**Self-Hosted:**
```bash
# PM2 logs
pm2 logs nextjs-app

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Database Backups

**MongoDB Atlas:**
- Automatic backups enabled by default
- Configure in Atlas dashboard

**Self-Hosted:**
```bash
# Backup
mongodump --uri="mongodb://localhost:27017/nextjs-auth-crud-demo" --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb://localhost:27017/nextjs-auth-crud-demo" /backup/20231105
```

### Updates
```bash
# Pull latest code
git pull origin main

# Install dependencies
npm install

# Rebuild
npm run build

# Restart (PM2)
pm2 restart nextjs-app

# Or (Vercel/Railway)
# Automatic on git push
```

---

## Troubleshooting

### Build Fails
- Check Node.js version (18+)
- Verify all dependencies are installed
- Check for TypeScript errors
- Review build logs

### Database Connection Error
- Verify MONGODB_URI is correct
- Check network access/firewall
- Ensure database is running
- Verify credentials

### JWT Errors
- Ensure JWT_SECRET is set
- Check cookie settings
- Verify HTTPS in production

### 404 Errors
- Check Next.js routing
- Verify build completed successfully
- Review middleware configuration

---

## Scaling

### Horizontal Scaling
- Use load balancer (Nginx, Vercel, Railway)
- Deploy multiple instances
- Session management via JWT (stateless)

### Database Scaling
- Use MongoDB replica sets
- Enable sharding for large datasets
- Add indexes for frequently queried fields

### Caching
- Add Redis for session storage
- Implement CDN for static assets
- Use Next.js Image Optimization

---

## Security Best Practices

1. **Never commit secrets**
   - Use .env.local
   - Add to .gitignore
   - Use platform environment variables

2. **Keep dependencies updated**
   ```bash
   npm audit
   npm update
   ```

3. **Use HTTPS in production**
   - Automatic with Vercel
   - Use Let's Encrypt for self-hosted

4. **Enable rate limiting**
   - Implement in API routes
   - Use middleware for protection

5. **Regular security audits**
   - Review dependencies
   - Check for vulnerabilities
   - Update Next.js regularly

---

## Cost Estimation

### Vercel (Recommended for starters)
- **Free Tier:** Suitable for demos
- **Pro:** $20/month (for production)

### Railway
- **Free Tier:** $5 credit/month
- **Paid:** Pay as you go

### DigitalOcean
- **Basic Droplet:** $6/month
- **Managed MongoDB:** $15/month

### Self-Hosted
- **VPS:** $5-10/month
- **MongoDB Atlas Free Tier:** $0
- **Domain:** $10-15/year
- **Total:** ~$10-20/month

---

Your Next.js Auth & CRUD Demo is now ready for production deployment! 🚀
