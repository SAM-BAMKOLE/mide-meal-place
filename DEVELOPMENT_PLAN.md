# Mide's Meal Place — Development Plan

## Project Overview
Full-stack online ordering platform for a single Nigerian restaurant. Built with Next.js 15, TypeScript, Prisma/Neon, Better Auth, Monnify, Uploadthing, Nodemailer, deployed on Vercel.

---

## Phase 0: Project Setup & Configuration

### 0.1 Initialize Next.js Project
- [ ] Run user-provided shadcn command to create Next.js 15 app with App Router, TypeScript, Tailwind, shadcn/ui, and icons
- [ ] Verify project structure and build successfully
- [ ] Configure ESLint, Prettier, and TypeScript strict mode
- [ ] Set up path aliases (`@/*`)

### 0.2 Environment Configuration
- [ ] Create `.env.example` with all required variables
- [ ] Create `.env.local` for local development
- [ ] Document each environment variable's purpose

### 0.3 Install Core Dependencies
- [ ] Prisma ORM (`prisma`, `@prisma/client`)
- [ ] Better Auth (`better-auth`)
- [ ] Uploadthing (`uploadthing`, `@uploadthing/react`)
- [ ] Monnify SDK or direct API integration
- [ ] Nodemailer (`nodemailer`, `@types/nodemailer`)
- [ ] Zod for validation
- [ ] React Hook Form + Zod resolver
- [ ] Date-fns for date formatting
- [ ] Sonner for toast notifications

---

## Phase 1: Database Design & Prisma Setup

### 1.1 Design Prisma Schema
- [ ] Define `User` model (id, email, password, name, role, emailVerified, createdAt, updatedAt)
- [ ] Define `Category` model (id, name, description, image, displayOrder, isActive, createdAt, updatedAt)
- [ ] Define `MenuItem` model (id, name, description, price, image, categoryId, isAvailable, displayOrder, createdAt, updatedAt)
- [ ] Define `Order` model (id, userId, customerName, customerEmail, customerPhone, customerAddress, status, paymentRef, paymentStatus, totalAmount, notes, createdAt, updatedAt)
- [ ] Define `OrderItem` model (id, orderId, menuItemId, quantity, priceAtOrder, createdAt)
- [ ] Add proper indexes for query performance
- [ ] Add foreign key relationships with cascade rules

### 1.2 Initialize Prisma & Run Migration
- [ ] Run `prisma init`
- [ ] Configure `datasource` for Neon PostgreSQL
- [ ] Run first migration: `prisma migrate dev --name init`
- [ ] Verify schema with `prisma studio`

### 1.3 Seed Database
- [ ] Create seed script with sample categories (e.g., "Rice Dishes", "Soups", "Swallows", "Drinks", "Sides")
- [ ] Create sample menu items with realistic Nigerian food data
- [ ] Create admin user for testing
- [ ] Run `prisma db seed`

---

## Phase 2: Authentication (Better Auth)

### 2.1 Configure Better Auth
- [ ] Create Better Auth configuration with email/password
- [ ] Set up Prisma adapter for Better Auth
- [ ] Configure session management (cookie-based)
- [ ] Add role field to user (customer/admin)
- [ ] Configure email verification (optional for MVP, can be added later)

### 2.2 Auth API Routes
- [ ] Create `/api/auth/[...all]` route handler
- [ ] Export auth client utilities

### 2.3 Auth UI Components
- [ ] Build Sign In page (`/signin`)
- [ ] Build Sign Up page (`/signup`)
- [ ] Build Protected route wrapper / middleware
- [ ] Create auth hooks (useSession, useUser)
- [ ] Add sign out functionality

### 2.4 Admin Role Protection
- [ ] Create middleware to protect `/admin/*` routes
- [ ] Redirect non-admin users from admin pages
- [ ] Add role check utilities

---

## Phase 3: Core UI Foundation & Layout

### 3.1 Global Styles & Theme
- [ ] Configure Tailwind with custom colors (brand colors for Nigerian restaurant)
- [ ] Set up dark mode (optional, can be deferred)
- [ ] Configure shadcn/ui components theme
- [ ] Add custom fonts if needed

### 3.2 Layout Components
- [ ] Create Root Layout with providers (Session, Toast, Theme)
- [ ] Build Header/Navbar component (logo, navigation, cart icon, auth buttons)
- [ ] Build Footer component
- [ ] Create Mobile-responsive navigation drawer

