import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "./site-header";
import PwaRegister from "../components/pwa-register";

export const metadata: Metadata = {
  title: "CircuitBench | Fahad’s Electrical Engineering Fieldbook",
  description: "Explore circuits, solve Bode plots, practise exam questions and build simulations with CircuitBench.",
  applicationName: "CircuitBench",
  authors: [{ name: "Fahad" }],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/app-icon.svg",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "CircuitBench",
    statusBarStyle: "default",
  },
  themeColor: "#1b2018",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <PwaRegister />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
