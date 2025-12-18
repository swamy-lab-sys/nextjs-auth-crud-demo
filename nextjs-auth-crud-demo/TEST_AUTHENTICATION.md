# Authentication Test Guide

## Quick Test (5 Minutes)

### Prerequisites
```bash
# 1. MongoDB running
mongod

# 2. Database seeded
npm run seed

# 3. Server running
npm run dev
```

---

## ✅ Test Scenario 1: Successful Login

### Steps:
1. **Open browser:** http://localhost:3000
2. **Verify:** Redirects to `/login`
3. **Enter credentials:**
   ```
   Email: admin@example.com
   Password: password123
   ```
4. **Click:** "Sign in" button

### Expected Results:
- ✅ Toast notification: "Login successful!"
- ✅ Browser redirects to `/dashboard`
- ✅ Dashboard loads with statistics cards
- ✅ Navbar shows user name and role badge
- ✅ Cookie `token` is set (check DevTools → Application → Cookies)

### If It Fails:
- Check browser console for errors
- Check server terminal for proxy logs
- Clear cookies and try again
- Restart dev server

---

## ✅ Test Scenario 2: Protected Route Access

### Steps:
1. **While logged in**, navigate to: http://localhost:3000/employees
2. **Verify:** Employees page loads

### Expected Results:
- ✅ Page loads successfully
- ✅ Shows employee table
- ✅ Navbar still shows user info

---

## ✅ Test Scenario 3: Redirect When Authenticated

### Steps:
1. **While logged in**, navigate to: http://localhost:3000/login
2. **Verify:** Immediately redirects to `/dashboard`

### Expected Results:
- ✅ Cannot access `/login` while authenticated
- ✅ Automatically redirected to `/dashboard`
- ✅ Same for `/register`

---

## ✅ Test Scenario 4: Logout

### Steps:
1. **Click:** "Logout" button in navbar
2. **Verify:** Redirects to `/login`
3. **Try to access:** http://localhost:3000/dashboard

### Expected Results:
- ✅ Redirects to `/login`
- ✅ Cookie `token` is removed
- ✅ Cannot access protected routes
- ✅ Redirected to `/login` when trying

---

## ✅ Test Scenario 5: Unauthenticated Access

### Steps:
1. **Make sure** logged out
2. **Navigate to:** http://localhost:3000/dashboard

### Expected Results:
- ✅ Redirects to `/login`
- ✅ Cannot access dashboard without login

---

## 🔍 Debug Checklist

### Check Server Logs
Look for these messages:
```
[Proxy] Authenticated user accessing /login, redirecting to /dashboard
[Proxy] Unauthenticated user accessing /dashboard, redirecting to /login
```

### Check Browser DevTools

**Console (F12 → Console):**
- No JavaScript errors
- React hydration successful

**Network (F12 → Network):**
- POST `/api/auth/login` returns 200
- Response includes `Set-Cookie` header

**Application (F12 → Application → Cookies):**
```
Name: token
Value: <jwt-token>
Path: /
HttpOnly: ✓
SameSite: Lax
Max-Age: 604800
```

---

## 🎯 Role-Based Access Testing

### Test as Admin
```
Email: admin@example.com
Password: password123
```

**Should be able to:**
- ✅ View dashboard
- ✅ View employees
- ✅ Create employee (see "Add Employee" button)
- ✅ Edit employee
- ✅ Delete employee

### Test as HR
```
Email: hr@example.com
Password: password123
```

**Should be able to:**
- ✅ View dashboard
- ✅ View employees
- ✅ Edit employee
- ❌ NO "Add Employee" button
- ❌ NO "Delete" option

### Test as Employee
```
Email: employee@example.com
Password: password123
```

**Should be able to:**
- ✅ View dashboard
- ✅ View employees
- ❌ NO "Add Employee" button
- ❌ NO "Edit" option
- ❌ NO "Delete" option

---

## 🐛 Common Issues

### Issue: Stays on Login Page
**Solution:**
```bash
# Clear cookies
# DevTools → Application → Clear site data

# Restart server
npm run dev

# Hard reload browser (Ctrl+Shift+R)
```

### Issue: "Unauthorized" Error
**Solution:**
```bash
# Check JWT_SECRET is set
cat .env.local | grep JWT_SECRET

# If missing:
echo "JWT_SECRET=your-super-secret-jwt-key" >> .env.local

# Restart server
npm run dev
```

### Issue: MongoDB Connection Error
**Solution:**
```bash
# Check MongoDB is running
mongod

# Or check connection string
cat .env.local | grep MONGODB_URI
```

### Issue: "User not found"
**Solution:**
```bash
# Seed database again
npm run seed
```

---

## 📊 Test Results Template

Use this template to track your tests:

```
[ ] Test 1: Successful Login
    [ ] Redirects to /dashboard
    [ ] Cookie is set
    [ ] User info shows in navbar

[ ] Test 2: Protected Route Access
    [ ] Can access /employees
    [ ] Can access /dashboard

[ ] Test 3: Redirect When Authenticated
    [ ] /login redirects to /dashboard
    [ ] /register redirects to /dashboard

[ ] Test 4: Logout
    [ ] Redirects to /login
    [ ] Cookie is removed
    [ ] Cannot access protected routes

[ ] Test 5: Unauthenticated Access
    [ ] /dashboard redirects to /login
    [ ] /employees redirects to /login

[ ] Test 6: Role-Based Access
    [ ] Admin sees all buttons
    [ ] HR sees limited buttons
    [ ] Employee sees view-only

All tests passed: [ ] YES [ ] NO
```

---

## ✅ Success Indicators

Your authentication is working correctly if:

1. **Login redirects to dashboard** automatically
2. **Cookie is set** and visible in DevTools
3. **Proxy logs appear** in server terminal
4. **Protected routes** require authentication
5. **Logout** removes access immediately
6. **Role-based permissions** work correctly

---

## 🚀 Next Steps

After authentication works:

1. Test all CRUD operations
2. Test search and filters
3. Test pagination
4. Test dark mode toggle
5. Test export functionality
6. Test different screen sizes (responsive)

---

**Testing Time:** ~5-10 minutes
**Required:** MongoDB running, database seeded, dev server started
**Browser:** Any modern browser (Chrome, Firefox, Safari, Edge)