### 3.3 Shared UI Components
- [ ] Button, Input, Card, Badge, Avatar, Dropdown Menu, Dialog, Sheet, Toast
- [ ] Loading skeletons for menu items, orders
- [ ] Empty state components
- [ ] Error boundary / error display components

---

## Phase 4: Customer-Facing Features

### 4.1 Homepage (`/`)
- [ ] Hero section with restaurant branding
- [ ] Featured categories section
- [ ] Call-to-action to menu
- [ ] Basic SEO metadata

### 4.2 Menu Page (`/menu`)
- [ ] Category sidebar/tabs navigation
- [ ] Menu item grid/list view
- [ ] Menu item card component (image, name, description, price, add to cart)
- [ ] Category filtering
- [ ] Loading and empty states

### 4.3 Menu Item Detail (`/menu/[id]`)
- [ ] Full item details with large image
- [ ] Quantity selector
- [ ] Add to cart button
- [ ] Related items (optional)

### 4.4 Shopping Cart
- [ ] Cart state management (React Context + useReducer or Zustand)
- [ ] Cart drawer/sidebar component
- [ ] Cart page (`/cart`)
- [ ] Quantity updates, item removal
- [ ] Price calculation (subtotal, delivery fee if applicable, total)
- [ ] Persist cart to localStorage

### 4.5 Checkout Flow
- [ ] Checkout page (`/checkout`)
- [ ] Customer details form (name, email, phone, address)
- [ ] Order summary
- [ ] Form validation with Zod
- [ ] Guest checkout support
- [ ] Redirect to payment on submit

### 4.6 Payment Integration (Monnify)
- [ ] Create Monnify API client/utils
- [ ] Create order in database with `paymentStatus: "pending"`
- [ ] Initialize Monnify transaction on checkout submit
- [ ] Redirect customer to Monnify checkout page
- [ ] Handle payment callback/return URL
- [ ] Create webhook endpoint (`/api/webhooks/monnify`)
- [ ] Verify webhook signature
- [ ] Update order status on successful payment
- [ ] Send order confirmation email to customer
- [ ] Send new order notification email to admin

### 4.7 Order Confirmation & Tracking
- [ ] Order success page (`/order/[id]/success`)
- [ ] Order tracking page (`/order/[id]`)
- [ ] Display order status timeline (Pending → Paid → Preparing → Ready → Delivered/Completed)
- [ ] Order details (items, prices, customer info)

### 4.8 Order History (Authenticated)
- [ ] Protected `/orders` page
- [ ] List past orders with status
- [ ] Link to order tracking

---

## Phase 5: Admin Dashboard

### 5.1 Admin Layout & Navigation
- [ ] Admin layout with sidebar navigation
- [ ] Dashboard home (`/admin`) with stats (total orders, revenue, pending orders)
- [ ] Responsive sidebar (collapsible on mobile)

### 5.2 Menu Management
- [ ] Category Management (`/admin/menu/categories`)
  - [ ] List categories with drag-and-drop reordering
  - [ ] Create/Edit/Delete category dialog
  - [ ] Toggle category active status
  - [ ] Image upload for category
- [ ] Menu Item Management (`/admin/menu/items`)
  - [ ] Table view with search, filter by category, pagination
  - [ ] Create/Edit menu item dialog
  - [ ] Fields: name, description, price, category, image, availability, display order
  - [ ] Image upload via Uploadthing
  - [ ] Toggle availability
  - [ ] Delete with confirmation

### 5.3 Order Management
- [ ] Order List (`/admin/orders`)
  - [ ] Real-time-ish updates (polling or Server-Sent Events)
  - [ ] Filter by status, date range, search
  - [ ] Pagination
  - [ ] Status badges with color coding
- [ ] Order Detail (`/admin/orders/[id]`)
  - [ ] View full order details
  - [ ] Update order status dropdown (Paid → Preparing → Ready → Completed/Cancelled)
  - [ ] Add internal notes
  - [ ] Print order option

### 5.4 Admin Settings (Optional for MVP)
- [ ] Restaurant info (name, address, phone, email)
- [ ] Delivery settings
- [ ] Payment settings

---

## Phase 6: Email Notifications

### 6.1 Email Service Setup
- [ ] Configure Nodemailer with Gmail App Password
- [ ] Create email templates (React Email or plain HTML)
- [ ] Create email utility functions

### 6.2 Email Templates
- [ ] Order Confirmation (to customer)
- [ ] New Order Alert (to admin)
- [ ] Order Status Update (to customer - optional)
- [ ] Welcome email (optional)

