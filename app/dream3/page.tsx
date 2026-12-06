"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import cars from "../../data/cars.json";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
  }
}

type Car = {
  brand: string;
  model: string;
  price: number;
  id: string;
  class: string;
  image: string;
};

const kBrandOrder = [
  "Acura","Alfa Romeo","Aston Martin","Audi","Bentley","Bmw","Bugatti","Buick","Cadillac","Chevrolet",
  "Dodge","Ferrari","Ford","Genesis","GMC","Honda","Hyundai","Infiniti","Jaguar","Jeep","Kia",
  "Koenigsegg","Lamborghini","Land Rover","Lexus","Lincoln","Lotus","Maserati","Mazda","McLaren",
  "Mercedes","Mini","Mitsubishi","Nissan","Oldsmobile","Pagani","Plymouth","Pontiac","Porsche",
  "Rolls Royce","Subaru","Tesla","Toyota","Volkswagen","Volvo","U.S. Restricted","Other Cars","Other SUVs",
];

function classFromPrice(price: number) {
  if (price < 50000) return "P";
  if (price < 100000) return "A";
  if (price < 500000) return "S";
  return "X";
}
function classTint(type: string) {
  switch (type) {
    case "X": return "rgb(251, 208, 80)";
    case "S": return "rgb(170, 148, 209)";
    case "A": return "rgb(146, 194, 234)";
    default: return "rgb(227, 227, 227)";
  }
}
function gridColor(color: string) {
  return color === "White" ? "#000000" : "#FFFFFF";
}
function normalizeModelName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const MANUFACTURER_ALIASES: Record<string, string[]> = {
  apollo: ["Intensa Emozione", "Project Evo"],
  plymouth: ["Road Runner", "Barracuda", "Prowler"],
  lancia: ["037 Stradale", "Delta S4 Stradale"],
  scion: ["xB MK1", "tC MK", "FR-S"],
  kia: ["K5", "Stinger"],
  amc: ["AMX"],
  oldsmobile: ["442"],
  evolution: ["Lancer"],
};
const CAR_SEARCH_ALIASES: Record<string, string[]> = {
  "MX-5": ["miata", "mazda miata", "mx5"],
  "GT-R": ["gtr", "godzilla"],
  "911": ["nine eleven"],
  "C/K": ["c10", "chevy c10"],
  "Impreza": ["sti", "subie", "subs"],
  "RX-7": ["rx7"],
};

const SHOPIFY_STORE_URL = "https://carscenebrand.com";

const SHIRT_COLORS = {
  White: { front: "/carscenefront-white.png", swatch: "#f5f5f0" },
  Black: { front: "/carscenefront-black.png", swatch: "#111111" },
  "Blue Spruce": { front: "/carscenefront-blue-spruce.png", swatch: "#2f4f4f" },
  "True Navy": { front: "/carscenefront-true-navy.png", swatch: "#3d5774" },
  Orchid: { front: "/carscenefront-orchid.png", swatch: "#D8BFD8" },
} as const;
type ShirtColor = keyof typeof SHIRT_COLORS;
type ShirtSize = "S" | "M" | "L" | "XL" | "2XL";
const COLOR_ORDER: ShirtColor[] = ["Black", "True Navy", "White", "Blue Spruce", "Orchid"];
const SIZE_ORDER: ShirtSize[] = ["S", "M", "L", "XL", "2XL"];

const SHIRT_VARIANT_IDS: Record<ShirtColor, Record<ShirtSize, string>> = {
  White: { S: "53881600868659", M: "53881600901427", L: "53881600934195", XL: "53881600966963", "2XL": "53881600999731" },
  Black: { S: "53881601360179", M: "53881601392947", L: "53881601425715", XL: "53881601458483", "2XL": "53881601491251" },
  "Blue Spruce": { S: "53881601753395", M: "53881601786163", L: "53881601818931", XL: "53881601851699", "2XL": "53881601884467" },
  "True Navy": { S: "53881602375987", M: "53881602408755", L: "53881602441523", XL: "53881602474291", "2XL": "53881602507059" },
  Orchid: { S: "53881602736435", M: "53881602769203", L: "53881602801971", XL: "53881602834739", "2XL": "53881602867507" },
};

