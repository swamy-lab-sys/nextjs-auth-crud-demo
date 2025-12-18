# Quick Start Guide

## 🚀 Get Up and Running in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env.local
```

Edit `.env.local` if needed (default MongoDB URI is pre-configured).

### 3. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas by updating MONGODB_URI in .env.local
```

### 4. Seed the Database
```bash
npm run seed
```

This will create:
- 3 demo users (Admin, HR, Employee)
- 20 sample employees

### 5. Start the Development Server
```bash
npm run dev
```

### 6. Open Your Browser
Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🔑 Demo Login Credentials

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| **Admin**    | admin@example.com      | password123 |
| **HR**       | hr@example.com         | password123 |
| **Employee** | employee@example.com   | password123 |

---

## ✨ What You Can Do

### As Admin (Full Access)
- ✅ View all employees
- ✅ Create new employees
- ✅ Edit any employee
- ✅ Delete employees
- ✅ Export data (CSV/Excel)

### As HR (Limited Edit)
- ✅ View all employees
- ✅ Edit employees (cannot delete)
- ✅ Export data (CSV/Excel)
- ❌ Cannot create or delete

### As Employee (View Only)
- ✅ View all employees
- ✅ Export data (CSV/Excel)
- ❌ Cannot create, edit, or delete

---

## 📱 Key Features to Try

1. **Search & Filter**
   - Search by name, email, or department
   - Filter by role
   - Sort by various fields

2. **Dark Mode**
   - Click the moon/sun icon in the navbar
   - Preference is saved automatically

3. **Pagination**
   - Navigate through employee pages
   - 10 employees per page

4. **Export Data**
   - Click "Export CSV" or "Export Excel"
   - Download employee data instantly

5. **CRUD Operations**
   - Create: Click "Add Employee" (Admin only)
   - Edit: Click "Edit" on any employee row
   - Delete: Click "Delete" (Admin only)

---

## 🛠️ Common Issues

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Make sure MongoDB is running
```bash
mongod
```

### Port Already in Use
```
Error: Port 3000 is already in use
```
**Solution:** Use a different port
```bash
PORT=3001 npm run dev
```

### JWT Secret Warning
**Solution:** Set JWT_SECRET in .env.local
```env
JWT_SECRET=your-secret-key-here
```

---

## 📚 Next Steps

- Explore the dashboard with statistics
- Try different user roles
- Test the search and filter functionality
- Export data to CSV/Excel
- Toggle between light and dark mode
- Review the code structure in `/app`, `/components`, `/models`

---

## 🎯 Project Structure Overview

```
nextjs-auth-crud-demo/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── employees/         # Employee pages
│   ├── login/             # Login page
│   └── register/          # Register page
├── components/            # React components
│   ├── layout/           # Layout components
│   ├── ui/               # Reusable UI components
│   └── employees/        # Employee-specific components
├── lib/                  # Database connection
├── models/               # Mongoose schemas
├── types/                # TypeScript types
├── utils/                # Utility functions
└── middleware.ts         # Route protection
```

---

## 💡 Tips

- Use the **Admin** account to test all features
- Try the **search bar** to find employees quickly
- Use **filters** to narrow down results
- Export data to see the full employee list
- The app is **fully responsive** - try it on mobile!

---

Enjoy exploring the application! 🎉
