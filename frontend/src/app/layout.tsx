import type { Metadata, Viewport } from "next";
import { Golos_Text, Unbounded } from "next/font/google";
import { Toaster } from "sonner";
import { InlineScript } from "@/components/inline-script";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const golos = Golos_Text({ variable: "--font-golos", subsets: ["latin", "cyrillic"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin", "cyrillic"], weight: ["600", "800"] });

export const metadata: Metadata = {
  title: "Ebazar",
  description: "Onlayn bozor",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1012" },
  ],
};

// Mavzu birinchi chizishdan oldin qo'yiladi, shuning uchun sahifa "miltillamaydi".
const themeScript = `try{var l=document.cookie.match(/(?:^|; )lang=(uz|ru|en)/);if(l)document.documentElement.lang=l[1];var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark");if(!sessionStorage.getItem("intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-intro","")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${golos.variable} ${unbounded.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <LangProvider>
          {children}
          <Toaster position="bottom-center" offset={88} mobileOffset={88} toastOptions={{ className: "!rounded-xl !font-sans" }} />
        </LangProvider>
      </body>
    </html>
  );
}
