import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

const features = [
  {
    title: "Authentic Nigerian Cuisine",
    description: "From Jollof Rice to Egusi Soup, experience the true taste of Nigeria with recipes passed down through generations.",
    icon: "🍚",
  },
  {
    title: "Fast & Easy Ordering",
    description: "Browse our menu, customize your order, and checkout in minutes. No phone calls, no hassle.",
    icon: "📱",
  },
  {
    title: "Secure Payments",
    description: "Pay safely with Monnify - Nigeria's trusted payment gateway. Multiple payment options available.",
    icon: "🔒",
  },
  {
    title: "Quick Delivery",
    description: "Hot and fresh delivered to your doorstep. Track your order in real-time from kitchen to table.",
    icon: "🚚",
  },
];

const popularItems = [
  { name: "Jollof Rice & Chicken", price: "₦2,500", category: "Rice Dishes" },
  { name: "Egusi Soup & Pounded Yam", price: "₦5,000", category: "Soups & Swallows" },
  { name: "Fried Rice & Plantain", price: "₦3,300", category: "Rice Dishes" },
  { name: "Goat Meat Pepper Soup", price: "₦3,500", category: "Soups" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Authentic Nigerian{" "}
                <span className="text-primary">Flavors</span> Delivered
              </h1>
              <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
                Order your favorite Nigerian dishes online. From party Jollof to comforting Egusi soup,
                we bring the taste of home to your doorstep.
              </p>
              <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <Link href="/menu">
                  <Button size="lg" className="w-full sm:w-auto px-8 py-3 text-lg">
                    View Menu & Order
                  </Button>
                </Link>
                <Link href="/menu">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 py-3 text-lg">
                    Explore Dishes
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 lg:py-24" aria-labelledby="features-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="features-heading" className="sr-only">Why Choose Mide's Meal Place</h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-lg"
                >
                  <div className="text-4xl">{feature.icon}</div>
                  <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-muted-foreground">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Items Section */}
        <section className="py-20 lg:py-24 bg-muted/30" aria-labelledby="popular-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 id="popular-heading" className="text-3xl font-bold sm:text-4xl">
                  Popular Dishes
                </h2>
                <p className="mt-2 text-muted-foreground">Customer favorites you&apos;ll love</p>
              </div>
              <Link href="/menu">
                <Button variant="outline">View Full Menu</Button>
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popularItems.map((item) => (
                <article
                  key={item.name}
                  className="group rounded-xl border bg-card overflow-hidden transition-shadow hover:shadow-lg"
                >
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    <span className="text-6xl opacity-50">🍽️</span>
                  </div>
                  <div className="p-4">
                    <span className="text-xs font-medium text-primary">{item.category}</span>
                    <h3 className="mt-1 font-semibold group-hover:text-primary transition-colors">{item.name}</h3>
                    <p className="mt-2 text-lg font-bold text-primary">{item.price}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 lg:py-24" aria-labelledby="cta-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-primary p-8 md:p-12 lg:p-16 text-center">
              <h2 id="cta-heading" className="text-3xl font-bold text-primary-foreground sm:text-4xl lg:text-5xl">
                Ready to Order?
              </h2>
              <p className="mt-4 text-lg text-primary-foreground/80 max-w-2xl mx-auto">
                Join thousands of satisfied customers enjoying authentic Nigerian meals delivered fresh.
              </p>
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <Link href="/menu">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto px-8 py-3 text-lg">
                    Start Your Order
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 py-3 text-lg bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                    Create Account
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}