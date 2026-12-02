import type { Metadata } from "next";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { PageHeader } from "@/components/shared/PageHeader";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "About us" };

// Replace this copy with your own story.
const values = [
  {
    title: "Traditional recipes",
    description: "Familiar Nigerian dishes, cooked the way they should taste.",
  },
  {
    title: "Fresh ingredients",
    description: "Good food starts with good produce, so freshness comes first.",
  },
  {
    title: "Made with care",
    description: "Every order is a meal for someone, and we treat it that way.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <PageHeader title={`About ${siteConfig.name}`} description={siteConfig.description} />

      <ul className="grid gap-10 py-8 md:grid-cols-3">
        {values.map((value) => (
          <li key={value.title} className="border-t pt-6">
            <h2 className="font-semibold">{value.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{value.description}</p>
          </li>
        ))}
      </ul>

      <ButtonLink href="/menu" className="mt-4">
        See the menu
      </ButtonLink>
    </div>
  );
}
