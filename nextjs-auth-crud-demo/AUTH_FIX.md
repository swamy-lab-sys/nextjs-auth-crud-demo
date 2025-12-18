# Authentication Redirect Fix for Next.js 16

## Problem Summary

The application was authenticating users successfully (POST /api/auth/login returned 200 OK), but users remained on the /login page instead of being redirected to /dashboard after login.

## Root Causes Identified

1. **Deprecated middleware.ts** - Next.js 16 requires `proxy.ts` instead of `middleware.ts`
2. **Function naming** - The exported function must be named `proxy` (not `middleware`)
3. **Client-side navigation** - `router.push()` wasn't triggering a full page reload to pick up the new cookie
4. **Cookie path** - Missing explicit `path: "/"` in cookie configuration

---

## ✅ Solutions Implemented

### 1. Renamed `middleware.ts` → `proxy.ts`

Next.js 16 (Turbopack) uses the new `proxy.ts` convention for handling requests.

**File:** `proxy.ts`
```typescript
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/utils/jwt";

// Paths that don't require authentication
const publicPaths = ["/login", "/register"];

// Paths that require authentication
const protectedPaths = ["/dashboard", "/employees"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes, static files, and Next.js internals
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  // Get token from cookies
  const token = request.cookies.get("token")?.value;

  // Verify token
  const user = token ? verifyToken(token) : null;

  // Check if the path is public
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // Check if the path is protected
  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Redirect authenticated users away from login/register
  if (isPublicPath && user) {
    console.log(`[Proxy] Authenticated user accessing ${pathname}, redirecting to /dashboard`);
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Redirect unauthenticated users to login
  if (isProtectedPath && !user) {
    console.log(`[Proxy] Unauthenticated user accessing ${pathname}, redirecting to /login`);
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect root to appropriate page
  if (pathname === "/") {
    if (user) {
      console.log("[Proxy] Authenticated user at root, redirecting to /dashboard");
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    console.log("[Proxy] Unauthenticated user at root, redirecting to /login");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
```

**Key Changes:**
- ✅ Function renamed from `middleware` to `proxy`
- ✅ Added `export default proxy` for compatibility
- ✅ Added explicit skip logic for API routes
- ✅ Added console logging for debugging

---

### 2. Fixed API Cookie Configuration

**File:** `app/api/auth/login/route.ts`

```typescript
// Set cookie with explicit path
response.cookies.set("token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",  // ✅ Added explicit path
  maxAge: 60 * 60 * 24 * 7, // 7 days
});
```

**Why this matters:**
- Without explicit `path: "/"`, cookies might not be accessible across all routes
- Ensures the cookie is available for the proxy to read

---

### 3. Updated Login Page Redirect Logic

**File:** `app/login/page.tsx`

**Before:**
```typescript
if (response.ok) {
  toast.success("Login successful!");
  router.push("/dashboard");
  router.refresh();
}
```

**After:**
```typescript
if (response.ok) {
  toast.success("Login successful!");
  // Use window.location for a hard redirect to ensure middleware picks up the cookie
  window.location.href = "/dashboard";
}
```

**Why this change:**
- `router.push()` is a client-side navigation that doesn't always trigger a full page reload
- `window.location.href` forces a full page reload, ensuring the proxy middleware runs
- The middleware can now read the newly set cookie and allow access to /dashboard

---

### 4. Updated Register Page

**File:** `app/register/page.tsx`

Applied the same fix:
```typescript
if (response.ok) {
  toast.success("Registration successful!");
  window.location.href = "/dashboard";
}
```

---

## JWT Configuration Verified

**File:** `utils/jwt.ts`

✅ JWT_SECRET is properly configured:
```typescript
const JWT_SECRET = process.env.JWT_SECRET || "";

if (!JWT_SECRET) {
  throw new Error("Please define JWT_SECRET in .env.local");
}

export const signToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
};
```

**File:** `.env.local`
```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

---

## Testing Instructions

### 🧪 Test Checklist

#### 1. Start MongoDB
```bash
mongod
```

#### 2. Seed Database (if not done)
```bash
npm run seed
```

#### 3. Start Development Server
```bash
# Clean build cache
rm -rf .next