### 6.3 Integration Points
- [ ] Trigger order confirmation on payment success
- [ ] Trigger admin notification on new paid order
- [ ] Handle email failures gracefully (log, don't block order flow)

---

## Phase 7: Image Upload (Uploadthing)

### 7.1 Uploadthing Configuration
- [ ] Create Uploadthing router with file routes
- [ ] Configure image optimization settings
- [ ] Set file size limits and allowed types

### 7.2 Integration
- [ ] Admin: Category image upload
- [ ] Admin: Menu item image upload
- [ ] Display uploaded images with Next.js Image component
- [ ] Handle upload errors and loading states

---

## Phase 8: Real-time Features (Polling/SSE)

### 8.1 Order Status Polling
- [ ] Implement polling hook for admin order list
- [ ] Implement polling for customer order tracking
- [ ] Configure polling intervals (e.g., 10s for admin, 15s for customer)
- [ ] Add manual refresh option

---

## Phase 9: Testing & Quality Assurance

### 9.1 Unit & Integration Tests
- [ ] Set up Vitest + React Testing Library
- [ ] Test auth flows
- [ ] Test cart operations
- [ ] Test order creation
- [ ] Test webhook handling

### 9.2 E2E Tests
- [ ] Set up Playwright
- [ ] Customer flow: browse → cart → checkout → payment → confirmation
- [ ] Admin flow: login → manage menu → update order status
- [ ] Test on mobile viewport

### 9.3 Code Quality
- [ ] Run TypeScript strict check
- [ ] Run ESLint
- [ ] Run Prettier
- [ ] Check for unused dependencies

---

## Phase 10: Deployment & Production Readiness

### 10.1 Vercel Deployment
- [ ] Connect repository to Vercel
- [ ] Configure environment variables in Vercel
- [ ] Set up Neon database connection
- [ ] Configure Uploadthing
- [ ] Configure Monnify webhook URL
- [ ] Deploy and verify

### 10.2 Production Optimizations
- [ ] Enable Next.js Image optimization
- [ ] Configure caching headers
- [ ] Set up error tracking (Sentry optional)
- [ ] Add analytics (Vercel Analytics)
- [ ] Configure custom domain

### 10.3 Documentation
- [ ] Write comprehensive README
  - [ ] Project overview
  - [ ] Tech stack
  - [ ] Setup instructions
  - [ ] Environment variables
  - [ ] Deployment guide
  - [ ] Database schema diagram
- [ ] Document API endpoints
- [ ] Create contributor guide

---

## Phase 11: Polish & Enhancements (Post-MVP)

### 11.1 UX Improvements
- [ ] Add loading skeletons everywhere
- [ ] Improve empty states
- [ ] Add animation transitions (Framer Motion)
- [ ] Optimize mobile experience

### 11.2 Performance
- [ ] Implement React Server Components where beneficial
- [ ] Add static generation for menu pages
- [ ] Optimize database queries (select, include)
- [ ] Add database indexes for common queries

### 11.3 Accessibility
- [ ] Semantic HTML
- [ ] ARIA labels
- [ ] Keyboard navigation
- [ ] Color contrast
- [ ] Screen reader testing

### 11.4 Additional Features (Future)
- [ ] Email verification for customers
- [ ] Password reset flow
- [ ] Order status SMS (Termii/Infobip)
- [ ] Delivery time estimation
- [ ] Promo codes/discounts
- [ ] Favorites/Wishlist
- [ ] Reviews/Ratings

---

## Implementation Order Summary

| Phase | Focus Area | Estimated Sessions |
|-------|------------|-------------------|
| 0 | Project Setup | 1 |
| 1 | Database & Prisma | 1-2 |
| 2 | Authentication | 1-2 |
| 3 | UI Foundation | 1 |
| 4 | Customer Features | 3-4 |
| 5 | Admin Dashboard | 2-3 |
| 6 | Email Notifications | 1 |
| 7 | Image Upload | 1 |
| 8 | Real-time Updates | 1 |
| 9 | Testing | 1-2 |
| 10 | Deployment | 1 |
| 11 | Polish | Ongoing |

---

## Next Steps

**Immediate Action**: Wait for user to provide the shadcn command to initialize the Next.js project (Phase 0.1).

Once the project is initialized, we'll proceed sequentially through each phase, implementing one phase (or sub-phase) at a time with full explanation of decisions and implementation details.