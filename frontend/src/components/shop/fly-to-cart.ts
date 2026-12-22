// Mahsulot rasmi yoy bo'ylab savat belgisiga uchadi. React'dan tashqarida (WAAPI): ro'yxat qayta chizilmaydi.
export function flyToCart(button: Element) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const img = (button.closest("article") ?? button.closest("[data-product]"))?.querySelector("img");
  const target = [...document.querySelectorAll("[data-cart-target]")].find((el) => el.checkVisibility());
  if (!img || !target) return;

  const a = img.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(a.width, 160);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);

  // ikki qatlam: tashqisi yon tomonga, ichkisi tik harakat qiladi — ikki xil egri chiziq birga yoy beradi
  const outer = document.createElement("div");
  outer.setAttribute("aria-hidden", "true");
  outer.style.cssText = `position:fixed;z-index:70;pointer-events:none;left:${a.left + (a.width - size) / 2}px;top:${a.top + (a.height - size) / 2}px;width:${size}px;height:${size}px`;
  const inner = document.createElement("img");
  inner.src = img.currentSrc || img.src;
  inner.alt = "";
  inner.style.cssText =
    "width:100%;height:100%;object-fit:contain;padding:8%;border-radius:22%;background:#fff;box-shadow:0 18px 36px -14px rgb(0 0 0/.45)";
  outer.append(inner);
  document.body.append(outer);

  const duration = 620;
  outer.animate({ transform: ["translateX(0)", `translateX(${dx}px)`] }, { duration, easing: "cubic-bezier(0.45, 0, 0.55, 1)", fill: "forwards" });
  // tepaga uchsa — oxirida, pastga uchsa — boshida bir oz ko'tariladi
  const lift = Math.min(0, dy) - 50;
  const flight = inner.animate(
    [
      { transform: "translateY(0) scale(1) rotate(0deg)", opacity: 1, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
      { transform: `translateY(${dy < 0 ? lift : -50}px) scale(0.6) rotate(-8deg)`, opacity: 1, offset: dy < 0 ? 0.75 : 0.3, easing: "cubic-bezier(0.5, 0, 0.8, 0.6)" },
      { transform: `translateY(${dy}px) scale(0.12) rotate(6deg)`, opacity: 0.6 },
    ],
    { duration, fill: "forwards" },
  );
  const done = () => {
    outer.remove();
    target.animate({ transform: ["scale(1)", "scale(1.18) rotate(-6deg)", "scale(0.96) rotate(3deg)", "scale(1)"] }, { duration: 340, easing: "ease-out" });
  };
  flight.finished.then(done, () => outer.remove());
}