const QUESTIONS = [
  "What is your dream car?",
  "What is your second favorite car?",
  "What is your third favorite car?",
  "What color do you look best in?",
  "What size shirt are you?",
];

/* ---------- Shirt preview (shared by on-screen view and PNG export) ---------- */
function ShirtDesign({
  slots,
  shirtColor,
  exportMode = false,
}: {
  slots: (Car | null)[];
  shirtColor: ShirtColor;
  exportMode?: boolean;
}) {
  const borderColor = gridColor(shirtColor);
  return (
    <div
      className={`relative w-full overflow-hidden ${exportMode ? "h-full" : "aspect-[4494/5097]"}`}
    >
      {!exportMode && (
        <img
          src={SHIRT_COLORS[shirtColor].front}
          alt="Front of shirt"
          crossOrigin="anonymous"
          className="pointer-events-none absolute inset-0 h-full w-full scale-150 object-contain"
        />
      )}
      <div
        className="absolute"
        style={
          exportMode
            ? { top: "25%", left: "5%", width: "90%" }
            : { top: "33%", left: "27%", width: "46%" }
        }
      >
        <div className="pointer-events-none absolute bottom-full left-0 z-20 flex w-full justify-center pb-[1%]">
          <img
            src="/dream3black11.webp"
            alt="Dream 3"
            crossOrigin="anonymous"
            decoding="sync"
            loading="eager"
            className="relative z-20 h-auto w-full translate-y-[66%] scale-[1.22] object-contain"
          />
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-0" style={{ color: borderColor }}>
          {[0, 1, 2].map((i) => {
            const car = slots[i];
            return (
              <div key={i} className="aspect-square overflow-hidden">
                {car ? (
                  <div className="relative h-full w-full overflow-hidden">
                    <img
                      src={car.image}
                      alt={car.model}
                      crossOrigin="anonymous"
                      decoding="sync"
                      loading="eager"
                      className="pointer-events-none absolute -right-[35%] -bottom-[0%] h-[95%] w-auto max-w-none object-contain"
                    />
                  </div>
                ) : (
                  <div
                    className="flex h-full items-center justify-center text-[clamp(8px,2vw,14px)] font-black"
                    style={{ color: borderColor + "66" }}
                  >
                    ?
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Image loading helper for export ---------- */
async function waitForImages(node: HTMLElement) {
  const images = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete || img.naturalWidth === 0) {
        await new Promise<void>((resolve, reject) => {
          img.addEventListener("load", () => (img.naturalWidth > 0 ? resolve() : reject(new Error(`No size: ${img.src}`))), { once: true });
          img.addEventListener("error", () => reject(new Error(`Failed to load: ${img.src}`)), { once: true });
        });
      }
      if (typeof img.decode === "function") {
        try { await img.decode(); } catch { /* ignore if loaded */ }
      }
    })
  );
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
}

/* ---------- Car search panel (the existing search section) ---------- */
function CarSearch({ allCars, onPick }: { allCars: Car[]; onPick: (car: Car) => void }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"featured" | "brands">("featured");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [featuredSeed, setFeaturedSeed] = useState(0);
  const [featured, setFeatured] = useState<Car[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastLogged = useRef("");

  useEffect(() => {
    setFeatured([...allCars].sort(() => Math.random() - 0.5).slice(0, 100));
  }, [featuredSeed, allCars]);

  const brands = useMemo(() => {
    const existing = new Set(allCars.map((c) => c.brand));
    const ordered = kBrandOrder.filter((b) => existing.has(b));
    const extra = Array.from(existing).filter((b) => !kBrandOrder.includes(b)).sort();
    return [...ordered, ...extra];
  }, [allCars]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const nq = normalizeModelName(q);
    if (!q) return [];
    return allCars
      .filter((car) => {
        const searchable = `${car.brand} ${car.model}`.toLowerCase();
        const acronym = car.model.split(/[\s-]+/).map((w) => w[0]).join("").toLowerCase();
        const nm = normalizeModelName(car.model);
        const carAliases = Object.entries(CAR_SEARCH_ALIASES)
          .filter(([name]) => nm.includes(normalizeModelName(name)))
          .flatMap(([, a]) => a);
        const mfrAliases = Object.entries(MANUFACTURER_ALIASES)
          .filter(([, models]) => models.some((m) => nm.includes(normalizeModelName(m))))
          .map(([m]) => m);
        const aliases = [...carAliases, ...mfrAliases].map(normalizeModelName);
        return (
          searchable.includes(q) ||
          normalizeModelName(searchable).includes(nq) ||
          acronym.includes(q) ||
          aliases.some((a) => a.includes(nq))
        );
      })
      .slice(0, 36);
  }, [query, allCars]);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 3) return;
    const t = setTimeout(() => {
      if (lastLogged.current === q) return;
      lastLogged.current = q;
      fetch("/api/search-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, results_count: results.length }),
      }).catch((e) => console.error("Could not log search:", e));
    }, 900);
    return () => clearTimeout(t);
  }, [query, results.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [selectedBrand, view]);

  const brandCars = useMemo(
    () => (selectedBrand ? allCars.filter((c) => c.brand === selectedBrand) : []),
    [selectedBrand, allCars]
  );

  const CarRow = ({ car }: { car: Car }) => (
    <button
      onClick={() => onPick(car)}
      style={{ backgroundColor: classTint(classFromPrice(car.price)) }}
      className="flex w-full min-w-0 items-center gap-3 overflow-hidden border border-black/20 p-3 text-left text-black transition hover:brightness-95"
    >
      <img
        src={car.image}
        alt={car.model}
        crossOrigin="anonymous"
        loading="lazy"
        className="h-14 w-24 shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 font-black leading-tight">{car.model}</div>
        <div className="text-sm text-black/60">♠{car.price.toLocaleString()}</div>
      </div>
    </button>
  );

  return (
    <div className="min-w-0 overflow-hidden border border-white/10 bg-white/[0.04] p-4">
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelectedBrand(null);
        }}
        placeholder="Search 1,852 cars..."
        className="w-full border border-white/10 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/40"
      />
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(["featured", "brands"] as const).map((v) => (
          <button
            key={v}
            onClick={() => {
              setQuery("");
              setSelectedBrand(null);
              setView(v);
            }}
            className={`py-3 text-sm font-black transition ${
              view === v ? "bg-red-600 text-white" : "bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            {v === "featured" ? "Featured" : "Brands"}
          </button>
        ))}
      </div>
      <div ref={scrollRef} className="mt-4 h-[360px] overflow-y-auto pr-1 sm:h-[50vh]">
        {query.trim() ? (
          <div className="space-y-2">
            {results.length === 0 ? (
              <div className="flex h-[260px] items-center justify-center text-sm font-black text-white/40">
                No cars found
              </div>
            ) : (
              results.map((car) => <CarRow key={car.id} car={car} />)
            )}
          </div>
        ) : selectedBrand ? (
          <div>
            <button
              onClick={() => setSelectedBrand(null)}
              className="mb-4 border border-white/10 bg-white/10 px-4 py-2 text-sm font-black hover:bg-white/15"
            >
              ← Back to Brands
            </button>
            <h2 className="mb-3 text-xl font-black">{selectedBrand}</h2>
            <div className="space-y-2">
              {brandCars.map((car) => <CarRow key={car.id} car={car} />)}
            </div>
          </div>
        ) : view === "featured" ? (
          <div>
            <div className="space-y-2">
              {featured.map((car) => <CarRow key={car.id} car={car} />)}
            </div>
            <button
              onClick={() => {
                setFeaturedSeed((s) => s + 1);
                scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-3 w-full bg-white/10 py-3 text-sm font-black hover:bg-white/15"
            >
              Show 100 More Cars
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            {brands.map((brand) => (
              <button
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className="border border-white/10 bg-white/[0.06] px-4 py-2.5 text-left font-black transition hover:bg-white/10"
              >
                {brand}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function Dream3Page() {
  const allCars = cars as Car[];

  // step 0-2 = cars, 3 = color, 4 = size, 5 = unboxing
  const [step, setStep] = useState(0);
  const [slots, setSlots] = useState<(Car | null)[]>([null, null, null]);
  const [shirtColor, setShirtColor] = useState<ShirtColor>("Black");
  const [shirtSize, setShirtSize] = useState<ShirtSize | null>(null);

  const [count, setCount] = useState(3);
  const [phase, setPhase] = useState<"countdown" | "opening" | "done">("countdown");

  const [isMakingDesign, setIsMakingDesign] = useState(false);
  const [preparedBlob, setPreparedBlob] = useState<Blob | null>(null);
  const [preparePromise, setPreparePromise] = useState<Promise<Blob> | null>(null);
  const generationRef = useRef(0);
  const exportRef = useRef<HTMLDivElement>(null);

  const allSlotsFilled = slots.every((s) => s !== null);

  /* ----- design export ----- */
  async function prepareDesignBlob() {
    if (!exportRef.current || !allSlotsFilled) throw new Error("Design is not ready yet.");
    const node = exportRef.current;
    await document.fonts.ready;
    await waitForImages(node);
    await new Promise((r) => setTimeout(r, 500));
    let lastError: unknown = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        if (attempt > 1) {
          await waitForImages(node);
          await new Promise((r) => setTimeout(r, 750));
        }
        const dataUrl = await toPng(node, {
          cacheBust: false,
          pixelRatio: 8.3222222222,
          backgroundColor: "transparent",
        });
        const blob = await (await fetch(dataUrl)).blob();
        if (!blob || blob.size === 0) throw new Error("Generated design was empty.");
        return blob;
      } catch (e) {
        lastError = e;
        console.error(`DESIGN EXPORT ATTEMPT ${attempt} FAILED:`, e);
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Could not generate your design.");
  }

  async function uploadDesignBlob(blob: Blob) {
    const formData = new FormData();
    formData.append("file", blob, `dream3-${Date.now()}.png`);
    formData.append("upload_preset", "dream9_unsigned");
    const res = await fetch("https://api.cloudinary.com/v1_1/dvcxnicew/image/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!data.secure_url) throw new Error("Cloudinary upload failed.");
    return data.secure_url as string;
  }

  // Reset any prepared design when the cars or color change
  useEffect(() => {
    generationRef.current += 1;
    setPreparedBlob(null);
    setPreparePromise(null);
  }, [slots, shirtColor]);

  // Start preparing the PNG as soon as the unboxing begins (runs during the countdown)
  useEffect(() => {
    if (step !== 5 || !allSlotsFilled) return;
    const generation = generationRef.current;
    const promise = prepareDesignBlob();
    setPreparePromise(promise);
    promise
      .then((blob) => {
        if (generation === generationRef.current) {
          setPreparedBlob(blob);
          setPreparePromise(null);
        }
      })
      .catch((e) => {
        console.error("BACKGROUND DESIGN PREP FAILED:", e);
        if (generation === generationRef.current) setPreparePromise(null);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Countdown 3 → 2 → 1 → open box → reveal
  useEffect(() => {
    if (step !== 5) return;
    setCount(3);
    setPhase("countdown");
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setCount(2), 1000));
    timers.push(setTimeout(() => setCount(1), 2000));
    timers.push(setTimeout(() => setPhase("opening"), 3000));
    timers.push(setTimeout(() => setPhase("done"), 4800));
    return () => timers.forEach(clearTimeout);
  }, [step]);

  /* ----- actions ----- */
  function pickCar(car: Car) {
    setSlots((cur) => {
      const next = [...cur];
      next[step] = car;
      return next;
    });
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startOver() {
    setSlots([null, null, null]);
    setShirtColor("Black");
    setShirtSize(null);
    setPreparedBlob(null);
    setPreparePromise(null);
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function checkout() {
    if (!allSlotsFilled || !shirtSize || isMakingDesign) return;
    try {
      setIsMakingDesign(true);
      let blob = preparedBlob;
      if (!blob) blob = preparePromise ? await preparePromise : await prepareDesignBlob();
      const designUrl = await uploadDesignBlob(blob);
      const variantId = SHIRT_VARIANT_IDS[shirtColor][shirtSize];
      if (window.fbq) {
        window.fbq("track", "InitiateCheckout", {
          value: 39.99,
          currency: "USD",
          content_name: "Dream 3 Shirt",
          content_type: "product",
          content_ids: [variantId],
          num_items: 1,
        });
      }
      window.location.href =
        `${SHOPIFY_STORE_URL}/cart/add?id=${variantId}&quantity=1` +
        `&properties[Design Type]=${encodeURIComponent("Dream 3")}` +
        `&properties[Dream 3 Design URL]=${encodeURIComponent(designUrl)}` +
        `&properties[Dream 3 Product]=${encodeURIComponent("Shirt")}` +
        `&properties[Dream 3 Size]=${encodeURIComponent(shirtSize)}` +
        `&properties[Dream 3 Color]=${encodeURIComponent(shirtColor)}` +
        `&return_to=/checkout`;
    } catch (e) {
      console.error("CHECKOUT FAILED:", e);
      alert(e instanceof Error ? e.message : "Failed to create design.");
    } finally {
      setIsMakingDesign(false);
    }
  }

  /* ----- render ----- */
  const ProgressDots = () => (
    <div className="mb-6 flex items-center justify-center gap-2">
      {QUESTIONS.map((_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i === step ? "w-8 bg-red-600" : i < step ? "w-4 bg-white/70" : "w-4 bg-white/15"
          }`}
        />
      ))}
    </div>
  );

  const chosenCars = slots.slice(0, Math.min(step, 3)).filter(Boolean) as Car[];

  return (
    <main className="min-h-screen overflow-x-hidden bg-black px-4 py-5 text-white md:p-6">
      <style>{`
        @keyframes pop { 0% { transform: scale(.4); opacity: 0 } 40% { transform: scale(1.15); opacity: 1 } 100% { transform: scale(1); opacity: 1 } }
        @keyframes shake { 0%,100% { transform: rotate(0) } 20% { transform: rotate(-3deg) } 40% { transform: rotate(3deg) } 60% { transform: rotate(-2deg) } 80% { transform: rotate(2deg) } }
        @keyframes lidOpen { 0% { transform: rotateX(0) } 100% { transform: rotateX(-125deg) } }
        @keyframes shirtRise { 0% { transform: translateY(40%) scale(.7); opacity: 0 } 30% { opacity: 1 } 100% { transform: translateY(-62%) scale(1); opacity: 1 } }
        @keyframes boxFall { 0% { transform: translateY(0); opacity: 1 } 100% { transform: translateY(60px); opacity: 0 } }
        @keyframes fadeUp { 0% { transform: translateY(14px); opacity: 0 } 100% { transform: translateY(0); opacity: 1 } }
        @keyframes confetti { 0% { transform: translateY(0) rotate(0); opacity: 1 } 100% { transform: translateY(-160px) rotate(360deg); opacity: 0 } }
        @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }
      `}</style>

      <header className="mx-auto mb-5 w-full max-w-3xl border-b border-white/10 pb-4">
        <img src="/carsceneapparel.webp" alt="CarScene" className="mx-auto h-auto w-full object-contain" />
      </header>

      {/* ---------- Questions 1-3: cars ---------- */}
      {step <= 2 && (
        <section className="mx-auto w-full max-w-3xl">
          <ProgressDots />
          <h1 key={step} className="mb-2 text-center text-3xl font-black tracking-tight sm:text-4xl" style={{ animation: "fadeUp .4s ease both" }}>
            {QUESTIONS[step]}
          </h1>
          <p className="mb-5 text-center text-sm font-bold text-white/50">
            Search 1,852 cars or browse by brand
          </p>

          {chosenCars.length > 0 && (
            <div className="mb-4 flex flex-wrap justify-center gap-2">
              {chosenCars.map((c, i) => (
                <span key={c.id} className="bg-white/10 px-3 py-1.5 text-xs font-black text-white/80">
                  {i + 1}. {c.model}
                </span>
              ))}
            </div>
          )}

          <CarSearch allCars={allCars} onPick={pickCar} />

          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="mx-auto mt-4 block text-sm font-black text-white/50 hover:text-white"
            >
              ← Back
            </button>
          )}
        </section>
      )}

      {/* ---------- Question 4: color ---------- */}
      {step === 3 && (
        <section className="mx-auto w-full max-w-[540px]">
          <ProgressDots />
          <h1 className="mb-5 text-center text-3xl font-black tracking-tight sm:text-4xl" style={{ animation: "fadeUp .4s ease both" }}>
            {QUESTIONS[3]}
          </h1>
          <div className="mb-4 overflow-hidden">
            <ShirtDesign slots={slots} shirtColor={shirtColor} />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {COLOR_ORDER.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                onClick={() => setShirtColor(color)}
                style={{ backgroundColor: SHIRT_COLORS[color].swatch }}
                className={`h-14 border-2 transition active:scale-[0.97] ${
                  shirtColor === color ? "border-red-600" : "border-white/20 hover:border-white/50"
                }`}
              />
            ))}
          </div>
          <p className="mt-2 text-center text-sm font-black text-white/60">{shirtColor}</p>
          <button
            onClick={() => setStep(4)}
            className="mt-5 w-full bg-red-600 py-4 text-sm font-black transition hover:bg-red-700 active:scale-[0.97]"
          >
            Continue
          </button>
          <button onClick={() => setStep(2)} className="mx-auto mt-4 block text-sm font-black text-white/50 hover:text-white">
            ← Back
          </button>
        </section>
      )}

      {/* ---------- Question 5: size ---------- */}
      {step === 4 && (
        <section className="mx-auto w-full max-w-[540px]">
          <ProgressDots />
          <h1 className="mb-5 text-center text-3xl font-black tracking-tight sm:text-4xl" style={{ animation: "fadeUp .4s ease both" }}>
            {QUESTIONS[4]}
          </h1>
          <div className="mb-4 overflow-hidden">
            <ShirtDesign slots={slots} shirtColor={shirtColor} />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {SIZE_ORDER.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setShirtSize(size)}
                className={`h-14 text-sm font-black transition active:scale-[0.97] ${
                  shirtSize === size ? "bg-red-600 text-white" : "bg-white/10 text-white hover:bg-white/15"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
          <button
            disabled={!shirtSize}
            onClick={() => setStep(5)}
            className="mt-5 w-full bg-red-600 py-4 text-sm font-black transition hover:bg-red-700 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            {shirtSize ? "Unbox My Shirt" : "Pick a size"}
          </button>
          <button onClick={() => setStep(3)} className="mx-auto mt-4 block text-sm font-black text-white/50 hover:text-white">
            ← Back
          </button>
        </section>
      )}

      {/* ---------- Unboxing ---------- */}
      {step === 5 && (
        <section className="mx-auto w-full max-w-[540px] text-center">
          <div className="relative mx-auto mt-6 flex h-[420px] w-full items-end justify-center sm:h-[480px]">
            {/* Countdown */}
            {phase === "countdown" && (
              <div
                key={count}
                className="absolute left-1/2 top-0 z-30 -translate-x-1/2 text-[120px] font-black leading-none text-red-600"
                style={{ animation: "pop .6s ease both" }}
              >
                {count}
              </div>
            )}

            {/* Shirt (rises out of the box) */}
            {phase !== "countdown" && (
              <div
                className="absolute bottom-0 left-1/2 z-10 w-[88%] -translate-x-1/2"
                style={{ animation: "shirtRise 1.4s cubic-bezier(.2,.8,.2,1) .35s both" }}
              >
                <ShirtDesign slots={slots} shirtColor={shirtColor} />
              </div>
            )}

            {/* Box */}
            <div
              className="relative z-20 h-[170px] w-[78%]"
              style={{
                perspective: "900px",
                animation:
                  phase === "countdown"
                    ? `shake ${count === 1 ? ".35s" : ".6s"} ease-in-out infinite`
                    : phase === "done"
                    ? "boxFall .8s ease forwards"
                    : undefined,
              }}
            >
              {/* lid */}
              <div
                className="absolute -top-5 left-[-2%] z-30 flex h-10 w-[104%] items-center justify-center border-2 border-[#8a6a3d] bg-[#b88a4f] text-xs font-black tracking-wide text-[#3a2a12]"
                style={{
                  transformOrigin: "top center",
                  transformStyle: "preserve-3d",
                  animation: phase !== "countdown" ? "lidOpen .8s ease-out forwards" : undefined,
                }}
              >
                CARSCENE
              </div>
              {/* body */}
              <div className="absolute inset-x-0 bottom-0 top-3 z-20 flex flex-col items-center justify-center border-2 border-[#8a6a3d] bg-[#c99a5b]">
                <div className="absolute left-1/2 top-0 h-full w-10 -translate-x-1/2 bg-[#a9793a]/40" />
                <span className="relative bg-black px-4 py-2 text-sm font-black text-white">Dream 3</span>
              </div>
            </div>

            {/* Confetti burst on open */}
            {phase !== "countdown" &&
              Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute z-30 h-2 w-2"
                  style={{
                    left: `${15 + i * 5.5}%`,
                    bottom: "170px",
                    backgroundColor: ["#dc2626", "#fbd050", "#92c2ea", "#aa94d1", "#ffffff"][i % 5],
                    animation: `confetti ${1 + (i % 4) * 0.25}s ease-out ${0.6 + (i % 5) * 0.06}s both`,
                  }}
                />
              ))}
          </div>

          {/* Reveal / checkout */}
          {phase === "done" && (
            <div style={{ animation: "fadeUp .5s ease both" }} className="mt-4">
              <h2 className="text-2xl font-black">Your Dream 3 is ready.</h2>
              <p className="mt-1 text-sm font-bold text-white/55">
                {slots.map((c) => c?.model).join(" • ")}
              </p>
              <button
                onClick={checkout}
                disabled={isMakingDesign}
                className="mt-5 w-full bg-red-600 py-4 text-sm font-black transition hover:bg-red-700 active:scale-[0.97] disabled:bg-red-700"
              >
                {isMakingDesign
                  ? "Preparing Checkout..."
                  : `Checkout • ${shirtSize} • ${shirtColor === "True Navy" ? "Navy" : shirtColor}`}
              </button>
              <div className="mt-3 rounded-sm bg-white/5 py-2 text-xs font-bold text-white/45">
                $39.99 • Free Shipping
              </div>
              <button onClick={startOver} className="mx-auto mt-4 block text-sm font-black text-white/50 hover:text-white">
                Start over
              </button>
            </div>
          )}
        </section>
      )}

      {/* Hidden export node (print-ready PNG) */}
      <div className="pointer-events-none fixed left-0 top-0 opacity-0">
        <div ref={exportRef} style={{ width: "540px", height: "612.45px", color: gridColor(shirtColor) }}>
          <ShirtDesign slots={slots} shirtColor={shirtColor} exportMode />
        </div>
      </div>
    </main>
  );
}
