import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Shell } from "@/components/layout/Shell";
import { writtenSlugs } from "@/content/registry";
import { navTree, topics } from "@/lib/curriculum";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "cyrillic"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Go Academy — noldan Senior Go developergacha", template: "%s · Go Academy" },
  description: "Go dasturlash tilini o'zbek tilida, kod misollari, animatsiyalar va best practice'lar bilan chuqur o'rganing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="font-sans">
        <Shell tree={navTree} written={writtenSlugs()} total={topics.length}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
