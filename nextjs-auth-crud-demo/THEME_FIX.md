# ThemeProvider Context Fix

## Problem

**Error Message:**
```
Error: useTheme must be used within a ThemeProvider
```

## Root Cause

The error occurred because of improper component hierarchy between Server and Client Components in Next.js 16 App Router:

1. **Root Layout** (`app/layout.tsx`) wraps the app in `<ThemeProvider>` ✓
2. **Dashboard Page** (`app/dashboard/page.tsx`) is a **Server Component** (default)
3. Server Component renders `<Navbar>` which is a **Client Component**
4. `<Navbar>` uses `useTheme()` hook to access ThemeContext ✗

**The Issue:** When a Server Component directly renders a Client Component that uses React Context, the context chain is broken. Even though ThemeProvider exists in the root layout, the context doesn't properly propagate through the server/client boundary.

## Solution

Created a **PageWrapper** component that acts as a client-side boundary to ensure Navbar and Sidebar have proper access to ThemeContext.

### 1. Created `components/layout/PageWrapper.tsx`

```typescript
"use client";

import { ReactNode } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { AuthUser } from "@/types";

interface PageWrapperProps {
  children: ReactNode;
  user: AuthUser | null;
  showSidebar?: boolean;
}

export default function PageWrapper({
  children,
  user,
  showSidebar = false,
}: PageWrapperProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      {showSidebar ? (
        <div className="flex">
          <Sidebar />
          <main className="flex-1">{children}</main>
        </div>
      ) : (
        <main>{children}</main>
      )}
    </div>
  );
}
```

### 2. Updated All Pages to Use PageWrapper

**Before (app/dashboard/page.tsx):**
```typescript
// Server Component
export default async function DashboardPage() {
  const user = await getAuthUser();
  // ...

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />  {/* ❌ Server Component → Client Component */}
      <div className="flex">
        <Sidebar />
        <main>...</main>
      </div>
    </div>
  );
}
```

**After (app/dashboard/page.tsx):**
```typescript
import PageWrapper from "@/components/layout/PageWrapper";

// Server Component
export default async function DashboardPage() {
  const user = await getAuthUser();
  // ...

  return (
    <PageWrapper user={user} showSidebar={true}>  {/* ✓ Proper boundary */}
      <div className="p-8">
        {/* Dashboard content */}
      </div>
    </PageWrapper>
  );
}
```

## Files Updated

1. ✓ `components/layout/PageWrapper.tsx` - **NEW** client component wrapper
2. ✓ `components/layout/ThemeProvider.tsx` - exported `ThemeContext` for debugging
3. ✓ `app/dashboard/page.tsx` - updated to use PageWrapper
4. ✓ `app/employees/page.tsx` - updated to use PageWrapper
5. ✓ `app/employees/new/page.tsx` - updated to use PageWrapper
6. ✓ `app/employees/[id]/edit/page.tsx` - updated to use PageWrapper

## Why This Works

### Component Hierarchy (After Fix)

```
Root Layout (Server)
  └─ ThemeProvider (Client) ✓ Context created here
      └─ Page (Server)
          └─ PageWrapper (Client) ✓ Client boundary
              └─ Navbar (Client) ✓ Can access context
              └─ Sidebar (Client) ✓ Can access context
              └─ Page Content (Server/Client)
```

### Key Principles

1. **Context must be used within client components** marked with `"use client"`
2. **Server Components cannot pass context** - they break the React context chain
3. **Client Components can render Server Components** as children
4. **PageWrapper acts as a bridge** - receives server data as props, renders client components with context access

## Testing

### 1. Verify Server is Running
```bash
npm run dev
```

Server should start without errors:
```
✓ Ready in 896ms
```

### 2. Test Dashboard
1. Navigate to: http://localhost:3000/dashboard
2. Should load without "useTheme must be used within a ThemeProvider" error
3. Dark mode toggle button should be visible in Navbar

### 3. Test Dark Mode Toggle
1. Click the sun/moon icon in Navbar
2. Theme should switch between light and dark
3. Preference should persist in localStorage
4. No console errors should appear

### 4. Test Other Pages
- http://localhost:3000/employees - Should work ✓
- http://localhost:3000/employees/new - Should work ✓
- http://localhost:3000/employees/[id]/edit - Should work ✓

## Technical Details

### Next.js 16 App Router Context Rules

1. **Server Components (default):**
   - Cannot use React hooks (`useState`, `useEffect`, `useContext`)
   - Cannot use browser APIs
   - Can be async functions
   - Can directly access databases
   - Render on the server

2. **Client Components (`"use client"`):**
   - Can use React hooks
   - Can use browser APIs
   - Cannot be async
   - Render on client (after server-side pre-rendering)

3. **Context Rules:**
   - Context Provider must be a Client Component
   - Context Consumer (hooks) must be in Client Components
   - Server Components cannot participate in React Context
   - Client Components can render Server Components as `children`

### Why Not Make Dashboard a Client Component?

While we could mark `app/dashboard/page.tsx` as a Client Component with `"use client"`, this would:
- ❌ Lose the benefits of Server Components (direct DB access, no client JS)
- ❌ Increase client-side bundle size
- ❌ Prevent server-side data fetching optimizations
- ❌ Force all child components to be client-side

**PageWrapper approach:**
- ✓ Dashboard remains a Server Component
- ✓ Navbar/Sidebar are client-side (needed for interactivity)
- ✓ Best of both worlds: server rendering + client interactivity

## Related Issues

This fix also resolves potential future issues with:
- Other context providers (AuthContext, etc.)
- Client-side state management
- Browser API usage in nested components
- Proper component boundaries in App Router

## Prevention

When creating new pages:

1. **Server Components by default** - pages that fetch data
2. **Use PageWrapper** for pages that need Navbar/Sidebar
3. **Keep UI components client-side** if they need interactivity
4. **Pass server data as props** to client components

## References

- [Next.js Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Next.js Client Components](https://nextjs.org/docs/app/building-your-application/rendering/client-components)
- [React Context in App Router](https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns#using-context-providers)
- [Composition Patterns](https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns)

---

**Status:** ✅ RESOLVED
**Date:** 2025-11-05
**Next.js Version:** 16.0.1 (Turbopack)
**React Version:** 19
