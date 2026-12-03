# Mide's Meal Place

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Better Auth](https://img.shields.io/badge/Better%20Auth-Authentication-purple?style=flat-square)](https://www.better-auth.com/)
[![Monnify](https://img.shields.io/badge/Payments-Monnify-orange?style=flat-square)](https://monnify.com/)
[![Uploadthing](https://img.shields.io/badge/Images-Uploadthing-pink?style=flat-square)](https://uploadthing.com/)
[![Vercel](https://img.shields.io/badge/Hosting-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com/)

Full-stack online ordering platform for a single Nigerian restaurant. Customers can browse the menu, place orders, and pay online. Restaurant staff manage the menu and incoming orders through a protected admin dashboard.

---

## 📸 Screenshots

### Hero Section

<p align="center">
  <img src="https://images.unsplash.com/photo-1556228578-0d85b6f5b436?w=800&q=80" alt="Jollof Rice and Nigerian dishes" width="400"/>
  <img src="https://images.unsplash.com/photo-1543365989-c199c94f0843?w=800&q=80" alt="Nigerian soup with swallow" width="400"/>
</p>

### Menu Page

<p align="center">
  <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80" alt="Menu items" width="400"/>
  <img src="https://images.unsplash.com/photo-1559339352-121d33199714?w=800&q=80" alt="Cart and checkout" width="400"/>
</p>

---

## 🚀 Features

### Customer Side

| Feature             | Description                                           |
| ------------------- | ----------------------------------------------------- |
| **Responsive Menu** | Browse menu by category with item details and images  |
| **Shopping Cart**   | Add items to cart, adjust quantities, remove items    |
| **Checkout**        | Secure checkout with customer details form            |
| **Online Payment**  | Pay securely via Monnify (cards, bank transfer, USSD) |
| **Order Tracking**  | Track order status from payment to delivery           |
| **Order History**   | View past orders (authenticated users)                |
| **Mobile-First**    | Optimized for mobile and desktop                      |

### Admin Side

| Feature                 | Description                                             |
| ----------------------- | ------------------------------------------------------- |
| **Protected Dashboard** | Role-based access control (ADMIN/CUSTOMER)              |
| **Menu Management**     | Create, edit, delete, and toggle menu item availability |
| **Image Upload**        | Upload menu item images via Uploadthing                 |
| **Order Management**    | View and update order statuses in real-time             |
| **Email Notifications** | New order alerts sent to admin                          |
| **Basic Overview**      | Dashboard with order statistics                         |

### System Features

- Email notifications (order confirmation to customer, new order alert to admin)
- Secure authentication with Better Auth (email + password)
- Payment webhook verification with Monnify
- Mobile-first responsive design
- Real-time-ish order status updates (polling)

---

## 🛠 Tech Stack

| Layer              | Technology                           |
| ------------------ | ------------------------------------ |
| **Framework**      | Next.js 15 (App Router) + TypeScript |
| **Styling**        | Tailwind CSS + shadcn/ui             |
| **Database**       | PostgreSQL (Neon) + Prisma ORM       |
| **Authentication** | Better Auth (email + password)       |
| **Payments**       | Monnify (Nigerian payment gateway)   |
| **Image Storage**  | Uploadthing                          |
| **Email**          | Nodemailer + Gmail App Password      |
| **Hosting**        | Vercel                               |

---

## 📁 Project Structure

```
mides-meal-place/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── api/               # API routes (auth, webhooks, admin)
│   │   ├── admin/             # Admin dashboard pages
│   │   ├── auth/              # Authentication pages
│   │   ├── checkout/          # Checkout page
│   │   ├── cart/              # Cart page
│   │   ├── menu/              # Menu page
│   │   ├── order/[id]/        # Order tracking page
│   │   └── page.tsx           # Homepage
│   ├── components/            # React components
│   │   ├── shared/            # Shared components (Header, Footer, CartIcon)
│   │   ├── ui/                # shadcn/ui components
│   │   ├── cart/              # Cart components
│   │   ├── menu/              # Menu components
│   │   └── upload/            # Uploadthing components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   │   ├── auth/              # Better Auth configuration
│   │   ├── data/              # Data fetching utilities
│   │   └── prisma.ts          # Prisma client singleton
│   └── actions/               # Server Actions
├── public/
│   ├── android-chrome-512x512.png
│   ├── android-chrome-192x192.png
│   ├── favicon.ico
│   └── ...
├── .env.example               # Environment variables template
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20.19+, 22.12+, or 24.0+
- pnpm (recommended) or npm
- Neon PostgreSQL database
- Monnify account (for payments)
- Uploadthing account (for image uploads)
- Gmail account with App Password (for emails)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/mides-meal-place.git
   cd mides-meal-place
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Copy the example file and fill in your values:

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` with your actual credentials:

   ```env
   # Database
   DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

   # Better Auth
   BETTER_AUTH_SECRET="your-super-secret-key-min-32-chars"
   BETTER_AUTH_URL="http://localhost:3000"

   # Monnify (Nigerian Payment Gateway)
   MONNIFY_API_KEY="your-monnify-api-key"
   MONNIFY_SECRET_KEY="your-monnify-secret-key"
   MONNIFY_CONTRACT_CODE="your-contract-code"
   MONNIFY_BASE_URL="https://sandbox.monnify.com"

   # Uploadthing (Image Storage)
   UPLOADTHING_SECRET="your-uploadthing-secret"
   UPLOADTHING_APP_ID="your-uploadthing-app-id"

   # Email (Nodemailer + Gmail App Password)
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="your-gmail-app-password"
   EMAIL_FROM="Mide's Meal Place <noreply@midesmealplace.com>"
   ADMIN_EMAIL="admin@midesmealplace.com"

   # App
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   NEXT_PUBLIC_APP_NAME="Mide's Meal Place"
   ```

4. **Set up the database**

   Generate the Prisma client:

   ```bash
   pnpm db:generate
   ```

   Push the schema to your database:

   ```bash
   pnpm db:push
   ```

   Or run migrations:

   ```bash
   pnpm db:migrate
   ```

5. **Run the development server**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

6. **Open Prisma Studio (optional)**

   ```bash
   pnpm db:studio
   ```

---

## 🔐 Environment Variables

| Variable                | Description                                  | Required |
| ----------------------- | -------------------------------------------- | -------- |
| `DATABASE_URL`          | Neon PostgreSQL connection string            | Yes      |
| `BETTER_AUTH_SECRET`    | Secret key for Better Auth sessions          | Yes      |
| `BETTER_AUTH_URL`       | Your app URL (e.g., http://localhost:3000)   | Yes      |
| `MONNIFY_API_KEY`       | Monnify API key                              | Yes      |
| `MONNIFY_SECRET_KEY`    | Monnify secret key                           | Yes      |
| `MONNIFY_CONTRACT_CODE` | Monnify contract code                        | Yes      |
| `MONNIFY_BASE_URL`      | Monnify API base URL (sandbox or production) | Yes      |
| `UPLOADTHING_SECRET`    | Uploadthing secret key                       | Yes      |
| `UPLOADTHING_APP_ID`    | Uploadthing app ID                           | Yes      |
| `SMTP_HOST`             | SMTP host (default: smtp.gmail.com)          | Yes      |
| `SMTP_PORT`             | SMTP port (default: 587)                     | Yes      |
| `SMTP_USER`             | SMTP username (Gmail address)                | Yes      |
| `SMTP_PASSWORD`         | SMTP password (Gmail App Password)           | Yes      |
| `EMAIL_FROM`            | From email address                           | Yes      |
| `ADMIN_EMAIL`           | Admin email for notifications                | Yes      |
| `NEXT_PUBLIC_APP_URL`   | Your app's public URL                        | Yes      |
| `NEXT_PUBLIC_APP_NAME`  | Your app's display name                      | Yes      |

---

## 🗄 Database Schema

The application uses the following main entities:

- **User** — Customers and admins (with role field: CUSTOMER/ADMIN)
- **Category** — Menu categories (Rice Dishes, Soups, Swallows, Proteins, Drinks, Sides)
- **MenuItem** — Food items with price, description, image, availability
- **Order** — Customer orders with status and payment reference
- **OrderItem** — Individual items in an order
- **Account** — Better Auth authentication accounts
- **Session** — Better Auth sessions
- **Verification** — Better Auth email verification tokens

---

## 👥 User Roles

| Role         | Capabilities                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Customer** | Browse menu, add to cart, place orders, track orders, view order history                                                                 |
| **Admin**    | Secure login, manage menu items (CRUD + availability toggle), upload images, view/update order statuses, receive new order notifications |

### Default Test Credentials

| Role     | Email                      | Password      |
| -------- | -------------------------- | ------------- |
| Admin    | `admin@midesmealplace.com` | `admin123`    |
| Customer | `customer@example.com`     | `customer123` |

---

## 📡 API Routes

| Route                                     | Method        | Description                   |
| ----------------------------------------- | ------------- | ----------------------------- |
| `/api/auth/[...all]`                      | GET, POST     | Better Auth authentication    |
| `/api/orders/[id]`                        | GET           | Get order details             |
| `/api/admin/categories`                   | GET, POST     | List/create categories        |
| `/api/admin/categories/[id]`              | PATCH, DELETE | Update/delete category        |
| `/api/admin/menu-items`                   | GET, POST     | List/create menu items        |
| `/api/admin/menu-items/[id]`              | PATCH, DELETE | Update/delete menu item       |
| `/api/admin/menu-items/[id]/availability` | PATCH         | Toggle menu item availability |
| `/api/admin/orders`                       | GET           | List all orders (admin)       |
| `/api/admin/orders/[id]/status`           | PATCH         | Update order status           |
| `/api/webhooks/monnify`                   | POST          | Monnify payment webhook       |
| `/api/email/test`                         | POST          | Send test email (admin only)  |

---

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com/)
3. Add all environment variables in Vercel dashboard
4. Deploy!

### Deploy Database to Neon

1. Create a project at [Neon](https://neon.tech/)
2. Get your connection string
3. Add it as `DATABASE_URL` in your environment variables
4. Run `pnpm db:push` or `pnpm db:migrate` to set up the schema

### Configure Uploadthing

1. Create an app at [Uploadthing](https://uploadthing.com/)
2. Add `UPLOADTHING_SECRET` and `UPLOADTHING_APP_ID` to your environment variables
3. Update the webhook URL in Uploadthing dashboard to point to your production API

### Configure Monnify

1. Create a business account at [Monnify](https://monnify.com/)
2. Get your API keys and contract code
3. Add them to your environment variables
4. Configure the webhook URL to `https://your-domain.com/api/webhooks/monnify`

---

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

---

## 📜 Available Scripts

| Script             | Description                  |
| ------------------ | ---------------------------- |
| `pnpm dev`         | Start development server     |
| `pnpm build`       | Build for production         |
| `pnpm start`       | Start production server      |
| `pnpm lint`        | Run ESLint                   |
| `pnpm format`      | Format code with Prettier    |
| `pnpm typecheck`   | Run TypeScript type checking |
| `pnpm db:generate` | Generate Prisma client       |
| `pnpm db:push`     | Push schema to database      |
| `pnpm db:migrate`  | Run database migrations      |
| `pnpm db:studio`   | Open Prisma Studio           |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Prisma](https://www.prisma.io/) - Database ORM
- [Better Auth](https://www.better-auth.com/) - Authentication
- [Monnify](https://monnify.com/) - Nigerian payment gateway
- [Uploadthing](https://uploadthing.com/) - Image storage
- [Vercel](https://vercel.com/) - Hosting platform
- [Neon](https://neon.tech/) - Serverless PostgreSQL

---

**Mide's Meal Place** — Authentic Nigerian Cuisine Delivered Fresh to Your Doorstep 🍽️
