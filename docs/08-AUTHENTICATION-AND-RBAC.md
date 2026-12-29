# 08 — Authentication & Role-Based Access Control (RBAC)

## 1. Authentication Provider
KalaFrame uses **Supabase Auth** integrated with Next.js App Router via `@supabase/ssr`:
- **Supported Methods**: Email + Password, Magic Link / OTP, and OAuth (Google).
- **Session Storage**: `HttpOnly`, `Secure` (in production), `SameSite=Lax` cookies managed automatically by `src/middleware.ts`.
- **Guest Browsing & Carts**: Shoppers can browse, customize frames, and add to cart before signing in; checkout associates the order with the authenticated user (or verified guest checkout session).

---

## 2. Server-Side Auth Guards (`src/lib/security/auth-guard.ts`)

### `requireUser()`
- Creates a server Supabase client using request cookies (`src/lib/supabase/server.ts`).
- Calls `supabase.auth.getUser()` (always validates the JWT against Supabase Auth rather than trusting unverified `getSession()` claims).
- Returns `{ user, supabase }` or throws/returns `401 Unauthorized`.

### `requireAdmin(allowedRoles?)`
1. Calls `requireUser()`.
2. Queries `admin_roles` using the service-role client (or RLS-permitted check) for `user_id = user.id AND is_active = true`.
3. Optionally checks if `role` is in `allowedRoles`.
4. Returns `{ user, adminRole }` or `403 Forbidden`.

---

## 3. RBAC Roles Matrix

| Role | Scope & Permissions |
| :--- | :--- |
| **`customer`** (default) | Manage own `profiles`, `addresses`, `wishlists`, `carts`, `orders`, and submit `reviews`. |
| **`support`** | View orders, shipping updates, and customer inquiries; moderate `reviews`. |
| **`catalog_manager`** | Create/update `products`, `product_variants`, `product_images`, `categories`, `banners`, `blog_posts`, and `inventory`. |
| **`operations`** | Full order fulfillment (`orders.status`, `shipping_updates`), `coupons`, and `inventory` management. |
| **`super_admin`** | Unrestricted admin access including `store_settings` and managing `admin_roles`. |

---

## 4. Database-Level Enforcement (RLS)

Even if an application route misbehaves, PostgreSQL Row-Level Security (`002_rls_policies.sql`) enforces:
- Customers cannot read or modify another customer's `orders`, `addresses`, `carts`, or `product_customizations`.
- Customers cannot insert or modify `admin_roles`, `store_settings`, `coupons`, or `inventory`.
- Only `is_admin()` helper function (checking `admin_roles` in SQL) or `service_role` can perform administrative writes.
