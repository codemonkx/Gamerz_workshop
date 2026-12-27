import type { Metadata } from "next";
import { Syne, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { GlobalOverlays } from "@/components/GlobalOverlays";
import { ViewTransitions } from "next-view-transitions";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GAMERZWORKSHOP | Architectural Custom PCs",
  description:
    "Hand-assembled, 24-hour stress-tested custom PCs engineered for silent, sustained performance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ViewTransitions>
      <html
        lang="en"
        suppressHydrationWarning
        className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      >
        <body
          suppressHydrationWarning
          className="min-h-screen bg-white text-[#0E0F12]"
        >
          <StoreProvider>
            <SmoothScrollProvider>
              <Navbar />
              <main>{children}</main>
              <GlobalOverlays />
            </SmoothScrollProvider>
          </StoreProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
