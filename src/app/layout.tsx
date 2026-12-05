import type { Metadata } from "next";
import { Bricolage_Grotesque, Literata } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const literata = Literata({ variable: "--font-literata", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: {
    default: "Chef Guruji — cook with what you have",
    template: "%s · Chef Guruji",
  },
  description:
    "Tell Chef Guruji what's in your kitchen, or snap a photo of your fridge, and get recipes that fit your diet, plus a weekly meal plan and grocery list.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${literata.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="bottom-right" toastOptions={{ className: "font-sans" }} />
      </body>
    </html>
  );
}
