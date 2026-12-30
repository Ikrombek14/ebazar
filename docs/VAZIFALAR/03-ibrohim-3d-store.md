# 03 — Ibrohim: 3D do'kon

- Kim: Ibrohim (@iboshchik)
- Branch: `feature/3d-store`
- Maqsad: xaridor bitta polkali 3D zalda yurib (yoki qaralb) tovar tanlaydi, o'sha tovar oddiy katalogdagi kabi savatga solib buyurtma beradi.

## Sening fayllaring (faqat shular)
- `frontend/src/app/3d/**` (yangi)
- `frontend/src/components/3d/**` (yangi)

## Tegma
- `frontend/src/app/(shop)/**`, `frontend/src/app/seller/**`, `backend/**` ga tegma.
- `frontend/src/lib/api.ts` ni o'zgartirma — undan import qilib ishlat.
- `docs/API.md` formatini o'zgartirma.

## Nima qilish kerak
1. Bitta polkali sinov zali: yer, devorlar, polka — oddiy o'lchovli geometriya (Three.js).
2. Tovarlarni API dan olib polkaga joylashtirish (`GET /products`). Har bir tovar mesh'iga `userData.productId` biriktirish.
3. Tovar tanlash: klik yoki tap bilan raycasting. Tanlangan tovar kartochkasini ko'rsatish: rasm, narx, o'lcham/tavsif, qoldiq.
4. Savat va buyurtma oddiy katalog bilan bitta API: savatni `ebazar_cart` (localStorage) kalitiga yozish, buyurtmani `POST /orders` orqali yuborish (yoki katalogdagi savat/checkout'ga o'tish).
5. Fallback: "Oddiy katalogga o'tish" tugmasi har doim ko'rinadi; sekin internet yoki WebGL bo'lmasa darhol katalog ochiladi.
6. Tezlik: arzon telefonda 60 fps maqsadi, sekin internetda sahifa qotmasligi.

## 3D qoidalari (threejs-fundamentals / threejs-scene)
- `THREE.Timer` yoki `performance.now()` delta ishlat (`THREE.Clock` ishlatma — deprecated).
- Render sikli uchun `renderer.setAnimationLoop(...)`, `requestAnimationFrame` emas.
- Pixel ratio cheklash: `Math.min(window.devicePixelRatio, 1.5)` (mobil fill-rate uchun).
- `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `renderer.toneMappingExposure = 1.0`.
- Har bir mesh alohida murakkab material o'rniga bir xil materiallarni ulash, tovarlarni soddaroq geometriyada tut; `castShadow` ni faqat kerakli joyda yoq.
- Unmount da barcha geometry, material, texture ni dispose qil, `renderer.dispose()` va `renderer.forceContextLoss()` chaqir, event listenerlarni olib tashla.
- `prefers-reduced-motion` bo'lsa avtomatik kamera harakatini o'chir.
- `three` o'rnatilmagan — paket o'rnatishdan oldin MuhammadAli bilan kelishing.

## Tayyor shablon
Avval `frontend/src/components/3d/StoreScene.tsx` (sahna komponenti), keyin `frontend/src/app/3d/page.tsx` (sahifa).

### `frontend/src/components/3d/StoreScene.tsx`
```tsx
"use client";

import { useEffect, useRef } from "react";

export type SceneProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
};

type Props = {
  products: SceneProduct[];
  onSelect: (product: SceneProduct) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
};

