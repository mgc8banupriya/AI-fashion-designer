import { useEffect, useRef, useState } from "react";
import { ArrowRight, Trash2, X } from "lucide-react";
import type { FashionDesignSpec } from "./types/fashion";
import {
  EDITORIAL_COLLECTIONS,
  HERO_ATELIER_IMAGE,
  TEXTILE_LIBRARY,
  type EditorialCollectionItem,
} from "./data/atelierPresets";
import { StudioWorkbench } from "./components/StudioWorkbench";
import { GarmentCanvas } from "./components/GarmentCanvas";

const LOOKBOOK_STORAGE_KEY = "atelier_verve_lookbook_v1";

function loadSavedLookbook(): FashionDesignSpec[] {
  try {
    const raw = localStorage.getItem(LOOKBOOK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeDesign, setActiveDesign] = useState<FashionDesignSpec>(
    EDITORIAL_COLLECTIONS[0].design
  );
  const [lookbook, setLookbook] = useState<FashionDesignSpec[]>(() =>
    loadSavedLookbook()
  );
  const [lightboxItem, setLightboxItem] =
    useState<EditorialCollectionItem | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [failedCollectionIds, setFailedCollectionIds] = useState<
    Record<string, boolean>
  >({});

  const briefInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LOOKBOOK_STORAGE_KEY, JSON.stringify(lookbook));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [lookbook]);

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxItem]);

  const jumpToStudio = (focusBrief = false) => {
    const el = document.getElementById("studio");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
    if (focusBrief) {
      setTimeout(() => briefInputRef.current?.focus(), 350);
    }
  };

  const handleLoadIntoStudio = (designToLoad: FashionDesignSpec) => {
    setActiveDesign({ ...designToLoad });
    jumpToStudio(false);
  };

  const handleSaveToLookbook = (designToSave: FashionDesignSpec) => {
    setLookbook((prev) => {
      const exists = prev.some((item) => item.id === designToSave.id);
      if (exists) {
        return prev.map((item) =>
          item.id === designToSave.id ? designToSave : item
        );
      }
      return [designToSave, ...prev];
    });
  };

  const handleRemoveFromLookbook = (id: string) => {
    setLookbook((prev) => prev.filter((item) => item.id !== id));
  };

  const isCurrentSaved = lookbook.some((item) => item.id === activeDesign.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-zinc-900">
      {/* Top Bar Contract: 3 clean zones, single line */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            Atelier Verve
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
            <a
              href="#studio"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#collections"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Collections
            </a>
            <a
              href="#textiles"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Textiles
            </a>
            <a
              href="#lookbook"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lookbook
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => jumpToStudio(true)}
              className="px-4 py-2 rounded-lg bg-[#9F1239] text-white text-xs font-medium hover:bg-[#881337] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Design
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="py-12 lg:py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-stone-500 mb-4">
                  AI Fashion Design Studio
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-zinc-900 leading-[1.08] mb-5 text-balance">
                  Shape original garments from first sketch to textile spec
                </h1>
                <p className="text-base text-stone-600 leading-relaxed max-w-xl mb-8">
                  Explore outfit ideas in natural language, experiment live with
                  silhouettes, weaves, patterns, and color palettes, and inspect
                  precision tailoring blueprints built for enthusiasts and
                  designers alike.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => jumpToStudio(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#9F1239] text-white text-sm font-medium hover:bg-[#881337] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open Design Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#collections"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-stone-300 bg-white text-sm font-medium text-zinc-900 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Browse Collections
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="w-full h-full min-h-[340px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-stone-200 bg-stone-200">
                  {!heroImageFailed ? (
                    <img
                      src={HERO_ATELIER_IMAGE}
                      alt="Ivory wool-silk coat draped on a linen mannequin in a sunlit atelier"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImageFailed(true)}
                      className="w-full h-full lg:h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-stone-200 to-stone-300">
                      <span className="font-display text-2xl font-semibold text-zinc-800">
                        Atelier Verve
                      </span>
                      <span className="text-xs text-stone-600 mt-1">
                        Parisian Draping &amp; Tailoring Studio
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-Width 3-Column Discipline Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-stone-200">
              <div>
                <p className="text-xs font-mono-tabular text-stone-500 mb-1">
                  01 · AI Creative Direction
                </p>
                <p className="text-sm font-semibold text-zinc-900 mb-1">
                  Concept-to-Blueprint Synthesis
                </p>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Turn plain-English garment ideas into complete silhouettes,
                  measurements, and tailoring specs in seconds.
                </p>
              </div>
              <div>
                <p className="text-xs font-mono-tabular text-stone-500 mb-1">
                  02 · Live Material Lab
                </p>
                <p className="text-sm font-semibold text-zinc-900 mb-1">
                  8 Weaves &amp; 7 Pattern Motifs
                </p>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Swap wool melton, silk charmeuse, raw linen, pinstripes, and
                  botanical jacquards with instant visual feedback.
                </p>
              </div>
              <div>
                <p className="text-xs font-mono-tabular text-stone-500 mb-1">
                  03 · Atelier Lookbook
                </p>
                <p className="text-sm font-semibold text-zinc-900 mb-1">
                  Exportable Technical Flats
                </p>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Inspect front and back construction lines, save looks locally,
                  and export clean SVG flats or printable spec sheets.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive AI Design Studio */}
        <StudioWorkbench
          design={activeDesign}
          onChangeDesign={setActiveDesign}
          onSaveToLookbook={handleSaveToLookbook}
          isSavedInLookbook={isCurrentSaved}
          briefInputRef={briefInputRef}
        />

        {/* Editorial Collections Section */}
        <section
          id="collections"
          className="py-16 lg:py-24 border-t border-stone-200 bg-white"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-stone-500 mb-2">
                  Curated Reference Archive
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-zinc-900">
                  Editorial Looks Ready to Remix
                </h2>
              </div>
              <p className="text-sm text-stone-600 max-w-md leading-relaxed">
                Select any editorial silhouette below to inspect its photograph
                or load its interactive blueprint directly into the studio.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {EDITORIAL_COLLECTIONS.map((item) => (
                <article key={item.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="w-full aspect-[3/4] rounded-xl overflow-hidden border border-stone-200 bg-stone-100 mb-4 cursor-pointer text-left"
                  >
                    {!failedCollectionIds[item.id] ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedCollectionIds((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-stone-100">
                        <span className="font-display text-xl font-semibold text-zinc-800">
                          {item.title}
                        </span>
                        <span className="text-xs text-stone-500 mt-1">
                          {item.fabricSummary}
                        </span>
                      </div>
                    )}
                  </button>

                  <div className="text-xs text-stone-500 mb-1">
                    {item.season} · {item.subtitle}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-zinc-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-stone-600 mb-4">
                    {item.fabricSummary}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleLoadIntoStudio(item.design)}
                    className="mt-auto w-full py-2.5 px-4 rounded-xl border border-stone-300 bg-[#FAF9F6] text-xs font-medium text-zinc-900 hover:border-zinc-900 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Load into Studio
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Textile & Material Library */}
        <section
          id="textiles"
          className="py-16 lg:py-24 border-t border-stone-200 bg-[#FAF9F6]"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-stone-500 mb-2">
                  Atelier Material Library
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-zinc-900">
                  Textiles, GSM Weights &amp; Drape
                </h2>
              </div>
              <p className="text-sm text-stone-600 max-w-md leading-relaxed">
                Click any fabric swatch card to immediately apply its weave,
                composition, and sheen to your active studio garment.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TEXTILE_LIBRARY.map((tex) => {
                const isActive = activeDesign.textile.weaveType === tex.id;
                return (
                  <button
                    key={tex.id}
                    type="button"
                    onClick={() => {
                      handleLoadIntoStudio({
                        ...activeDesign,
                        textile: {
                          ...activeDesign.textile,
                          weaveType: tex.id,
                          fabricName: tex.label,
                          composition: tex.composition,
                          weightGsm: tex.typicalGsm,
                          finish: tex.finish,
                          drapeNote: tex.drape,
                        },
                      });
                    }}
                    className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? "border-[#9F1239] bg-white"
                        : "border-stone-200 bg-white hover:border-zinc-400"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
                        <span>{tex.finish}</span>
                        <span className="font-mono-tabular">
                          {tex.typicalGsm} GSM
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-zinc-900 mb-1.5">
                        {tex.label}
                      </h3>
                      <p className="text-xs text-stone-500 mb-3">
                        {tex.composition}
                      </p>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {tex.drape}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-stone-100 text-xs font-medium text-[#9F1239]">
                      {isActive ? "Currently Applied" : "Apply to Studio"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Personal Saved Lookbook */}
        <section
          id="lookbook"
          className="py-16 lg:py-24 border-t border-stone-200 bg-white"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-stone-500 mb-2">
                  Personal Archive
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-zinc-900">
                  Saved Lookbook ({lookbook.length})
                </h2>
              </div>
              <p className="text-sm text-stone-600 max-w-md leading-relaxed">
                Designs saved from the studio remain stored in your browser so
                you can revisit, refine, and compare silhouettes anytime.
              </p>
            </div>

            {lookbook.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-10 text-center">
                <p className="font-display text-2xl font-semibold text-zinc-900 mb-2">
                  Your lookbook is waiting for its first piece
                </p>
                <p className="text-sm text-stone-600 max-w-md mx-auto mb-6">
                  Generate or customize a silhouette in the studio above, then
                  click Save Look to collect it here.
                </p>
                <button
                  type="button"
                  onClick={() => jumpToStudio(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#9F1239] text-white text-sm font-medium hover:bg-[#881337] transition-colors cursor-pointer"
                >
                  Create First Design
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lookbook.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5 flex flex-col"
                  >
                    <div className="h-64 mb-4">
                      <GarmentCanvas
                        design={item}
                        viewMode="front"
                        showSeamLines={false}
                        showMeasurements={false}
                        backdrop="alabaster"
                      />
                    </div>
                    <div className="text-xs text-stone-500 mb-1">
                      {item.collectionName} · {item.season}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-zinc-900 mb-2">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-1.5 mb-4">
                      {item.palette.map((sw) => (
                        <span
                          key={sw.role}
                          className="w-5 h-5 rounded border border-black/10"
                          style={{ backgroundColor: sw.hex }}
                          title={sw.name}
                        />
                      ))}
                      <span className="text-xs text-stone-600 ml-2 truncate">
                        {item.textile.fabricName}
                      </span>
                    </div>
                    <div className="mt-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadIntoStudio(item)}
                        className="flex-1 py-2 px-4 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open in Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromLookbook(item.id)}
                        aria-label={`Remove ${item.title} from lookbook`}
                        className="p-2 rounded-xl border border-stone-300 bg-white text-stone-600 hover:text-rose-700 hover:border-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-stone-200 bg-[#FAF9F6] py-10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <span className="font-display text-base font-semibold text-zinc-900">
            Atelier Verve
          </span>
          <div className="flex items-center gap-6">
            <a href="#studio" className="hover:text-zinc-900 transition-colors">
              Studio
            </a>
            <a
              href="#collections"
              className="hover:text-zinc-900 transition-colors"
            >
              Collections
            </a>
            <a
              href="#textiles"
              className="hover:text-zinc-900 transition-colors"
            >
              Textiles
            </a>
            <a
              href="#lookbook"
              className="hover:text-zinc-900 transition-colors"
            >
              Lookbook
            </a>
          </div>
        </div>
      </footer>

      {/* Editorial Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-zinc-900 hover:bg-white shadow-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="md:col-span-7 bg-stone-100 aspect-[3/4]">
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs text-stone-500 mb-2">
                  {lightboxItem.season} · {lightboxItem.subtitle}
                </p>
                <h3 className="font-display text-3xl font-semibold text-zinc-900 mb-3">
                  {lightboxItem.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed mb-6">
                  {lightboxItem.design.editorialSummary}
                </p>
                <div className="space-y-2 text-xs text-stone-600 border-t border-stone-200 pt-4">
                  <p>
                    <span className="font-semibold text-zinc-900">Fabric: </span>
                    {lightboxItem.fabricSummary}
                  </p>
                  <p>
                    <span className="font-semibold text-zinc-900">Styling: </span>
                    {lightboxItem.design.stylingNotes.occasion}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleLoadIntoStudio(lightboxItem.design);
                  setLightboxItem(null);
                }}
                className="mt-6 w-full py-3 px-5 rounded-xl bg-[#9F1239] text-white text-sm font-medium hover:bg-[#881337] transition-colors cursor-pointer"
              >
                Customize in Studio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
