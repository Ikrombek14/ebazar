import { Suspense } from "react";
import { AccountAndCart, CatalogMenu, LangSwitch, SearchBar, ThemeToggle } from "./HeaderControls";
import { Logo } from "./Logo";

/** Bitta qator: logo · Katalog · qidiruv · til · mavzu · kirish · savat. Telefonda qidiruv ikkinchi qatorga tushadi. */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-2 gap-y-2.5 px-4 py-2.5 md:flex-nowrap md:gap-x-3 md:py-3">
        <Logo />
        <div className="ml-2 hidden md:block">
          <CatalogMenu />
        </div>
        <div className="order-last w-full md:order-none md:mx-1 md:w-auto md:min-w-0 md:flex-1">
          <Suspense fallback={<div className="h-11 rounded-xl border border-input bg-card" />}>
            <SearchBar />
          </Suspense>
        </div>
        <div className="ml-auto flex items-center md:ml-0">
          <LangSwitch />
          <ThemeToggle />
        </div>
        <Suspense>
          <AccountAndCart />
        </Suspense>
      </div>
    </header>
  );
}
