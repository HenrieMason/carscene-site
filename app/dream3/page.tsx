"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import cars from "../../data/cars.json";
import { featuredCars } from "../../data/featuredCars";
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
const ENTHUSIAST_CATEGORIES = {
  "JDM": [
    "NSX MK1",
    "Supra MK4",
    "S2000",
    "350Z",
    "300ZX Z32",
    "Skyline R34 GT-R",
    "240SX (S14.2)",
    "Lancer MK8 Evo",
    "AE86",
  ],
  "Muscle": [
    "Mustang MK7 GT",
    "Barracuda MK3",
    "GTX MK2",
    "Challenger MK3.2 SRT Hellcat",
    "Grand Cherokee MK4 Track Hawk",
    "Camaro MK1 RS Z28",
    "GTO MK1 Hard Top",
    "Cougar MK1",
    "Chevelle MK2 SS",
  ],
  "Euro": [
    "Golf MK8 R",
    "TT RS 8S",
    "M3 E30",
    "M3 G80 LCI Comp",
    "CSL",
    "AMG CLK DTM W209",
    "AMG GT 63 X290",
    "A7 C8 Sportback",
    "S Class W223",
  ],
  "Supercars": [
    "R8 Type 4S V10",
    "GT-R MK1.3 Premium",
    "720S Spider",
    "Huracan Evo RWD",
    "MC20",
    "911 GT3 992.2",
    "DB12",
    "AMG GT Black Series C190",
    "488 Pista",
  ],
  "Classic": [
    "Corvette C1 Early",
    "E-Type Series II",
    "Impala MK2",
    "911 Turbo G-Body",
    "Shelby GT500 MK1.2",
    "300SL",
    "Cobra 427",
    "GT40 MK2",
    "288 GTO",
  ],
  "Offroad": [
    "Grenadier",
    "TRX",
    "Defender (Modern)",
    "Wrangler JK Rubicon 392",
    "Bronco MK6 Raptor",
    "Land Cruiser J80",
    "F-150 MK14 Raptor R",
    "K5 Blazer MK2",
    "4Runner MK4",
  ],
  "Luxury": [
    "X7 G07 LCI M60i",
    "Urus",
    "Maybach S 580 W223",
    "Escalade MK5.2 V ESV",
    "Range Rover MK5 SV",
    "Bentayga MK1.2",
    "Wraith MK2",
    "DBX",
    "AMG G 63 W465",
  ],
  "Hypercars": [
    "918 Spyder",
    "Valkyrie",
    "LaFerrari",
    "Enzo",
    "F1",
    "Veneno",
    "P1",
    "Veyron Grand Sport",
    "Huayra Coupe",
  ],
  "Rally": [
    "Impreza Blobeye WRX",
    "Celica MK6",
    "Huracan Sterrato",
    "911 Dakar 992.1",
    "GR Corolla",
    "RS200",
    "WRX VB",
    "Quattro",
    "Lancer MK6 Evo",
  ],
  "Trucks": [
    "F-150 MK13 Shelby",
    "F-150 MK10 SVT Lightning",
    "C/K MK2",
    "Silverado HD MK4",
    "3100 Task Force",
    "TRX",
    "2500",
    "Ram MK1",
    "F-150 MK9",
  ],
} as const;
type EnthusiastCategory = keyof typeof ENTHUSIAST_CATEGORIES;
const kBrandOrder = [
  "Acura",
  "Alfa Romeo",
  "Aston Martin",
  "Audi",
  "Bentley",
  "Bmw",
  "Bugatti",
  "Buick",
  "Cadillac",
  "Chevrolet",
  "Dodge",
  "Ferrari",
  "Ford",
  "Genesis",
  "GMC",
  "Honda",
  "Hyundai",
  "Infiniti",
  "Jaguar",
  "Jeep",
  "Kia",
  "Koenigsegg",
  "Lamborghini",
  "Land Rover",
  "Lexus",
  "Lincoln",
  "Lotus",
  "Maserati",
  "Mazda",
  "McLaren",
  "Mercedes",
  "Mini",
  "Mitsubishi",
  "Nissan",
  "Oldsmobile",
  "Pagani",
  "Plymouth",
  "Pontiac",
  "Porsche",
  "Rolls Royce",
  "Subaru",
  "Tesla",
  "Toyota",
  "Volkswagen",
  "Volvo",
  "U.S. Restricted",
  "Other Cars",
  "Other SUVs",
];
function classFromPrice(price: number) {
  if (price < 50000) return "P";
  if (price < 100000) return "A";
  if (price < 500000) return "S";
  return "X";
}
function classTint(type: string) {
  switch (type) {
    case "X":
      return "rgb(251, 208, 80)";
    case "S":
      return "rgb(170, 148, 209)";
    case "A":
      return "rgb(146, 194, 234)";
    case "P":
    default:
      return "rgb(227, 227, 227)";
  }
}
function gridColor(color: string) {
  return color === "White" ? "#000000" : "#FFFFFF";
}
function shareBackgroundColor(color: string) {
  switch (color) {
    case "Black":
      return "#111111";
    case "True Navy":
      return "#101a33";
    case "Blue Spruce":
      return "#2f4f4f";
    case "Orchid":
      return "#ffb6c1";
    case "White":
    default:
      return "#ffffff";
  }
}
const MANUFACTURER_ALIASES: Record<string, string[]> = {
  apollo: ["Intensa Emozione", "Project Evo"],
  plymouth: [
    "Road Runner",
    "Barracuda",
    "Prowler",
  ],
  lancia: [
    "037 Stradale",
    "Delta S4 Stradale",
  ],
  scion: [
    "xB MK1",
    "tC MK",
    "FR-S",
  ],
  kia: [
    "K5",
    "Stinger",
  ],
  amc: [
    "AMX",
  ],
  oldsmobile: [
    "442",
  ],
  evolution: [
    "Lancer",
  ],
};
const CAR_SEARCH_ALIASES: Record<string, string[]> = {
  "MX-5": ["miata", "mazda miata", "mx5"],
  "GT-R": ["gtr", "godzilla"],
  "911": ["nine eleven"],
  "C/K": ["c10", "chevy c10"],
  "Impreza": ["sti", "subie", "subs"],
  "RX-7": ["rx7"],
};
// NEW: the questions shown in the guided flow (steps 0-4)
const WIZARD_QUESTIONS = [
  "What is your dream car?",
  "What is your second favorite car?",
  "What is your third favorite car?",
  "What color do you look best in?",
  "What size shirt are you?",
];
// Steps: 0,1,2 = cars | 3 = color | 4 = size | 5 = unboxing | 6 = full editor (original page)
export default function Dream3Page() {
  // DREAM3 FIXED: 6 slots, front preview, responsive 2-column desktop layout
  const SITE_PAUSED = false;
  if (SITE_PAUSED) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 text-center text-white">
        <div className="max-w-md">
          <h1 className="text-4xl font-black text-red-600">
            Dream 3 is temporarily paused
          </h1>
          <p className="mt-4 text-sm font-bold text-white/60">
            We’re making a few updates. Check back soon.
          </p>
        </div>
      </main>
    );
  }
  const allCars = cars as Car[];
  const posterRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const designGenerationRef = useRef(0);
  const shareExportRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchSectionRef = useRef<HTMLDivElement>(null);
  const searchResultsScrollRef = useRef<HTMLDivElement>(null);
  const instructionsRef = useRef<HTMLDivElement>(null);
  const SHOPIFY_STORE_URL = "https://carscenebrand.com";
  const SHIRT_COLORS = {
    White: {
      front: "/carscenefront-white.png",
      back: "/Dream9Template-white.png",
      sizes: ["S", "M", "L", "XL", "2XL"],
    },
    Black: {
      front: "/carscenefront-black.png",
      back: "/Dream9Template-black.png",
      sizes: ["S", "M", "L", "XL", "2XL"],
    },
    "Blue Spruce": {
      front: "/carscenefront-blue-spruce.png",
      back: "/Dream9Template-blue-spruce.png",
      sizes: ["S", "M", "L", "XL", "2XL"],
    },
    "True Navy": {
      front: "/carscenefront-true-navy.png",
      back: "/Dream9Template-true-navy.png",
      sizes: ["S", "M", "L", "XL", "2XL"],
    },
    Orchid: {
      front: "/carscenefront-orchid.png",
      back: "/Dream9Template-orchid.png",
      sizes: ["S", "M", "L", "XL", "2XL"],
    },
  } as const;
  type ShirtColor = keyof typeof SHIRT_COLORS;
  type ShirtSize = "S" | "M" | "L" | "XL" | "2XL";
  const SHIRT_VARIANT_IDS: Record<ShirtColor, Partial<Record<ShirtSize, string>>> = {
    White: {
      S: "53881600868659",
      M: "53881600901427",
      L: "53881600934195",
      XL: "53881600966963",
      "2XL": "53881600999731",
    },
    Black: {
      S: "53881601360179",
      M: "53881601392947",
      L: "53881601425715",
      XL: "53881601458483",
      "2XL": "53881601491251",
    },
    "Blue Spruce": {
      S: "53881601753395",
      M: "53881601786163",
      L: "53881601818931",
      XL: "53881601851699",
      "2XL": "53881601884467",
    },
    "True Navy": {
      S: "53881602375987",
      M: "53881602408755",
      L: "53881602441523",
      XL: "53881602474291",
      "2XL": "53881602507059",
    },
    Orchid: {
      S: "53881602736435",
      M: "53881602769203",
      L: "53881602801971",
      XL: "53881602834739",
      "2XL": "53881602867507",
    },
  };
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);
  const [query, setQuery] = useState("");
  const lastLogged = useRef("");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [searchView, setSearchView] = useState<"featured" | "brands">("featured");
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [featuredSeed, setFeaturedSeed] = useState(0);
  const [hasCustomizedDream3, setHasCustomizedDream3] = useState(false);
  const [showShuffleConfirm, setShowShuffleConfirm] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  // NEW: guided flow state
  const [step, setStep] = useState(0);
  const [sizeChosen, setSizeChosen] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [unboxPhase, setUnboxPhase] = useState<"countdown" | "opening" | "done">("countdown");
  function getRandomDream3() {
    return [...allCars]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  }
  const [slots, setSlots] = useState<(Car | null)[]>(
    Array(3).fill(null)
  );
  const hasInitializedSlots = useRef(false);
  function getRandomFeaturedDream3() {
    return [...featuredCars]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((name) => allCars.find((car) => car.model === name) ?? null);
  }
  function normalizeModelName(value: string) {
    return value.toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  function chooseEnthusiastCategory(category: EnthusiastCategory) {
    const selectedCars = ENTHUSIAST_CATEGORIES[category].slice(0, 3).map((model) => {
      const exactMatch = allCars.find((car) => car.model === model);
      if (exactMatch) {
        return exactMatch;
      }
      return (
        allCars.find(
          (car) =>
            normalizeModelName(car.model) === normalizeModelName(model)
        ) ?? null
      );
    });
    const missingModels = ENTHUSIAST_CATEGORIES[category].slice(0, 3).filter(
      (_, index) => selectedCars[index] === null
    );
    if (missingModels.length > 0) {
      console.warn(`Missing cars for ${category}:`, missingModels);
    }
    const fallbackCars = getRandomDream3().filter(
      (car) =>
        !selectedCars.some((selectedCar) => selectedCar?.id === car.id)
    );
    let fallbackIndex = 0;
    setSlots(
      selectedCars.map(
        (car) => car ?? fallbackCars[fallbackIndex++] ?? null
      )
    );
    setHasCustomizedDream3(false);
    setSelectedSlot(null);
    setSelectedBrand(null);
    setQuery("");
    setPreparedDesignBlob(null);
    setPrepareDesignPromise(null);
    setShowIntroPopup(false);
    }
    function skipEnthusiastPopup() {
      setSlots(getRandomFeaturedDream3());
      setShowIntroPopup(false);
    }
    useEffect(() => {
      if (hasInitializedSlots.current) return;
      hasInitializedSlots.current = true;
      setShowIntroPopup(false);
    }, []);
  const [deleteReadySlot, setDeleteReadySlot] = useState<number | null>(null);
  const [isMakingDesign, setIsMakingDesign] = useState(false);
  const [preparedDesignBlob, setPreparedDesignBlob] = useState<Blob | null>(null);
  const [prepareDesignPromise, setPrepareDesignPromise] =
    useState<Promise<Blob> | null>(null);
  const [pulseCheckout, setPulseCheckout] = useState(false);
  const [showIntroPopup, setShowIntroPopup] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);
  const [shirtColor, setShirtColor] = useState<ShirtColor>("Black");
  const [shirtSize, setShirtSize] = useState<ShirtSize>("L");
  const allSlotsFilled = slots.every((slot) => slot !== null);
  useEffect(() => {
    designGenerationRef.current += 1;
    setPreparedDesignBlob(null);
    setPrepareDesignPromise(null);
    if (!allSlotsFilled) return;
    const timer = setTimeout(() => {
      startPreparingDesign();
    }, 1500);
    return () => clearTimeout(timer);
  }, [slots, shirtColor, allSlotsFilled]);
  // Checkout button pulse every 20 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseCheckout(true);
      setTimeout(() => {
        setPulseCheckout(false);
      }, 700);
    }, 20000);
    return () => clearInterval(interval);
  }, []);
  // NEW: countdown 3 → 2 → 1 → box opens → shirt revealed
  useEffect(() => {
    if (step !== 5) return;
    setCountdown(3);
    setUnboxPhase("countdown");
    const timers = [
      setTimeout(() => setCountdown(2), 1000),
      setTimeout(() => setCountdown(1), 2000),
      setTimeout(() => setUnboxPhase("opening"), 3000),
      setTimeout(() => setUnboxPhase("done"), 4800),
    ];
    return () => timers.forEach(clearTimeout);
  }, [step]);
  const brands = useMemo(() => {
    const existingBrands = new Set(allCars.map((car) => car.brand));
    const orderedBrands = kBrandOrder.filter((brand) =>
      existingBrands.has(brand)
    );
    const extraBrands = Array.from(existingBrands)
      .filter((brand) => !kBrandOrder.includes(brand))
      .sort();
    return [...orderedBrands, ...extraBrands];
  }, [allCars]);
  const defaultOpenSlot = slots.findIndex((slot) => slot === null);
  const targetSlot =
    selectedSlot !== null ? selectedSlot : defaultOpenSlot === -1 ? 0 : defaultOpenSlot;
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const normalizedQuery = normalizeModelName(q);
    if (!q) return [];
    return allCars
      .filter((car) => {
        const searchable = `${car.brand} ${car.model}`.toLowerCase();
        const normalizedSearchable = normalizeModelName(searchable);
        const acronym = car.model
          .split(/[\s-]+/)
          .map((word) => word[0])
          .join("")
          .toLowerCase();
        const carAliases = Object.entries(CAR_SEARCH_ALIASES)
          .filter(([modelName]) =>
            normalizeModelName(car.model).includes(
              normalizeModelName(modelName)
            )
          )
          .flatMap(([, aliases]) => aliases);
        const manufacturerAliases = Object.entries(MANUFACTURER_ALIASES)
          .filter(([, models]) =>
            models.some((model) =>
              normalizeModelName(car.model).includes(
                normalizeModelName(model)
              )
            )
          )
          .map(([manufacturer]) => manufacturer);
        const aliases = [...carAliases, ...manufacturerAliases].map(
          normalizeModelName
        );
        return (
          searchable.includes(q) ||
          normalizedSearchable.includes(normalizedQuery) ||
          acronym.includes(q) ||
          aliases.some((alias) => alias.includes(normalizedQuery))
        );
      })
      .slice(0, 36);
  }, [query, allCars]);
  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 3) return;
    const timer = setTimeout(() => {
      if (lastLogged.current === q) return;
      lastLogged.current = q;
      fetch("/api/search-log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: q,
          results_count: searchResults.length,
        }),
      }).catch((error) => {
        console.error("Could not log search:", error);
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [query, searchResults.length]);
  const brandCars = useMemo(() => {
    if (!selectedBrand) return [];
    return allCars.filter((car) => car.brand === selectedBrand);
  }, [selectedBrand, allCars]);
  useEffect(() => {
    if (!selectedBrand) return;
    requestAnimationFrame(() => {
      searchResultsScrollRef.current?.scrollTo({
        top: 0,
        behavior: "instant",
      });
    });
  }, [selectedBrand]);
  const [featuredCarsList, setFeaturedCarsList] = useState<Car[]>([]);
  useEffect(() => {
    setFeaturedCarsList(
      [...allCars]
        .sort(() => Math.random() - 0.5)
        .slice(0, 100)
    );
  }, [featuredSeed]);
  function randomizeDream3() {
    setSlots(getRandomDream3());
    setSelectedSlot(null);
    setSelectedBrand(null);
    setQuery("");
    setDeleteReadySlot(null);
    setHasCustomizedDream3(false);
    setPreparedDesignBlob(null);
    setPrepareDesignPromise(null);
  }
  function emptyDream3() {
    setSlots(Array(3).fill(null));
    setSelectedSlot(null);
    setSelectedBrand(null);
    setQuery("");
    setDeleteReadySlot(null);
    setHasCustomizedDream3(false);
    setPreparedDesignBlob(null);
    setPrepareDesignPromise(null);
  }
  function shuffleDream3() {
    if (hasCustomizedDream3) {
      setShowShuffleConfirm(true);
      return;
    }
    randomizeDream3();
  }
  function shuffleCarOrder() {
    if (!allSlotsFilled) return;
    setSlots((current) => {
      const next = [...current];
      // Shuffle until the order is actually different
      let shuffled = [...next];
      do {
        shuffled = [...next].sort(() => Math.random() - 0.5);
      } while (
        shuffled.every((car, index) => car?.id === next[index]?.id)
      );
      return shuffled;
    });
    setSelectedSlot(null);
    setPreparedDesignBlob(null);
    setPrepareDesignPromise(null);
  }
  function restartDream3() {
    if (hasCustomizedDream3 || slots.some((slot) => slot !== null)) {
      setShowRestartConfirm(true);
      return;
    }
    performRestartDream3();
  }
  function performRestartDream3() {
    emptyDream3();
    setSearchView("featured");
    setFeaturedSeed((seed) => seed + 1);
    // NEW: restart goes back to question 1
    setStep(0);
    setSizeChosen(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  function addCarToTargetSlot(car: Car) {
    setHasCustomizedDream3(true);
    setPreparedDesignBlob(null);
    setPrepareDesignPromise(null);
    // NEW: during the guided flow the question number decides which slot gets filled
    const inWizard = step < 3;
    setSlots((current) => {
      const next = current.slice(0, 3);
      while (next.length < 3) {
        next.push(null);
      }
      const indexToReplace = inWizard
        ? step
        : selectedSlot !== null && selectedSlot >= 0 && selectedSlot < 3
        ? selectedSlot
        : next.findIndex((slot) => slot === null);
      if (indexToReplace === -1) {
        next[2] = car;
      } else {
        next[indexToReplace] = car;
      }
      return next.slice(0, 3);
    });
    setSelectedSlot(null);
    setSelectedBrand(null);
    setQuery("");
    setSearchView("featured");
    setFeaturedSeed((s) => s + 1);
    setDeleteReadySlot(null);
    searchResultsScrollRef.current?.scrollTo({ top: 0 });
    if (inWizard) {
      // NEW: advance to the next question
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Every car selection returns the visitor to the shirt preview.
    setTimeout(() => {
      instructionsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);
  }
  function selectSlot(index: number) {
    setSelectedSlot(index);
    setSelectedBrand(null);
    setQuery("");
    setSearchView("featured");
    setDeleteReadySlot(null);
    setTimeout(() => {
      if (!searchSectionRef.current) return;
      const y =
        searchSectionRef.current.getBoundingClientRect().top +
        window.scrollY -
        8;
      window.scrollTo({
        top: y,
        behavior: "smooth",
      });
    }, 100);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 450);
  }
  async function submitEmail() {
    if (!email.includes("@") || isSubmittingEmail) return;
    try {
      setIsSubmittingEmail(true);
      const response = await fetch("https://formspree.io/f/xvzjpogb", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          source: "Dream 3",
          coupon: "DREAM3",
        }),
      });
      if (!response.ok) {
        throw new Error("Formspree submission failed.");
      }
      setEmailSubmitted(true);
    } catch (error) {
      console.error(error);
      alert("Could not save email. Try again.");
    } finally {
      setIsSubmittingEmail(false);
    }
  }
  async function waitForPosterImages(node: HTMLElement) {
    const images = Array.from(node.querySelectorAll("img"));
    await Promise.all(
      images.map(async (img) => {
        if (!img.complete || img.naturalWidth === 0) {
          await new Promise<void>((resolve, reject) => {
            const handleLoad = () => {
              cleanup();
              if (img.naturalWidth > 0) {
                resolve();
              } else {
                reject(new Error(`Image loaded with no dimensions: ${img.src}`));
              }
            };
            const handleError = () => {
              cleanup();
              reject(new Error(`Failed to load image: ${img.src}`));
            };
            const cleanup = () => {
              img.removeEventListener("load", handleLoad);
              img.removeEventListener("error", handleError);
            };
            img.addEventListener("load", handleLoad, { once: true });
            img.addEventListener("error", handleError, { once: true });
            if (img.complete) {
              if (img.naturalWidth > 0) {
                cleanup();
                resolve();
              } else {
                cleanup();
                reject(new Error(`Failed to load image: ${img.src}`));
              }
            }
          });
        }
        if (typeof img.decode === "function") {
          try {
            await img.decode();
          } catch {
            if (img.naturalWidth === 0) {
              throw new Error(`Failed to decode image: ${img.src}`);
            }
          }
        }
        if (img.naturalWidth === 0) {
          throw new Error(`Image is not ready: ${img.src}`);
        }
      })
    );
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
  }
  async function shareDream3() {
    if (!shareExportRef.current || !allSlotsFilled) {
      alert("Fill all 3 slots before sharing.");
      return;
    }
    const node = shareExportRef.current;
    try {
      await waitForPosterImages(node);
      await new Promise((resolve) => setTimeout(resolve, 500));
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 4,
        backgroundColor: shareBackgroundColor(shirtColor),
        imagePlaceholder:
          "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
      });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "dream3-carscene.png", {
        type: "image/png",
      });
      if (
        navigator.canShare &&
        navigator.canShare({ files: [file] }) &&
        navigator.share
      ) {
        await navigator.share({
          title: "My Dream 3 Garage",
          text: "Build your own Dream 3 at carsceneapp.com",
          files: [file],
        });
      } else {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = "dream3-carscene.png";
        link.click();
      }
    } catch (error) {
      console.error("SHARE DREAM 9 FAILED:", error);
      alert("Could not share your Dream 3. Try again.");
    }
  }
  async function prepareDesignBlob() {
    if (!exportRef.current || !allSlotsFilled) {
      throw new Error("Design is not ready yet.");
    }
    const node = exportRef.current;
    await document.fonts.ready;
    await waitForPosterImages(node);
    await new Promise((resolve) => setTimeout(resolve, 500));
    let lastError: unknown = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        if (attempt > 1) {
          console.warn("Retrying Dream 3 export...");
          await waitForPosterImages(node);
          await new Promise((resolve) => setTimeout(resolve, 750));
        }
        const dataUrl = await toPng(node, {
          cacheBust: false,
          pixelRatio: 8.3222222222,
          backgroundColor: "transparent",
        });
        const response = await fetch(dataUrl);
        if (!response.ok) {
          throw new Error("Could not convert design to PNG.");
        }
        const blob = await response.blob();
        if (!blob || blob.size === 0) {
          throw new Error("Generated design was empty.");
        }
        return blob;
      } catch (error) {
        lastError = error;
        console.error(`DESIGN EXPORT ATTEMPT ${attempt} FAILED:`, error);
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Could not generate your design. Please try again.");
  }
  async function uploadDesignBlob(blob: Blob) {
    const formData = new FormData();
    const filename = `dream3-${Date.now()}.png`;
    formData.append("file", blob, filename);
    formData.append("upload_preset", "dream9_unsigned");
    const cloudinaryResponse = await fetch(
      "https://api.cloudinary.com/v1_1/dvcxnicew/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );
    const cloudinaryData = await cloudinaryResponse.json();
    if (!cloudinaryData.secure_url) {
      throw new Error("Cloudinary upload failed.");
    }
    return cloudinaryData.secure_url as string;
  }
  function startPreparingDesign() {
    if (!allSlotsFilled) return;
    const generation = designGenerationRef.current;
    setPreparedDesignBlob(null);
    const promise = prepareDesignBlob();
    setPrepareDesignPromise(promise);
    promise
      .then((blob) => {
        // Only keep the PNG if the design has not changed.
        if (generation === designGenerationRef.current) {
          setPreparedDesignBlob(blob);
          setPrepareDesignPromise(null);
        }
      })
      .catch((error) => {
        console.error("BACKGROUND DESIGN PREP FAILED:", error);
        if (generation === designGenerationRef.current) {
          setPrepareDesignPromise(null);
          setPreparedDesignBlob(null);
        }
      });
  }
  async function makePoster(size: ShirtSize) {
    if (!allSlotsFilled || isMakingDesign) return;
    try {
      setIsMakingDesign(true);
      let designBlob = preparedDesignBlob;
      if (!designBlob) {
        designBlob = prepareDesignPromise
          ? await prepareDesignPromise
          : await prepareDesignBlob();
      }
      const designUrl = await uploadDesignBlob(designBlob);
      const variantId = SHIRT_VARIANT_IDS[shirtColor][size];
      if (!variantId) {
        alert(`${shirtColor} is not available in ${size}.`);
        return;
      }
      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "InitiateCheckout", {
          value: 39.99,
          currency: "USD",
          content_name: "Dream 3 Shirt",
          content_type: "product",
          content_ids: [variantId],
          num_items: 1,
        });
      }
      const checkoutUrl =
        `${SHOPIFY_STORE_URL}/cart/add?id=${variantId}` +
        `&quantity=1` +
        `&properties[Design Type]=${encodeURIComponent("Dream 3")}` +
        `&properties[Dream 3 Design URL]=${encodeURIComponent(designUrl)}` +
        `&properties[Dream 3 Product]=${encodeURIComponent("Shirt")}` +
        `&properties[Dream 3 Size]=${encodeURIComponent(size)}` +
        `&properties[Dream 3 Color]=${encodeURIComponent(shirtColor)}` +
        `&return_to=/checkout`;
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error("MAKE POSTER FAILED:", error);
      alert(error instanceof Error ? error.message : "Failed to create design.");
    } finally {
      setIsMakingDesign(false);
    }
  }
  function ColorPicker() {
    const COLOR_SWATCHES: Record<ShirtColor, string> = {
      White: "#f5f5f0",
      Black: "#111111",
      "Blue Spruce": "#2f4f4f",
      "True Navy": "#3d5774ff",
      Orchid: "#D8BFD8",
    };
    const COLOR_ORDER: ShirtColor[] = [
      "Black",
      "True Navy",
      "White",
      "Blue Spruce",
      "Orchid",
    ];
    return (
      <div className="grid grid-cols-5 gap-2">
        {COLOR_ORDER.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => {
              setShirtColor(color);
              setPreparedDesignBlob(null);
              setPrepareDesignPromise(null);
            }}
            title={color}
            style={{ backgroundColor: COLOR_SWATCHES[color] }}
            className={`h-12 border-2 transition active:scale-[0.97] ${
              shirtColor === color
                ? "border-red-600"
                : "border-white/20 hover:border-white/50"
            }`}
          />
        ))}
      </div>
    );
  }
  function SizePicker() {
    const SIZE_ORDER: ShirtSize[] = ["S", "M", "L", "XL", "2XL"];
    return (
      <div className="grid grid-cols-5 gap-2">
        {SIZE_ORDER.map((size) => {
          const isAvailable = SHIRT_COLORS[shirtColor].sizes.includes(
            size as never
          );
          return (
            <button
              key={size}
              type="button"
              disabled={!isAvailable || isMakingDesign}
              onClick={() => {
                setShirtSize(size);
                setSizeChosen(true);
              }}
              className={`h-12 text-sm font-black transition active:scale-[0.97] ${
                shirtSize === size && (sizeChosen || step === 6)
                  ? "bg-red-600 text-white"
                  : "bg-white/10 text-white hover:bg-white/15"
              } ${
                !isAvailable
                  ? "cursor-not-allowed opacity-30"
                  : ""
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>
    );
  }
  const displaySlots = useMemo(() => {
    const safeSlots = slots.slice(0, 3);
    while (safeSlots.length < 3) {
      safeSlots.push(null);
    }
    return safeSlots.map((car, realIndex) => ({
      car,
      realIndex,
    }));
  }, [slots]);
  function renderDream3Design(exportMode = false) {
    const borderColor = gridColor(shirtColor);
    // NEW: slots are only tappable in the full editor (step 6)
    const interactive = !exportMode && step === 6;
    return (
      <div
        className={`relative w-full overflow-hidden transition-transform duration-300 ${
          exportMode ? "h-full" : "aspect-[4494/5097]"
        }`}
      >
        <img
          src={SHIRT_COLORS[shirtColor].front}
          alt="Front of Dream 3 shirt"
          crossOrigin="anonymous"
          className="pointer-events-none absolute inset-0 h-full w-full scale-150 object-contain"
        />
        <div
          className="absolute"
          style={{
            top: "33%", //32
            left: "27%", //28
            width: "46%", //43
          }}
        >
          <div className="pointer-events-none absolute bottom-full left-0 z-20 flex w-full justify-center pb-[1%]">
            <img
              src="/dream3black11.webp"
              alt="Dream 3"
              crossOrigin="anonymous"
              className="pointer-events-none relative z-20 h-auto w-full translate-y-[66%] scale-[1.22] object-contain"
            />
          </div>
          <div className="relative z-10 grid grid-cols-3 gap-0">
            {displaySlots.map(({ car, realIndex }, index) => {
              const type = car ? classFromPrice(car.price) : "P";
              return (
                <button
                  key={`preview-slot-${realIndex}`}
                  type="button"
                  onClick={interactive ? () => selectSlot(realIndex) : undefined}
                  style={{
                    backgroundColor: "transparent",
                    borderColor,
                  }}
                  className="aspect-square overflow-hidden p-0 transition"
                >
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
                      {!exportMode && deleteReadySlot === index && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                          <span className="text-[42px] font-black text-red-500">
                            ✕
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-[clamp(8px,2vw,14px)] font-black"
                      style={{ color: borderColor + "66" }}>
                      Empty
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
  function Dream3ExportDesign({
    exportMode = false,
    title = "Dream 3",
  }: {
    exportMode?: boolean;
    title?: string;
  }) {
    const exportGridColor = gridColor(shirtColor);
    return (
      <div
        className={`relative w-full ${
          exportMode ? "h-full" : "aspect-[4494/5097]"
        }`}
        style={{
          color: exportGridColor,
          backgroundColor: "transparent",
        }}
      >
        {exportMode && title === "Dream 3" && (
          <>
            <div className="absolute left-0 top-0 h-[1px] w-[1px] bg-white/5" />
            <div className="absolute right-0 top-0 h-[1px] w-[1px] bg-white/5" />
            <div className="absolute bottom-0 left-0 h-[1px] w-[1px] bg-white/5" />
            <div className="absolute bottom-0 right-0 h-[1px] w-[1px] bg-white/5" />
          </>
        )}
        <div
          className="absolute"
          style={{
            top: title === "My Dream 3" ? "44%" : "25%",
            left: "5%",
            width: "90%",
          }}
        >
          <div className="absolute bottom-full left-0 flex w-full justify-center pb-[1%]">
            <img
              src="/dream3black11.webp"
              alt="Dream 3"
              crossOrigin="anonymous"
              decoding="sync"
              loading="eager"
              className="pointer-events-none relative z-20 h-auto w-full translate-y-[66%] scale-[1.22] object-contain"
            />
          </div>
          <div className="relative z-10 grid grid-cols-3 gap-0">
            {displaySlots.map(({ car, realIndex }) => {
              return (
                <button
                  key={`export-slot-${realIndex}`}
                  type="button"
                  onClick={exportMode ? undefined : () => selectSlot(realIndex)}
                  className="aspect-square overflow-hidden p-0 transition"
                  style={{
                    backgroundColor:
                      title === "My Dream 3"
                        ? shareBackgroundColor(shirtColor)
                        : "transparent",
                  }}
                >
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
                      style={{ color: exportGridColor + "66" }}
                    >
                      Empty
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
  // The original search section, now shared by the guided flow and the full editor.
  // `wizard` swaps the heading for the current question.
  function renderSearchPanel(wizard: boolean) {
    return (
          <div
            ref={searchSectionRef}
            className="min-w-0 overflow-hidden border border-white/10 bg-white/[0.04] p-4"
          >
            <div className="mb-4">
              <h1
                key={wizard ? step : "editor"}
                className={`font-black tracking-tight ${
                  wizard
                    ? "text-[clamp(1.1rem,5.2vw,2.5rem)] whitespace-nowrap"
                    : "text-2xl sm:text-3xl whitespace-nowrap"
                }`}
                style={wizard ? { animation: "fadeUp .4s ease both" } : undefined}
              >
                {wizard ? WIZARD_QUESTIONS[step] : "Select Your 3 Dream Cars"}
              </h1>
            </div>
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedBrand(null);
              }}
              placeholder="Search all cars..."
              className="w-full border border-white/10 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/40"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
                {/* LEFT — FEATURED */}
                <button
                  onClick={() => {
                    setQuery("");
                    setSelectedBrand(null);
                    setSearchView("featured");
                  }}
                  className={`py-3 text-sm font-black transition ${
                    searchView === "featured"
                      ? "bg-red-600 text-white"
                      : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  Featured
                </button>

                {/* RIGHT — BRANDS */}
                <button
                  onClick={() => {
                    setQuery("");
                    setSelectedBrand(null);
                    setSearchView("brands");
                  }}
                  className={`py-3 text-sm font-black transition ${
                    searchView === "brands"
                      ? "bg-red-600 text-white"
                      : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  Brands
                </button>
              </div>
            <div
              ref={searchResultsScrollRef}
              className="mt-4 h-[360px] overflow-y-auto pr-1 sm:h-[60vh]"
            >
              {query.trim() ? (
                <div className="space-y-2">
                  {searchResults.length === 0 ? (
                    <div className="flex h-[260px] items-center justify-center border border-white/10 bg-white/[0.04] text-center text-sm font-black text-white/40">
                      No cars found
                    </div>
                  ) : (
                    searchResults.map((car) => (
                    <button
                      key={car.id}
                      onClick={() => addCarToTargetSlot(car)}
                      style={{
                        backgroundColor: classTint(classFromPrice(car.price)),
                      }}
                      className="flex min-w-0 w-full max-w-full items-center gap-3 overflow-hidden border border-black/20 p-3 text-left text-black transition hover:brightness-95"
                    >
                      <img
                        src={car.image}
                        alt={car.model}
                        crossOrigin="anonymous"
                        decoding="sync"
                        loading="eager"
                        className="h-14 w-24 shrink-0 object-contain"
                      />
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="line-clamp-2 font-black leading-tight">
                          {car.model}
                        </div>
                        <div className="text-sm text-black/60">
                          ♠{car.price.toLocaleString()}
                        </div>
                      </div>
                    </button>
                  ))
                )}
                </div>
              ) : selectedBrand ? (
                <div>
                  <button
                    onClick={() => setSelectedBrand(null)}
                    className="mb-4 border border-white/10 bg-white/10 px-4 py-2 text-sm font-black text-white transition hover:bg-white/15"
                  >
                    ← Back to Brands
                  </button>
                  <h2 className="mb-3 text-xl font-black">{selectedBrand}</h2>
                  <div className="space-y-2">
                    {brandCars.map((car) => (
                      <button
                        key={car.id}
                        onClick={() => addCarToTargetSlot(car)}
                        style={{
                          backgroundColor: classTint(classFromPrice(car.price)),
                        }}
                        className="flex min-w-0 w-full max-w-full items-center gap-3 overflow-hidden border border-black/20 p-3 text-left text-black transition hover:brightness-95"
                      >
                        <img
                          src={car.image}
                          alt={car.model}
                          crossOrigin="anonymous"
                          decoding="sync"
                          loading="eager"
                          className="h-14 w-24 shrink-0 object-contain"
                        />
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <div className="line-clamp-2 font-black leading-tight">{car.model}</div>
                          <div className="text-sm text-black/60">
                            ♠{car.price.toLocaleString()}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchView === "featured" ? (
                <div>
                  <h2 className="mb-3 text-xl font-black">Featured Cars</h2>
                  <div className="space-y-2">
                    {featuredCarsList.map((car) => (
                      <button
                        key={car.id}
                        onClick={() => addCarToTargetSlot(car)}
                        style={{
                          backgroundColor: classTint(classFromPrice(car.price)),
                        }}
                        className="flex min-w-0 w-full max-w-full items-center gap-3 overflow-hidden border border-black/20 p-3 text-left text-black transition hover:brightness-95"
                      >
                        <img
                          src={car.image}
                          alt={car.model}
                          crossOrigin="anonymous"
                          decoding="sync"
                          loading="eager"
                          className="h-14 w-24 shrink-0 object-contain"
                        />
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <div className="line-clamp-2 font-black leading-tight">
                            {car.model}
                          </div>
                          <div className="text-sm text-black/60">
                            ♠{car.price.toLocaleString()}
                          </div>
                        </div>
                      </button>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          setFeaturedSeed((s) => s + 1);
                          requestAnimationFrame(() => {
                            requestAnimationFrame(() => {
                              (
                                searchSectionRef.current?.querySelector(
                                  ".overflow-y-auto"
                                ) as HTMLDivElement | null
                              )?.scrollTo({
                                top: 0,
                                behavior: "smooth",
                              });
                            });
                          });
                        }}
                        className="mt-3 w-full bg-white/10 py-3 text-sm font-black text-white transition hover:bg-white/15"
                      >
                        Show 100 More Cars
                      </button>
                    </div>
              ) : (
                <div>
                  <h2 className="mb-3 text-xl font-black">Choose a Brand</h2>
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
                </div>
              )}
             </div>
          </div>
    );
  }
  // NEW: progress dots for the guided flow
  function renderProgressDots() {
    return (
      <div className="mb-6 flex items-center justify-center gap-2">
        {WIZARD_QUESTIONS.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === step
                ? "w-8 bg-red-600"
                : i < step
                ? "w-4 bg-white/70"
                : "w-4 bg-white/15"
            }`}
          />
        ))}
      </div>
    );
  }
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
      <header className="mx-auto mb-5 w-full max-w-7xl border-b border-white/10 pb-4">
        <img
          src="/carsceneapparel.webp"
          alt="CarScene"
          className="mx-auto h-auto w-full object-contain"
        />
      </header>

      {/* ================= GUIDED FLOW: QUESTIONS 1-3 (CARS) ================= */}
      {step <= 2 && (
        <section className="mx-auto w-full max-w-3xl">
          {renderProgressDots()}
          {renderSearchPanel(true)}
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

      {/* ================= QUESTION 4: COLOR ================= */}
      {step === 3 && (
        <section className="mx-auto w-full max-w-[540px]">
          {renderProgressDots()}
          <h1
            className="mb-5 text-center font-black tracking-tight text-[clamp(1.1rem,5.2vw,2.5rem)] whitespace-nowrap"
            style={{ animation: "fadeUp .4s ease both" }}
          >
            {WIZARD_QUESTIONS[3]}
          </h1>
          <ColorPicker />
          <p className="mt-2 text-center text-sm font-black text-white/60">{shirtColor}</p>
          <button
            onClick={() => setStep(4)}
            className="mt-5 w-full bg-red-600 py-4 text-sm font-black text-white transition hover:bg-red-700 active:scale-[0.97]"
          >
            Continue
          </button>
          <button
            onClick={() => setStep(2)}
            className="mx-auto mt-4 block text-sm font-black text-white/50 hover:text-white"
          >
            ← Back
          </button>
        </section>
      )}

      {/* ================= QUESTION 5: SIZE ================= */}
      {step === 4 && (
        <section className="mx-auto w-full max-w-[540px]">
          {renderProgressDots()}
          <h1
            className="mb-5 text-center font-black tracking-tight text-[clamp(1.1rem,5.2vw,2.5rem)] whitespace-nowrap"
            style={{ animation: "fadeUp .4s ease both" }}
          >
            {WIZARD_QUESTIONS[4]}
          </h1>
          <SizePicker />
          <button
            disabled={!sizeChosen}
            onClick={() => setStep(5)}
            className="mt-5 w-full bg-red-600 py-4 text-sm font-black text-white transition hover:bg-red-700 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            {sizeChosen ? "Unbox My Shirt" : "Pick a size"}
          </button>
          <button
            onClick={() => setStep(3)}
            className="mx-auto mt-4 block text-sm font-black text-white/50 hover:text-white"
          >
            ← Back
          </button>
        </section>
      )}

      {/* ================= UNBOXING: COUNTDOWN 3-2-1 + REVEAL ================= */}
      {step === 5 && (
        <section className="mx-auto w-full max-w-[540px] text-center">
          <div className="relative mx-auto mt-6 flex h-[420px] w-full items-end justify-center sm:h-[480px]">
            {unboxPhase === "countdown" && (
              <div
                key={countdown}
                className="absolute left-1/2 top-0 z-30 -translate-x-1/2 text-[120px] font-black leading-none text-red-600"
                style={{ animation: "pop .6s ease both" }}
              >
                {countdown}
              </div>
            )}
            {/* Shirt rises out of the box */}
            {unboxPhase !== "countdown" && (
              <div
                className="absolute bottom-0 left-1/2 z-10 w-[88%] -translate-x-1/2"
                style={{ animation: "shirtRise 1.4s cubic-bezier(.2,.8,.2,1) .35s both" }}
              >
                {renderDream3Design(false)}
              </div>
            )}
            {/* Box */}
            <div
              className="relative z-20 h-[170px] w-[78%]"
              style={{
                perspective: "900px",
                animation:
                  unboxPhase === "countdown"
                    ? `shake ${countdown === 1 ? ".35s" : ".6s"} ease-in-out infinite`
                    : unboxPhase === "done"
                    ? "boxFall .8s ease forwards"
                    : undefined,
              }}
            >
              <div
                className="absolute -top-5 left-[-2%] z-30 flex h-10 w-[104%] items-center justify-center border-2 border-[#8a6a3d] bg-[#b88a4f] text-xs font-black tracking-wide text-[#3a2a12]"
                style={{
                  transformOrigin: "top center",
                  transformStyle: "preserve-3d",
                  animation: unboxPhase !== "countdown" ? "lidOpen .8s ease-out forwards" : undefined,
                }}
              >
                CARSCENE
              </div>
              <div className="absolute inset-x-0 bottom-0 top-3 z-20 flex flex-col items-center justify-center border-2 border-[#8a6a3d] bg-[#c99a5b]">
                <div className="absolute left-1/2 top-0 h-full w-10 -translate-x-1/2 bg-[#a9793a]/40" />
                <span className="relative bg-black px-4 py-2 text-sm font-black text-white">
                  Dream 3
                </span>
              </div>
            </div>
            {/* Confetti */}
            {unboxPhase !== "countdown" &&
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
          {unboxPhase === "done" && (
            <div className="mt-4" style={{ animation: "fadeUp .5s ease both" }}>
              <h2 className="text-2xl font-black">Your Dream 3 is ready.</h2>
              <p className="mt-1 text-sm font-bold text-white/55">
                {slots.map((car) => car?.model).join(" • ")}
              </p>
              <button
                onClick={() => {
                  if (!allSlotsFilled || isMakingDesign) return;
                  makePoster(shirtSize);
                }}
                disabled={!allSlotsFilled || isMakingDesign}
                className={`mt-5 w-full py-4 text-sm font-black text-white transition active:scale-[0.97] ${
                  isMakingDesign ? "bg-red-700" : "bg-red-600 hover:bg-red-700 animate-pulse"
                }`}
              >
                {isMakingDesign
                  ? "Preparing Checkout..."
                  : `Checkout • ${shirtSize} • ${
                      shirtColor === "True Navy" ? "Navy" : shirtColor
                    }`}
              </button>
              <div className="mt-3 rounded-sm bg-white/5 py-2 text-xs font-bold text-white/45">
                $39.99 • Free Shipping
              </div>
              <button
                onClick={() => {
                  setStep(6);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="mt-3 w-full bg-white/10 py-4 text-sm font-black text-white transition hover:bg-white/15 active:scale-[0.97]"
              >
                Edit My Design
              </button>
            </div>
          )}
        </section>
      )}

      {/* ================= FULL EDITOR (your original page layout) ================= */}
      {step === 6 && (
      <div className="mx-auto grid w-full max-w-7xl gap-6 md:grid-cols-[420px_minmax(0,1fr)] md:gap-8">
        <section className="order-2 min-w-0 overflow-hidden">
        <div
          ref={instructionsRef}
          className="mx-auto mb-4 w-full max-w-[540px] text-center"
        >
          <p className="text-sm font-bold text-white/55">
            Tap any car to replace it
          </p>
        </div>
            <div className="mx-auto mb-4 w-full max-w-[540px] overflow-hidden">
              <div ref={posterRef} className="relative overflow-hidden">
                {renderDream3Design(false)}
              </div>
            </div>
        <div className="mx-auto mb-2 grid w-full max-w-[540px] gap-4">
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={shuffleCarOrder}
              disabled={!allSlotsFilled}
              className="bg-white/10 px-5 py-4 text-sm font-black text-white transition hover:bg-white/15 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Shuffle
            </button>
            <button
              onClick={() => {
                if (allSlotsFilled) {
                  setShowRestartConfirm(true);
                  return;
                }
                setSelectedSlot(null);
                setSelectedBrand(null);
                setQuery("");
                setSearchView("featured");
                searchSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="bg-red-600 px-5 py-4 text-sm font-black text-white transition hover:bg-red-700 active:scale-[0.97]"
            >
              Add Car
            </button>
            <button
              onClick={restartDream3}
              className="bg-white/10 px-5 py-4 text-sm font-black text-white transition hover:bg-white/15 active:scale-[0.97]"
            >
              Restart
            </button>
          </div>
        </div>
        <div className="mx-auto mb-2 grid w-full max-w-[540px] gap-4">
          <button
            onClick={() => {
              if (!allSlotsFilled || isMakingDesign) return;
              makePoster(shirtSize);
            }}
            disabled={!allSlotsFilled || isMakingDesign}
            className={`w-full py-4 text-sm font-black transition active:scale-[0.97] ${
              isMakingDesign
                ? "bg-red-700 text-white"
                : allSlotsFilled
                ? "bg-red-600 text-white hover:bg-red-700 animate-pulse"
                : "cursor-not-allowed bg-white/10 text-white"
            }`}
          >
            {!allSlotsFilled
              ? "Fill all 3 slots"
              : isMakingDesign
              ? "Preparing Checkout..."
              : `Checkout • ${shirtSize} • ${
                  shirtColor === "True Navy" ? "Navy" : shirtColor
                }`}
          </button>
        </div>
        <div className="mx-auto mb-4 w-full max-w-[540px]">
          <div className="grid gap-2">
            <SizePicker />
            <ColorPicker />
          </div>
          <div className="mt-4 rounded-sm bg-white/5 py-2 text-center text-xs font-bold text-white/45">
             $39.99 • Free Shipping
          </div>
        </div>
        <div className="mx-auto mb-4 grid w-full max-w-[540px] gap-2">
          {displaySlots.map(({ car, realIndex }, index) => (
            <button
              key={index}
              type="button"
              onClick={() => selectSlot(realIndex)}
              style={
                car
                  ? {
                      backgroundColor: classTint(classFromPrice(car.price)),
                      color: "black",
                    }
                  : undefined
              }
              className={`w-full px-4 py-3 text-left text-sm font-black transition ${
                car
                  ? "hover:brightness-95"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
            >
              {car ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate">{car.model}</span>
                  <span className="shrink-0 bg-black/10 px-3 py-1 text-xs font-black text-black/70">
                    Replace
                  </span>
                </div>
              ) : (
                "Select a Car"
              )}
            </button>
          ))}
        </div>
        <div className="mx-auto mb-4 w-full max-w-[540px]">
          <div className="relative flex min-h-[260px] flex-col overflow-hidden border border-white/10 bg-white/[0.04] p-6">
            <img
              src="/shirtman.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div className="relative z-10 flex h-full flex-1 flex-col justify-end">
              <h3 className="text-lg font-black">
                Get 10% Off Your Dream 3 Shirt
              </h3>
              <p className="mt-1 text-sm text-white">
                {emailSubmitted
                  ? "Success! Use code DREAM3 at checkout."
                  : "Enter your email and we'll display a coupon code."}
              </p>
              {!emailSubmitted && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="min-w-0 flex-1 border border-white bg-white/10 px-4 py-3 text-white placeholder:text-white/70 outline-none"
                  />
                  <button
                    onClick={submitEmail}
                    disabled={isSubmittingEmail}
                    className="bg-red-600 px-5 py-3 font-black text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {isSubmittingEmail ? "Saving..." : "Get 10% Off"}
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 rounded-sm bg-white/5 py-2 text-center text-xs font-bold text-white/45">
            100+ Orders • Opening Day: July 6, 2026
          </div>
          {/* APP DOWNLOAD */}
          <div className="mt-4 border border-white/10 bg-white/[0.04] p-4">
            <h3 className="text-lg font-black">
              Car Spotter? We Made an App.
            </h3>
            <p className="mt-1 text-sm text-white/60">
              Build your dream garage and go car spotting.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href="https://apps.apple.com/us/app/carscene-dream-garage/id6760978493"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 px-4 py-3 text-center text-sm font-black text-white transition hover:bg-white/15"
              >
                iPhone
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.carscene.app"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 px-4 py-3 text-center text-sm font-black text-white transition hover:bg-white/15"
              >
                Android
              </a>
            </div>
          </div>
        </div>
        </section>
        <section className="order-1 mx-auto w-full max-w-[700px] min-w-0 md:mx-0 md:max-w-none">
          {renderSearchPanel(false)}
        </section>
      </div>
      )}

      {showRestartConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="w-full max-w-[420px] border border-white/10 bg-[#111] p-5 text-center shadow-2xl">
            <h3 className="text-xl font-black text-white">
              Restart your Dream 3?
            </h3>
            <p className="mt-2 text-sm font-bold text-white/60">
              This will remove your 3 chosen cars and take you back to the top to select 3 cars again.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowRestartConfirm(false)}
                className="bg-white/10 py-4 text-sm font-black text-white transition hover:bg-white/15 active:scale-[0.97]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRestartConfirm(false);
                  performRestartDream3();
                }}
                className="bg-red-600 py-4 text-sm font-black text-white transition hover:bg-red-700 active:scale-[0.97]"
              >
                Restart
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="pointer-events-none fixed left-0 top-0 opacity-0">
        <div
          ref={exportRef}
          style={{
            width: "540px",
            height: "612.45px",
          }}
        >
          <Dream3ExportDesign exportMode title="Dream 3" />
        </div>
        <div
          ref={shareExportRef}
          style={{
            width: "540px",
            height: "612.45px",
          }}
        >
          <Dream3ExportDesign exportMode title="My Dream 3" />
        </div>
      </div>
    </main>
  );
}
