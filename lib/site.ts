/**
 * Everything you are likely to edit lives in this file.
 * A contact still set to a [YOUR …] placeholder stays hidden until you fill it in.
 */
export const contact = {
  email: "raunaksingh1065@gmail.com",
  instagram: "[YOUR INSTAGRAM]", // full link, e.g. https://instagram.com/yourname
  linkedin: "https://www.linkedin.com/in/raunak-singh0028/",
  github: "https://github.com/Raunak-cyber",
};

/** Your live address, used for search and social previews. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";

export const isSet = (value: string) => value.trim() !== "" && !value.startsWith("[");

export const nav = [
  { id: "intro", label: "Intro" },
  { id: "work", label: "Work" },
  { id: "expertise", label: "Expertise" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

export type Project = {
  slug: string;
  title: string;
  category: string;
  description: string;
  /** What the work covers. */
  scope: string[];
  /** Only list tools you actually used. The row hides when this is left out. */
  tools?: string[];
  alt: string;
};

export const projects: Project[] = [
  {
    slug: "beauty-zone",
    title: "Beauty Zone",
    category: "Branding / Social Media",
    description:
      "Creating a recognisable beauty brand through visual identity, promotional graphics and consistent social media communication.",
    scope: ["Visual identity", "Promotional graphics", "Social media"],
    alt: "Pink, white and black Beauty Zone poster layout with a large lipstick.",
  },
  {
    slug: "rewa-diamonds",
    title: "Rewa Diamonds",
    category: "Luxury E-commerce / Shopify",
    description:
      "A premium jewellery digital experience focused on elegant presentation, refined typography and luxury brand storytelling.",
    scope: ["Store design", "Typography", "Brand storytelling"],
    tools: ["Shopify"],
    alt: "Rewa Diamonds storefront scene: a gold diamond ring on midnight purple.",
  },
  {
    slug: "health-n-cure",
    title: "Health n Cure",
    category: "Healthcare / Website / Digital Marketing",
    description:
      "A healthcare-focused digital presence combining professional service presentation, website design and digital marketing strategy.",
    scope: ["Website design", "Service presentation", "Digital marketing"],
    alt: "Health n Cure website homepage with a moving figure and highlighted joints.",
  },
  {
    slug: "tale-of-tails",
    title: "Tale of Tails",
    category: "Product Design / Digital Platform",
    description:
      "Exploring a connected pet-care ecosystem through product concepts, digital experiences and technology integration.",
    scope: ["Product concept", "Interface design", "Connected devices"],
    alt: "Tale of Tails smart collar beside a phone showing a dog's walk on a map.",
  },
  {
    slug: "klaps",
    title: "KLAPS",
    category: "Branding / Creative Direction",
    description:
      "Building a creative identity for a university cultural and event club through branding, event graphics and promotional communication.",
    scope: ["Club identity", "Event graphics", "Promotion"],
    alt: "KLAPS event poster with oversized type on a red and yellow starburst.",
  },
  {
    slug: "ghost-assistant",
    title: "Ghost Assistant",
    category: "AI / Technology Concept",
    description:
      "Exploring intelligent digital assistance, privacy-focused interactions and automation through an experimental AI concept.",
    scope: ["AI concept", "Privacy-first interaction", "Automation"],
    alt: "Ghost Assistant: a ghost form made of blue points with two chat messages.",
  },
];

export const expertise = [
  { title: "Brand Identity", text: "Logo design, visual identity, brand systems, typography and brand guidelines." },
  { title: "Website Design", text: "Responsive website layouts, landing pages, e-commerce experiences and UI design." },
  {
    title: "Frontend Development",
    text: "React, Next.js, JavaScript, TypeScript, Tailwind CSS and modern frontend technologies.",
  },
  {
    title: "Digital Marketing",
    text: "SEO, social media creatives, WordPress, website optimisation and marketing campaigns.",
  },
  { title: "Creative Technology", text: "AI concepts, interactive websites, 3D experiences and automation." },
];
