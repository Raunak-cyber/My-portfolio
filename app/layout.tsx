import type { Metadata, Viewport } from "next";
import { asset } from "@/lib/assets";
import { contact, isSet, siteUrl } from "@/lib/site";
import "./globals.css";

const title = "RAUNAK® | Creative Designer, Web Developer, Digital Creative";
const description =
  "Raunak Singh designs identities, builds websites and creates digital experiences that make brands stand out.";

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title,
  description,
  authors: [{ name: "Raunak Singh" }],
  keywords: ["Raunak Singh", "creative designer", "logo designer", "website designer", "web developer", "brand identity"],
  icons: { icon: asset("/icon.svg") },
  openGraph: { title, description, type: "website", siteName: "RAUNAK®", images: siteUrl ? ["/og.jpg"] : undefined },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { themeColor: "#080B12", width: "device-width", initialScale: 1 };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Raunak Singh",
  jobTitle: "Creative Designer and Web Developer",
  ...(siteUrl ? { url: siteUrl } : {}),
  sameAs: [contact.instagram, contact.linkedin, contact.github].filter(isSet),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href={asset("/fonts/space-grotesk.woff2")} as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href={asset("/fonts/inter.woff2")} as="font" type="font/woff2" crossOrigin="" />
        <noscript><style>{`[data-loader]{display:none!important}`}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
