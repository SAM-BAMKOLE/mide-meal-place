import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { FoodImage } from "@/components/shared/FoodImage";
import { DELIVERY_FEE } from "@/lib/config";
import { getCategories, getMenuItems } from "@/lib/data/menu";
import { toMenuItem } from "@/lib/menu";
import { formatNaira } from "@/lib/utils";

// Always show the current menu, not a copy built at deploy time.
export const dynamic = "force-dynamic";

const steps = [
  {
    title: "Choose your meal",
    description: "Browse the menu and add what you like to your cart.",
  },
  {
    title: "Pay securely",
    description: "Check out with Monnify using a card, bank transfer or USSD.",
  },
  {
    title: "Follow your order",
    description: "Watch it move from the kitchen to your door on the tracking page.",
  },
];

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export default async function HomePage() {
  const [categories, menuItems] = await Promise.all([getCategories(), getMenuItems()]);

  const available = menuItems.filter((item) => item.isAvailable).map(toMenuItem);
  const featured = available.slice(0, 4);
  const heroItem = available.find((item) => item.image);
  const shownCategories = categories
    .filter((category) => menuItems.some((item) => item.categoryId === category.id))
    .slice(0, 4);

  return (
    <>
      <section className={`${container} grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24`}>
        <div>
          <p className="text-sm font-semibold text-primary">Freshly made, delivered in Lagos</p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Authentic Nigerian food, brought to your door
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
            From party jollof to a comforting bowl of egusi, order the taste of home in a few
            minutes.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/menu" className="h-12 px-8 text-base">
              Order now
            </ButtonLink>
            <ButtonLink href="#how-it-works" variant="outline" className="h-12 px-8 text-base">
              How it works
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Flat {formatNaira(DELIVERY_FEE)} delivery · Secure payment with Monnify
          </p>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
          <FoodImage
            src={heroItem?.image}
            alt={heroItem?.name ?? ""}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
          {heroItem && (
            <p className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] truncate rounded-full bg-background px-4 py-2 text-sm font-medium shadow-sm">
              {heroItem.name} · {formatNaira(heroItem.price)}
            </p>
          )}
        </div>
      </section>

      {shownCategories.length > 0 && (
        <section className={`${container} py-16`} aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            What are you craving?
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {shownCategories.map((category) => (
              <li key={category.id}>
                <Link href={`/menu?category=${category.id}`} className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                    <FoodImage
                      src={category.image}
                      alt=""
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-3 font-semibold group-hover:text-primary">{category.name}</h3>
                  {category.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {featured.length > 0 && (
        <section className={`${container} py-16`} aria-labelledby="featured-heading">
          <div className="flex items-end justify-between gap-4">
            <h2 id="featured-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              From our kitchen
            </h2>
            <Link
              href="/menu"
              className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Full menu <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      <section
        id="how-it-works"
        className={`${container} scroll-mt-20 py-16`}
        aria-labelledby="steps-heading"
      >
        <h2 id="steps-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <ol className="mt-8 grid gap-10 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t pt-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted font-semibold text-primary">
                {index + 1}
              </span>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${container} pb-24 pt-8`}>
        <div className="rounded-3xl bg-muted px-6 py-16 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Hungry already?</h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Your next meal is a few taps away.
          </p>
          <ButtonLink href="/menu" className="mt-8 h-12 px-8 text-base">
            Start your order
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
