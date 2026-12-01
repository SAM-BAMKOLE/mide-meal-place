/** Brand details and links shared by the header and footer. */
export const siteConfig = {
  name: "Mide's Meal Place",
  description:
    "Authentic Nigerian cuisine delivered to your doorstep. Fresh ingredients, traditional recipes, made with love.",

  nav: [
    { name: "Menu", href: "/menu" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ],

  footerNav: [
    {
      title: "Company",
      links: [
        { name: "About us", href: "/about" },
        { name: "Contact", href: "/contact" },
        { name: "Careers", href: "/careers" },
      ],
    },
    {
      title: "Support",
      links: [
        { name: "Help centre", href: "/help" },
        { name: "Track order", href: "/track" },
        { name: "FAQs", href: "/faq" },
      ],
    },
    {
      title: "Legal",
      links: [
        { name: "Privacy policy", href: "/privacy" },
        { name: "Terms of service", href: "/terms" },
        { name: "Cookie policy", href: "/cookies" },
      ],
    },
  ],

  // Anything left empty is hidden. Add your real details here.
  contact: {
    phone: "",
    email: "",
  },
  social: [
    { name: "Facebook", href: "" },
    { name: "Instagram", href: "" },
    { name: "Twitter", href: "" },
    { name: "WhatsApp", href: "" }, // https://wa.me/<number in international format>
  ],
};
