const appUrl = (
  process.env.NEXT_PUBLIC_APP_URL || "https://www.softverra.tech"
).replace(/\/$/, "");

export const siteConfig = {
  name: "Softverra Technologies",
  shortName: "Softverra",
  tagline: "Innovate. Build. Elevate.",
  description:
    "Custom software development, web & mobile apps, AI solutions, SaaS engineering, and cloud DevOps from Ahmedabad, Gujarat, India for global businesses.",
  url: appUrl,
  primaryDomain: "https://www.softverra.tech",
  locale: "en_IN",
  language: "en",
  contactEmail: "softverra.tech@gmail.com",
  contactPhone: "+91 9512654319",
  whatsappMessage: "Hello Softverra Technologies! I would like to inquire about your services.",
  address: "Ahmedabad, Gujarat, India",
  serviceArea: ["India", "Ahmedabad", "Gujarat", "Worldwide"],
  location: {
    city: "Ahmedabad",
    region: "Gujarat",
    country: "India",
    countryCode: "IN",
  },
} as const;
