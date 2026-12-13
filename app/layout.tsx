import type { Metadata } from "next";
import { siteUrl } from "./site";
import { SmoothScroll } from "./smooth-scroll";
import "./globals.css";

const title = "Fardanu Fibri Alfarizi — Software Developer";
const description = "Computer Engineering student building full-stack web apps. Explore my café inventory tools, offline lecture notes and recipe app.";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: siteUrl ?? new URL("http://localhost:3000"),
  alternates: siteUrl && { canonical: siteUrl },
  openGraph: {
    title,
    description,
    url: siteUrl,
    images: [{ url: "/portfolio.png", width: 1200, height: 630, alt: "Fardanu Fibri Alfarizi, Software Developer, beside an ASCII wheel" }],
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description, images: ["/portfolio.png"] },
};

const themeInitScript = `(() => {
  try {
    const theme = localStorage.getItem("theme");
    document.documentElement.dataset.theme = theme === "light" || theme === "dark" ? theme : "dark";
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
