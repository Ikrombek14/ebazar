"use client";
// Next.js qo'llanmasi: "Preventing flash before hydration". Server'da bajariladi, klientda qayta ishlamaydi.
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
