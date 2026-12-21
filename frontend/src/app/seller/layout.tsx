// EGASI: Doniyor — ROADMAP.md, 4-vazifa (menyu + faqat seller kira oladi)
import { SellerShell } from "./_components/SellerShell";

export default function SellerLayout({ children }: LayoutProps<"/seller">) {
  return <SellerShell>{children}</SellerShell>;
}
