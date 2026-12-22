import { Suspense } from "react";
import { MotionConfig } from "motion/react";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { IntroSplash } from "@/components/shop/IntroSplash";
import { MobileTabBar } from "@/components/shop/MobileTabBar";
import { SkipLink } from "@/components/shop/SkipLink";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <IntroSplash />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none mx-auto w-full max-w-[1320px] flex-1 px-4 pt-4 pb-24 md:pt-6 md:pb-8">{children}</main>
      <Footer />
      <div className="h-16 md:hidden" />
      <Suspense>
        <MobileTabBar />
      </Suspense>
    </MotionConfig>
  );
}