export default function StoreScene({ products, onSelect, onReady, onError }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    async function init() {
      try {
        const THREE = await import("three");
        if (cancelled || !container) return;

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf3f4f6);

        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 1.7, 4.2);
        camera.lookAt(0, 1.2, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.0;
        container.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffffff, 0xd1d5db, 1.1));
        const sun = new THREE.DirectionalLight(0xffffff, 1.4);
        sun.position.set(3, 5, 4);
        scene.add(sun);

        const disposables: Array<{ dispose: () => void }> = [];

        const floorGeo = new THREE.PlaneGeometry(12, 12);
        const floorMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb });
        disposables.push(floorGeo, floorMat);
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        scene.add(floor);

        const shelfGeo = new THREE.BoxGeometry(4.4, 0.08, 0.8);
        const shelfMat = new THREE.MeshStandardMaterial({ color: 0x92400e });
        disposables.push(shelfGeo, shelfMat);

        const backBoardGeo = new THREE.BoxGeometry(4.4, 2.2, 0.06);
        const backBoardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
        disposables.push(backBoardGeo, backBoardMat);
        const backBoard = new THREE.Mesh(backBoardGeo, backBoardMat);
        backBoard.position.set(0, 1.2, -0.42);
        scene.add(backBoard);

        for (let level = 0; level < 3; level += 1) {
          const shelf = new THREE.Mesh(shelfGeo, shelfMat);
          shelf.position.set(0, 0.4 + level * 0.6, 0);
          scene.add(shelf);
        }

        const slotCount = 4;
        products.slice(0, 12).forEach((product, index) => {
          const level = Math.floor(index / slotCount);
          const slot = index % slotCount;
          const x = -1.5 + slot * 1.0;
          const y = 0.44 + level * 0.6 + 0.18;

          const boxGeo = new THREE.BoxGeometry(0.38, 0.36, 0.32);
          const boxMat = new THREE.MeshStandardMaterial({
            color: product.stock > 0 ? 0x10b981 : 0x9ca3af,
            roughness: 0.6,
          });
          disposables.push(boxGeo, boxMat);

          const mesh = new THREE.Mesh(boxGeo, boxMat);
          mesh.position.set(x, y, 0);
          mesh.userData.productId = product.id;
          scene.add(mesh);
        });

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();

        function onPointerDown(event: PointerEvent) {
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);

          const hits = raycaster.intersectObjects(scene.children, false);
          for (const hit of hits) {
            const id = hit.object.userData?.productId;
            if (typeof id === "number") {
              const found = products.find((p) => p.id === id);
              if (found) onSelectRef.current(found);
              break;
            }
          }
        }

        function onResize() {
          if (!container) return;
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }

        renderer.domElement.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("resize", onResize);

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let lastTime = performance.now();

        renderer.setAnimationLoop(() => {
          const now = performance.now();
          const delta = Math.min((now - lastTime) / 1000, 0.1);
          lastTime = now;

          if (!reducedMotion) {
            camera.position.x = Math.sin(now * 0.0002) * 0.4;
            camera.lookAt(0, 1.2, 0);
          }
          void delta;
          renderer.render(scene, camera);
        });

        onReady?.();

        cleanup = () => {
          renderer.setAnimationLoop(null);
          renderer.domElement.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("resize", onResize);
          scene.traverse((obj) => {
            const mesh = obj as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
            mesh.geometry?.dispose();
            mesh.material?.dispose();
          });
          disposables.forEach((d) => d.dispose());
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };
      } catch {
        onError?.("3D ishga tushmadi. Oddiy katalogdan foydalaning.");
      }
    }

    void init();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [products, onReady, onError]);

  return <div ref={containerRef} className="h-full w-full touch-none" />;
}
```

### `frontend/src/app/3d/page.tsx`
```tsx
"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { API_ORIGIN, api } from "@/lib/api";
import type { SceneProduct } from "@/components/3d/StoreScene";

const StoreScene = dynamic(() => import("@/components/3d/StoreScene"), { ssr: false });

type CartItem = { productId: number; title: string; price: number; quantity: number; image: string | null };

function formatPrice(price: number) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

