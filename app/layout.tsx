import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Nyro Anatomy | Explore. Understand. Master Anatomy.",
    template: "%s | Nyro Anatomy",
  },
  description:
    "Learn human anatomy through structured lessons, interactive challenges, and an immersive 3D anatomy laboratory.",
  applicationName: "Nyro Anatomy",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Nyro Anatomy",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#101B2D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