# Start server
npm run dev
```

Expected output:
```
✓ Ready in ~900ms
- Local:   http://localhost:3000
```

#### 4. Test Login Flow

**Step 1: Access Login Page**
1. Open browser: http://localhost:3000
2. Should automatically redirect to `/login`
3. Verify you see the login form

**Step 2: Login with Demo Credentials**

Use any of these credentials:
```
Admin:    admin@example.com / password123
HR:       hr@example.com / password123
Employee: employee@example.com / password123
```

**Step 3: Verify Redirect**
1. Enter credentials and click "Sign in"
2. Should see toast: "Login successful!"
3. **Should automatically redirect to `/dashboard`** ✅
4. Should see dashboard with statistics

**Step 4: Verify Cookie**
1. Open DevTools (F12)
2. Go to Application → Cookies
3. Should see cookie named `token`
4. Cookie properties:
   - HttpOnly: ✓
   - Path: /
   - SameSite: Lax
   - Max-Age: 604800 (7 days)

**Step 5: Verify Proxy Protection**
1. Try to access `/login` while logged in
2. Should automatically redirect to `/dashboard`
3. Open new tab and go to `/employees`
4. Should load successfully (protected route)

**Step 6: Test Logout**
1. Click "Logout" button
2. Should redirect to `/login`
3. Try to access `/dashboard`
4. Should redirect back to `/login`

---

### 🔍 Debugging Tips

#### Check Server Logs
Look for proxy console logs:
```
[Proxy] Authenticated user accessing /login, redirecting to /dashboard
[Proxy] Unauthenticated user accessing /dashboard, redirecting to /login
```

#### Verify Cookie in Browser
```javascript
// In browser console
document.cookie
```

Should show: `token=<jwt-token>`

#### Check Network Tab
1. Open DevTools → Network
2. Login with credentials
3. Look for POST request to `/api/auth/login`
4. Status should be `200 OK`
5. Response Headers should include `Set-Cookie: token=...`

---

## Common Issues & Solutions

### Issue 1: Still Stays on Login Page

**Solution:**
- Clear browser cookies (DevTools → Application → Clear site data)
- Restart dev server (`npm run dev`)
- Hard reload browser (Ctrl+Shift+R or Cmd+Shift+R)

### Issue 2: "JWT_SECRET not defined" Error

**Solution:**
```bash
# Check .env.local exists
cat .env.local | grep JWT_SECRET

# If missing, add it
echo "JWT_SECRET=your-super-secret-jwt-key-change-this-in-production" >> .env.local

# Restart server
npm run dev
```

### Issue 3: Proxy Warning Still Shows

**Solution:**
- Verify `proxy.ts` exports both `proxy` function and `default`
- Check function name is `proxy` not `middleware`
- Clean build: `rm -rf .next && npm run dev`

### Issue 4: Cookie Not Being Set

**Solution:**
```typescript
// Verify in app/api/auth/login/route.ts
response.cookies.set("token", token, {
  httpOnly: true,
  secure: false, // Set to false in development
  sameSite: "lax",
  path: "/", // Must be present
  maxAge: 60 * 60 * 24 * 7,
});
```

---

## File Changes Summary

| File | Change | Reason |
|------|--------|--------|
| `middleware.ts` → `proxy.ts` | Renamed file | Next.js 16 requirement |
| `proxy.ts` | Function name: `middleware` → `proxy` | Next.js 16 requirement |
| `proxy.ts` | Added `export default proxy` | Compatibility |
| `app/api/auth/login/route.ts` | Added `path: "/"` to cookie | Ensure cookie availability |
| `app/login/page.tsx` | Changed `router.push()` → `window.location.href` | Force full page reload |
| `app/register/page.tsx` | Changed `router.push()` → `window.location.href` | Force full page reload |

---

## Security Verification

✅ **HttpOnly Cookies** - JavaScript cannot access the token
✅ **Secure Flag** - HTTPS only in production
✅ **SameSite** - Protection against CSRF
✅ **JWT Verification** - Token verified on every request
✅ **Path Restriction** - Cookie applies to all routes
✅ **Expiry** - 7-day automatic expiration

---

## Production Deployment Notes

Before deploying to production:

1. **Change JWT_SECRET:**
   ```env
   JWT_SECRET=<generate-strong-random-secret>
   ```
   Generate using:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Verify Secure Flag:**
   Cookies will automatically use `secure: true` in production

3. **Test All Flows:**
   - Login
   - Register
   - Logout
   - Protected routes
   - Public routes

4. **Monitor Logs:**
   Check for proxy redirect logs in production

---

## Next.js 16 Proxy vs Middleware

### Old Way (Deprecated)
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  // ...
}
```

### New Way (Next.js 16)
```typescript
// proxy.ts
export function proxy(request: NextRequest) {
  // ...
}

export default proxy;
```

**Migration Checklist:**
- [x] Rename file: `middleware.ts` → `proxy.ts`
- [x] Rename function: `middleware` → `proxy`
- [x] Add default export
- [x] Test authentication flow
- [x] Verify redirects work

---

## Success Criteria

After applying these fixes, you should be able to:

✅ Login successfully
✅ Automatically redirect to `/dashboard`
✅ See JWT cookie in browser
✅ Access protected routes
✅ Get redirected to login when accessing protected routes without auth
✅ Get redirected to dashboard when accessing login/register while authenticated
✅ Logout and lose access to protected routes

---

## Additional Resources

- [Next.js 16 Proxy Documentation](https://nextjs.org/docs/messages/middleware-to-proxy)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Cookie Security](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)

---

**Status:** ✅ All authentication issues resolved!
**Last Updated:** November 5, 2024
**Next.js Version:** 16.0.1 (Turbopack)