export default function ThreeDStorePage() {
  const [products, setProducts] = useState<SceneProduct[]>([]);
  const [selected, setSelected] = useState<SceneProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<SceneProduct[]>("/products")
      .then(setProducts)
      .catch(() => setError("Serverdan tovarlarni olib bo'lmadi."))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = useCallback((product: SceneProduct) => {
    setSelected(product);
  }, []);

  function addToCart(product: SceneProduct) {
    if (product.stock <= 0) return;
    const raw = localStorage.getItem("ebazar_cart");
    const cart: CartItem[] = raw ? JSON.parse(raw) : [];
    const found = cart.find((i) => i.productId === product.id);
    if (found) {
      if (found.quantity < product.stock) found.quantity += 1;
    } else {
      cart.push({ productId: product.id, title: product.title, price: product.price, quantity: 1, image: product.image });
    }
    localStorage.setItem("ebazar_cart", JSON.stringify(cart));
    setSelected(null);
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-gray-100">
      <div className="absolute left-4 right-4 top-4 z-10 flex items-center justify-between">
        <h1 className="rounded-lg bg-white/90 px-3 py-2 text-sm font-semibold shadow">Ebazar 3D do'kon</h1>
        <Link href="/" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white shadow hover:bg-emerald-700">
          Oddiy katalogga o'tish
        </Link>
      </div>

      <StoreScene products={products} onSelect={handleSelect} onError={setError} />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="rounded-lg bg-white/90 px-4 py-2 text-sm shadow">3D yuklanmoqda...</p>
        </div>
      )}

      {error && (
        <div className="absolute bottom-4 left-4 right-4 z-10 rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-red-600">{error}</p>
          <Link href="/" className="mt-2 inline-block text-sm text-emerald-700 underline">Katalogda davom etish</Link>
        </div>
      )}

      {selected && (
        <aside className="absolute bottom-4 right-4 z-20 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-semibold text-gray-900">{selected.title}</h2>
            <button onClick={() => setSelected(null)} className="text-gray-500">✕</button>
          </div>
          {selected.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selected.image.startsWith("http") ? selected.image : `${API_ORIGIN}${selected.image}`}
              alt={selected.title}
              className="mt-3 h-40 w-full rounded-lg object-cover"
            />
          )}
          <p className="mt-3 text-xl font-bold text-gray-900">{formatPrice(selected.price)}</p>
          <p className="mt-1 text-sm text-gray-600">
            {selected.stock > 0 ? `Qoldiq: ${selected.stock} dona` : "Bu mahsulot tugagan"}
          </p>
          <p className="mt-2 text-sm text-gray-500">{selected.description}</p>
          <button
            onClick={() => addToCart(selected)}
            disabled={selected.stock <= 0}
            className="mt-4 w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:bg-gray-300"
          >
            Savatga qo'shish
          </button>
        </aside>
      )}
    </main>
  );
}
```

## AI agentiga copy-paste prompt
```text
Avval AGENTS.md, ROADMAP.md, docs/API.md, docs/SDD.md va docs/VAZIFALAR/03-ibrohim-3d-store.md ni o'qi.
Men Ibrohiman, rol: 3D do'kon. Branch: feature/3d-store.
Faqat frontend/src/app/3d/** va frontend/src/components/3d/** fayllarini yarat/o'zgartir.
Boshqa branch yoki fayllarga tegma, src/lib/api.ts ni o'zgartirma, yangi kutubxona o'rnatishdan oldin MuhammadAli'dan so'ra.
Birinchi vazifa: 03-ibrohim-3d-store.md dagi shablonni bazaga olib, bitta polkali sinov zalini, raycast bilan tovar tanlashni, kartochka overlay'ni va katalog fallback'ini ishlat. Telefonda tez ishlashi va dispose qilish qoidalariga rioya qil.
```

## Qabul mezoni
- `/3d` sahifasi ochilganda zal, polkalar va tovarlar ko'rinadi.
- Tovarga bosilganda raycast tovarni topadi va kartochka ochadi (rasm, narx, qoldiq).
- "Savatga qo'shish" oddiy katalogdagi savat bilan bir xil (`ebazar_cart`) ishlaydi.
- "Oddiy katalogga o'tish" va WebGL/sekin internet fallback ishlaydi.
- Unmount da Three.js resurslari tozalanadi, xotira oqmaydi.
- Mobilda FPS yuqori, hajm og'ir bo'lmaydi (boshida GLB asset shart emas, kod geometriyasi yetarli).
