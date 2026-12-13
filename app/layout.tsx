import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fardanu Fibri Alfarizi — Computer Engineering Student",
  description: "Explore Banggala Stock, NoteKu and other web projects by Fardanu Fibri Alfarizi, a Computer Engineering student.",
  openGraph: {
    title: "Fardanu Fibri Alfarizi — Software Portfolio",
    description: "From coffee shop inventory to offline notes, explore web apps and websites by Fardanu Fibri Alfarizi.",
    type: "website",
  },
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
      <body>{children}</body>
    </html>
  );
}
