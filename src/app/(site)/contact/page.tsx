import type { Metadata } from "next";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { PageHeader } from "@/components/shared/PageHeader";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const { phone, email } = siteConfig.contact;
  const channels = [
    phone && { label: "Call us", value: phone, href: `tel:${phone.replace(/\s/g, "")}` },
    email && { label: "Email us", value: email, href: `mailto:${email}` },
    ...siteConfig.social
      .filter((link) => link.href)
      .map((link) => ({ label: link.name, value: "Message or follow us", href: link.href })),
  ].filter((channel) => !!channel);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <PageHeader title="Contact us" description="Questions about an order or our menu?" />

      {channels.length > 0 ? (
        <ul className="divide-y border-y">
          {channels.map((channel) => (
            <li key={channel.label}>
              <a href={channel.href} className="flex justify-between gap-4 py-5 hover:text-primary">
                <span className="font-medium">{channel.label}</span>
                <span className="text-muted-foreground">{channel.value}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-y py-5 text-muted-foreground">
          Our contact details will be listed here soon.
        </p>
      )}

      <ButtonLink href="/orders" variant="outline" className="mt-8">
        Check my orders
      </ButtonLink>
    </div>
  );
}
