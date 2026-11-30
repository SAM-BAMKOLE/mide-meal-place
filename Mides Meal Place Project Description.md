# Mide's Meal Place — Project Description

## Overview

**Mide's Meal Place** is a full-stack online ordering platform for a single Nigerian restaurant. Customers can browse the menu, place orders, and pay online. Restaurant staff manage the menu and incoming orders through a protected admin dashboard.

This is a portfolio project built to production-quality standards: clean architecture, proper authentication, reliable payments, and a professional user experience.

---

## Core Goals

- Allow customers to order food online easily from mobile or desktop
- Accept payments securely via popular Nigerian methods
- Give the restaurant a simple way to manage menu items and track orders
- Demonstrate solid fullstack engineering practices

---

## User Roles

### Customer
- Browse menu by category
- Add items to cart
- Place and pay for orders
- Track order status
- View past orders (when logged in)

### Admin (Restaurant Staff)
- Secure login
- Manage menu items (create, edit, delete, toggle availability)
- Upload menu images
- View and update order statuses
- Receive notifications of new paid orders

---

## Key Features

### Customer Side
- Responsive menu with categories and item details
- Shopping cart
- Checkout with customer details
- Online payment (Monnify)
- Order confirmation and tracking page
- Order history (authenticated users)

### Admin Side
- Protected dashboard
- Menu management (CRUD + availability toggle)
- Image upload for menu items
- Real-time-ish order list with status updates
- Basic order overview

### System Features
- Email notifications (order confirmation to customer, new order alert to admin)
- Secure authentication
- Payment webhook verification
- Mobile-first responsive design

---

## Tech Stack

| Layer              | Technology                          |
|--------------------|-------------------------------------|
| Framework          | Next.js 15 (App Router) + TypeScript |
| Styling            | Tailwind CSS + shadcn/ui            |
| Database           | PostgreSQL (Neon) + Prisma          |
| Authentication     | Better Auth (email + password)      |
| Payments           | Monnify                              |
| Image Storage      | Uploadthing                         |
| Email              | Nodemailer + Gmail App Password     |
| Hosting            | Vercel                              |

---

## High-Level Architecture

```
Customer → Next.js App → Prisma → Neon (PostgreSQL)
                ↓
         Better Auth (sessions)
                ↓
         Monnify (payments + webhooks)
                ↓
         Uploadthing (menu images)
                ↓
         Nodemailer (emails)
```

**Main flows:**
1. Customer browses menu → adds to cart → checks out
2. Order is created in database (pending payment)
3. Customer is redirected to Monnify checkout
4. After successful payment, Monnify webhook updates order status
5. Admin sees the paid order and updates preparation status
6. Customer can track the order

---

## Database Entities (Simplified)

- **User** — customers and admins (role field)
- **Category** — menu categories
- **MenuItem** — food items with price, description, image, availability
- **Order** — customer order with status and payment reference
- **OrderItem** — individual items in an order

---

## Scope (MVP)

**Included**
- Single restaurant
- Online ordering + payment
- Admin menu & order management
- Basic email notifications
- Order tracking

**Not included (future / out of scope)**
- Multi-restaurant / marketplace
- Delivery rider tracking
- Loyalty program
- Inventory management
- Advanced analytics
- Mobile native apps

---

## Deployment

- Frontend + API: Vercel
- Database: Neon
- Images: Uploadthing
- Domain: Custom domain pointed to Vercel

---

## Success Criteria

The project is considered successful when:
- A customer can place and pay for an order end-to-end
- An admin can manage the menu and update order statuses
- The application is responsive, secure, and professionally presented
- The codebase is clean, typed, and easy to understand
- A clear README and live demo are available

---

*This document serves as the official project brief for Mide's Meal Place.*
