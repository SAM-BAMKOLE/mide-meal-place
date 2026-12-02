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
      title: "Explore",
      links: [
        { name: "Menu", href: "/menu" },
        { name: "About us", href: "/about" },
        { name: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Your account",
      links: [
        { name: "My orders", href: "/orders" },
        { name: "Cart", href: "/cart" },
        { name: "Sign in", href: "/signin" },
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
