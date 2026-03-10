import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ProQyz Copilot – AI Support Assistant",
  description:
    "ProQyz Copilot is an AI-powered support assistant trained on the official ProQyz documentation. Get instant, accurate answers to your questions about ProQyz features, integrations, and workflows.",
  keywords: [
    "ProQyz",
    "ProQyz support",
    "ProQyz Copilot",
    "ProQyz AI assistant",
    "ProQyz documentation",
    "ProQyz help center",
    "WhatsApp CRM support",
    "chatbot support",
    "ProQyz chatbot",
    "Spacetree support",
  ],
  icons: {
    icon: "https://spacetree.org/wp-content/uploads/copilot.webp",
    shortcut: "https://spacetree.org/wp-content/uploads/copilot.webp",
    apple: "https://spacetree.org/wp-content/uploads/copilot.webp",
  },
  openGraph: {
    title: "ProQyz Copilot – AI Support Assistant",
    description:
      "Get instant answers from the ProQyz AI Help Center, powered by our official documentation.",
    url: "https://copilot.spacetree.org",
    siteName: "ProQyz Copilot",
    images: [
      {
        url: "https://spacetree.org/wp-content/uploads/proqyz-assistant-1.png",
        width: 1200,
        height: 630,
        alt: "ProQyz Copilot – AI Support Assistant",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ProQyz Copilot – AI Support Assistant",
    description:
      "Get instant answers from the ProQyz AI Help Center, powered by our official documentation.",
    images: ["https://spacetree.org/wp-content/uploads/proqyz-assistant-1.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
