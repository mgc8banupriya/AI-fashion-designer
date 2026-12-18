import React, { useRef, useState } from "react";
import {
  Download,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  Printer,
  Layers,
  Ruler,
  Palette,
  Scissors,
  FileText,
  RefreshCw,
} from "lucide-react";
import type {
  ClosureStyle,
  ColorRole,
  DesignVariation,
  FashionDesignSpec,
  FitProfile,
  GarmentCategory,
  HemLength,
  NecklineStyle,
  PatternMotif,
  SleeveStyle,
  WeaveType,
} from "../types/fashion";
import {
  CURATED_COLOR_PRESETS,
  PATTERN_LIBRARY,
  QUICK_DESIGN_PROMPTS,
  TEXTILE_LIBRARY,
} from "../data/atelierPresets";
import { GarmentCanvas } from "./GarmentCanvas";

interface StudioWorkbenchProps {
  design: FashionDesignSpec;
  onChangeDesign: (next: FashionDesignSpec) => void;
  onSaveToLookbook: (design: FashionDesignSpec) => void;
  isSavedInLookbook: boolean;
  briefInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const CATEGORY_OPTIONS: Array<{ id: GarmentCategory; label: string }> = [
  { id: "coat", label: "Overcoat / Trench" },
  { id: "dress", label: "Evening / Day Dress" },
  { id: "blazer", label: "Tailored Blazer" },
  { id: "utility_jacket", label: "Utility Jacket" },
  { id: "jumpsuit", label: "Tailored Jumpsuit" },
  { id: "skirt_set", label: "Two-Piece Skirt Set" },
  { id: "shirt", label: "Architectural Shirt" },
  { id: "trousers", label: "Tailored Trousers" },
];

const NECKLINE_OPTIONS: Array<{ id: NecklineStyle; label: string }> = [
  { id: "notched_lapel", label: "Notched Lapel" },
  { id: "shawl_collar", label: "Shawl Collar" },
  { id: "mandarin", label: "Mandarin Stand" },
  { id: "spread_collar", label: "Spread Collar" },
  { id: "sweetheart", label: "Sweetheart Drape" },
  { id: "v_neck", label: "Tailored V-Neck" },
  { id: "crew", label: "Clean Crew" },
  { id: "turtleneck", label: "Sculpted Turtleneck" },
  { id: "asymmetrical_drape", label: "Asymmetrical Cowl" },
];

const SLEEVE_OPTIONS: Array<{ id: SleeveStyle; label: string }> = [
  { id: "tailored", label: "Set-In Tailored" },
  { id: "bishop", label: "Gathered Bishop" },
  { id: "bell", label: "Flared Bell" },
  { id: "utility_cuff", label: "Tabbed Utility Cuff" },
  { id: "kimono", label: "Draped Kimono" },
  { id: "raglan", label: "Sculpted Raglan" },
  { id: "cap", label: "Soft Cap Sleeve" },
  { id: "sleeveless", label: "Sleeveless" },
];

const HEM_OPTIONS: Array<{ id: HemLength; label: string }> = [
  { id: "cropped", label: "Cropped" },
  { id: "hip", label: "Hip Length" },
  { id: "midi", label: "Midi" },
  { id: "maxi", label: "Maxi / Full" },
  { id: "asymmetric", label: "Asymmetric" },
];

const CLOSURE_OPTIONS: Array<{ id: ClosureStyle; label: string }> = [
  { id: "double_breasted", label: "Double-Breasted" },
  { id: "single_breasted", label: "Single-Breasted" },
  { id: "wrap_belt", label: "Buckled Wrap Belt" },
  { id: "concealed_zip", label: "Concealed Zip Placket" },
  { id: "corset_lace", label: "Laced Front" },
  { id: "pullover", label: "Seamless Pullover" },
];

const FIT_OPTIONS: Array<{ id: FitProfile; label: string }> = [
  { id: "architectural_oversized", label: "Architectural Oversized" },
  { id: "tailored_structured", label: "Tailored Structured" },
  { id: "fluid_bias", label: "Fluid Bias-Cut" },
  { id: "relaxed_drape", label: "Relaxed Drape" },
  { id: "sculpted_fitted", label: "Sculpted Fitted" },
];

export const StudioWorkbench: React.FC<StudioWorkbenchProps> = ({
  design,
  onChangeDesign,
  onSaveToLookbook,
  isSavedInLookbook,
  briefInputRef,
}) => {
  const [prompt, setPrompt] = useState(
    design.promptUsed ||
      "Architectural asymmetric charcoal wool trench coat with sculptural notched lapels and brass hardware"
  );
  const [occasion, setOccasion] = useState("Editorial & Evening");
  const [season, setSeason] = useState("Autumn / Winter 2026");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingVariations, setIsLoadingVariations] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [variations, setVariations] = useState<DesignVariation[]>([]);

  const [activeTab, setActiveTab] = useState<"palette" | "silhouette" | "specs">("palette");
  const [viewMode, setViewMode] = useState<"front" | "back" | "split">("front");
  const [showSeamLines, setShowSeamLines] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [backdrop, setBackdrop] = useState<"alabaster" | "slate" | "blueprint">("alabaster");

  const svgRef = useRef<SVGSVGElement | null>(null);
  const generateAbortRef = useRef<AbortController | null>(null);
  const variationsAbortRef = useRef<AbortController | null>(null);

  const parseApiJson = async (response: Response) => {
    const rawText = await response.text();
    let parsed: Record<string, unknown> = {};
    if (rawText.trim()) {
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        throw new Error(
          response.status === 404
            ? "Design API endpoint was not found. Please ensure serverless API routes are deployed."
            : `Design service returned an unexpected response (${response.status}).`
        );
      }
    }
    if (!response.ok) {
      throw new Error(
        typeof parsed.error === "string"
          ? parsed.error
          : `Request failed with status ${response.status}.`
      );
    }
    return parsed;
  };

  const handleCancelGenerate = () => {
    if (generateAbortRef.current) {
      generateAbortRef.current.abort("user_cancelled");
      generateAbortRef.current = null;
    }
    setIsGenerating(false);
  };

  const handleGenerate = async (refineMode: boolean, overridePrompt?: string) => {
    const activePrompt = (overridePrompt ?? prompt).trim();
    if (!activePrompt) {
      setErrorMessage("Please enter a fashion design description first.");
      return;
    }

    if (generateAbortRef.current) {
      generateAbortRef.current.abort("superseded");
    }
    const controller = new AbortController();
    generateAbortRef.current = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort("timeout");
    }, 25000);

    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const response = await fetch("/api/design/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: activePrompt,
          occasion,
          season,
          currentDesign: refineMode ? design : undefined,
        }),
      });
      const data = await parseApiJson(response);
      if (data.design && typeof data.design === "object") {
        onChangeDesign(data.design as FashionDesignSpec);
        setVariations([]);
      } else {
        throw new Error("Design blueprint was missing from the response.");
      }
    } catch (err) {
      if (controller.signal.aborted) {
        if (timedOut) {
          setErrorMessage(
            "Design generation timed out after 25 seconds. Please try again."
          );
        }
        return;
      }
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to connect to the design studio."
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (generateAbortRef.current === controller) {
        generateAbortRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  const handleExploreVariations = async () => {
    if (variationsAbortRef.current) {
      variationsAbortRef.current.abort("superseded");
    }
    const controller = new AbortController();
    variationsAbortRef.current = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort("timeout");
    }, 25000);

    setErrorMessage(null);
    setIsLoadingVariations(true);
    try {
      const response = await fetch("/api/design/variations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ design }),
      });
      const data = await parseApiJson(response);
      setVariations(
        Array.isArray(data.variations)
          ? (data.variations as DesignVariation[])
          : []
      );
    } catch (err) {
      if (controller.signal.aborted) {
        if (timedOut) {
          setErrorMessage(
            "Colorway variation request timed out. Please try again."
          );
        }
        return;
      }
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to fetch colorway variations."
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (variationsAbortRef.current === controller) {
        variationsAbortRef.current = null;
        setIsLoadingVariations(false);
      }
    }
  };

  const applyVariation = (v: DesignVariation) => {
    const textileInfo = TEXTILE_LIBRARY.find((t) => t.id === v.weaveType);
    onChangeDesign({
      ...design,
      id: `look_${Date.now()}`,
      palette: v.palette,
      textile: {
        ...design.textile,
        fabricName: v.fabricName,
        weaveType: v.weaveType,
        patternMotif: v.patternMotif,
        finish: v.finish,
        weightGsm: textileInfo?.typicalGsm ?? design.textile.weightGsm,
        composition: textileInfo?.composition ?? design.textile.composition,
        drapeNote: textileInfo?.drape ?? design.textile.drapeNote,
      },
    });
  };

  const updateSwatchColor = (role: ColorRole, hex: string, name?: string) => {
    const nextPalette = design.palette.map((sw) =>
      sw.role === role
        ? { ...sw, hex: hex.toUpperCase(), name: name || hex.toUpperCase() }
        : sw
    );
    onChangeDesign({ ...design, palette: nextPalette });
  };

  const updateTextileWeave = (weaveType: WeaveType) => {
    const info = TEXTILE_LIBRARY.find((t) => t.id === weaveType);
    onChangeDesign({
      ...design,
      textile: {
        ...design.textile,
        weaveType,
        fabricName: info?.label ?? design.textile.fabricName,
        composition: info?.composition ?? design.textile.composition,
        weightGsm: info?.typicalGsm ?? design.textile.weightGsm,
        finish: info?.finish ?? design.textile.finish,
        drapeNote: info?.drape ?? design.textile.drapeNote,
      },
    });
  };

  const updatePatternMotif = (patternMotif: PatternMotif) => {
    onChangeDesign({
      ...design,
      textile: { ...design.textile, patternMotif },
    });
  };

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${design.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="studio"
      className="py-16 lg:py-24 border-t border-stone-200 bg-[#FAF9F6]"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-stone-500 mb-2">
              Interactive Design Atelier
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-zinc-900">
              Compose &amp; Customize Your Silhouette
            </h2>
          </div>
          <p className="text-sm text-stone-600 max-w-md leading-relaxed">
            Describe any garment concept in plain language, or adjust fabrics, patterns, colors, and tailoring geometry directly on the canvas.
          </p>
        </div>

        {/* AI Design Brief Composer */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 mb-10 no-print">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <label
                htmlFor="design-brief"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-600 mb-2"
              >
                Creative Design Brief
              </label>
              <textarea
                id="design-brief"
                ref={briefInputRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="Describe silhouette, fabric, colors, and mood—e.g. Sculpted midnight velvet evening coat with bell sleeves and brushed brass clasp..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm text-zinc-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#9F1239]/25 focus:border-[#9F1239] transition-colors resize-none"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="design-occasion"
                    className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-600 mb-2"
                  >
                    Occasion
                  </label>
                  <select
                    id="design-occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-[#9F1239]"
                  >
                    <option value="Editorial & Evening">Editorial &amp; Evening</option>
                    <option value="Everyday Tailoring">Everyday Tailoring</option>
                    <option value="Resort & Summer Travel">Resort &amp; Summer Travel</option>
                    <option value="Streetwear & Technical">Streetwear &amp; Technical</option>
                    <option value="Avant-Garde Runway">Avant-Garde Runway</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="design-season"
                    className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-600 mb-2"
                  >
                    Season
                  </label>
                  <select
                    id="design-season"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-[#9F1239]"
                  >
                    <option value="Autumn / Winter 2026">Autumn / Winter 2026</option>
                    <option value="Spring / Summer 2027">Spring / Summer 2027</option>
                    <option value="Resort 2027">Resort 2027</option>
                    <option value="All-Season Capsule">All-Season Capsule</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleGenerate(false)}
                  disabled={isGenerating}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#9F1239] text-white text-sm font-medium hover:bg-[#881337] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className={`w-4 h-4 ${isGenerating ? "animate-pulse" : ""}`} />
                  <span>{isGenerating ? "Drafting Design..." : "Generate Design"}</span>
                </button>
                {isGenerating ? (
                  <button
                    type="button"
                    onClick={handleCancelGenerate}
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-zinc-900 text-sm font-medium hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleGenerate(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-zinc-900 text-sm font-medium hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Refine Current</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Inspiration Prompts */}
          <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-2">
            <span className="text-xs text-stone-500 mr-1">Try an inspiration:</span>
            {QUICK_DESIGN_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setPrompt(item.prompt);
                  handleGenerate(false, item.prompt);
                }}
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-lg border border-stone-200 bg-[#FAF9F6] text-xs font-medium text-zinc-800 hover:border-zinc-400 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 px-4 py-3 rounded-xl border border-rose-200 bg-rose-50 text-sm text-rose-900"
            >
              {errorMessage}
            </div>
          )}
        </div>

        {/* Main 2-Column Studio Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Canvas Column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="bg-white border border-stone-200 rounded-2xl p-6">
              {/* Garment Header & Canvas Controls */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-1">
                    <span>{design.collectionName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{design.season}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{design.textile.weightGsm} GSM</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900 tracking-tight">
                    {design.title}
                  </h3>
                </div>

                {/* View Mode Segmented Control */}
                <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg shrink-0 no-print">
                  {(["front", "back", "split"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewMode(mode)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        viewMode === mode
                          ? "bg-white text-zinc-900 shadow-xs"
                          : "text-stone-600 hover:text-zinc-900"
                      }`}
                    >
                      {mode === "split" ? "Front + Back" : mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Garment SVG Vector Render */}
              <div className="relative w-full min-h-[460px]">
                <GarmentCanvas
                  design={design}
                  viewMode={viewMode}
                  showSeamLines={showSeamLines}
                  showMeasurements={showMeasurements}
                  backdrop={backdrop}
                  svgRef={svgRef}
                />
                {isGenerating && (
                  <div className="absolute inset-0 rounded-xl bg-[#FAF9F6]/80 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-8 h-8 rounded-full border-2 border-stone-300 border-t-[#9F1239] animate-spin mb-3" />
                    <p className="font-display text-2xl font-semibold text-zinc-900">
                      Drafting Silhouette &amp; Textile Spec
                    </p>
                    <p className="text-xs text-stone-600 mt-1 max-w-xs">
                      Synthesizing construction lines, color palette, and tailoring proportions.
                    </p>
                  </div>
                )}
              </div>

              {/* Canvas Toolbar */}
              <div className="mt-5 pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSeamLines((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showSeamLines
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Seam Lines</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMeasurements((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showMeasurements
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                    }`}
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Dimensions</span>
                  </button>
                  <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg ml-1">
                    {(
                      [
                        { id: "alabaster", label: "Paper" },
                        { id: "slate", label: "Slate" },
                        { id: "blueprint", label: "Blueprint" },
                      ] as const
                    ).map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setBackdrop(bg.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          backdrop === bg.id
                            ? "bg-white text-zinc-900 shadow-xs"
                            : "text-stone-600 hover:text-zinc-900"
                        }`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExploreVariations}
                    disabled={isLoadingVariations}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium text-zinc-900 hover:bg-stone-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>
                      {isLoadingVariations ? "Curating..." : "Explore 3 Colorways"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium text-zinc-900 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium text-zinc-900 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Pack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveToLookbook(design)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSavedInLookbook
                        ? "bg-zinc-900 text-white"
                        : "bg-[#9F1239] text-white hover:bg-[#881337]"
                    }`}
                  >
                    {isSavedInLookbook ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Save Look</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* AI Colorway & Textile Variations */}
            {variations.length > 0 && (
              <div className="bg-white border border-stone-200 rounded-2xl p-6 no-print">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-display text-xl font-semibold text-zinc-900">
                    AI Colorway &amp; Textile Variations
                  </h4>
                  <span className="text-xs text-stone-500">Click to apply</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {variations.map((v) => (
                    <button
                      key={v.variationTitle}
                      type="button"
                      onClick={() => applyVariation(v)}
                      className="text-left p-4 rounded-xl border border-stone-200 hover:border-zinc-900 bg-[#FAF9F6] hover:bg-white transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 mb-3">
                        {v.palette.map((sw) => (
                          <span
                            key={sw.role}
                            className="w-6 h-6 rounded-md border border-black/10"
                            style={{ backgroundColor: sw.hex }}
                            title={`${sw.name} (${sw.hex})`}
                          />
                        ))}
                      </div>
                      <p className="text-sm font-semibold text-zinc-900 mb-1">
                        {v.variationTitle}
                      </p>
                      <p className="text-xs text-stone-500 mb-2">
                        {v.fabricName} · {v.patternMotif.replace("_", " ")}
                      </p>
                      <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                        {v.conceptNote}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Customizer & Tech Pack Column */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6">
            {/* Segmented Tab Controls */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 rounded-xl mb-6 no-print">
              <button
                type="button"
                onClick={() => setActiveTab("palette")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === "palette"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-stone-600 hover:text-zinc-900"
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Color &amp; Fabric</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("silhouette")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === "silhouette"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-stone-600 hover:text-zinc-900"
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Silhouette</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("specs")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === "specs"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-stone-600 hover:text-zinc-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Tech Spec</span>
              </button>
            </div>

            {activeTab === "palette" && (
              <div className="space-y-6">
                {/* Color Swatches */}
                <div>
                  <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-3">
                    Garment Colorway
                  </h4>
                  <div className="space-y-3">
                    {design.palette.map((sw) => (
                      <div
                        key={sw.role}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-stone-200 bg-[#FAF9F6]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <label className="relative cursor-pointer shrink-0">
                            <input
                              type="color"
                              value={sw.hex}
                              onChange={(e) => updateSwatchColor(sw.role, e.target.value)}
                              aria-label={`Pick ${sw.role} color`}
                              className="sr-only"
                            />
                            <span
                              className="block w-9 h-9 rounded-lg border border-black/15 shadow-xs"
                              style={{ backgroundColor: sw.hex }}
                            />
                          </label>
                          <div className="min-w-0">
                            <p className="text-xs uppercase tracking-[0.08em] text-stone-500">
                              {sw.role}
                            </p>
                            <p className="text-sm font-medium text-zinc-900 truncate">
                              {sw.name}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-xs text-stone-600 shrink-0">
                          {sw.hex}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Quick Swatch Presets for Primary Color */}
                  <div className="mt-3">
                    <p className="text-xs text-stone-500 mb-2">
                      Quick primary shell swatches:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CURATED_COLOR_PRESETS.map((preset) => (
                        <button
                          key={preset.hex}
                          type="button"
                          title={preset.name}
                          onClick={() =>
                            updateSwatchColor("primary", preset.hex, preset.name)
                          }
                          className="w-7 h-7 rounded-md border border-black/15 hover:scale-105 transition-transform cursor-pointer"
                          style={{ backgroundColor: preset.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Fabric Weave Selector */}
                <div className="pt-5 border-t border-stone-100">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500">
                      Textile &amp; Weave
                    </h4>
                    <span className="text-xs font-mono-tabular text-stone-600">
                      {design.textile.weightGsm} GSM
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {TEXTILE_LIBRARY.map((tex) => (
                      <button
                        key={tex.id}
                        type="button"
                        onClick={() => updateTextileWeave(tex.id)}
                        className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                          design.textile.weaveType === tex.id
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-stone-200 bg-[#FAF9F6] text-zinc-800 hover:border-stone-300"
                        }`}
                      >
                        <div className="font-medium truncate">{tex.label}</div>
                        <div
                          className={`text-[11px] font-mono-tabular mt-0.5 ${
                            design.textile.weaveType === tex.id
                              ? "text-stone-300"
                              : "text-stone-500"
                          }`}
                        >
                          {tex.typicalGsm} GSM
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-stone-600 leading-relaxed">
                    {design.textile.composition} · {design.textile.drapeNote}
                  </p>
                </div>

                {/* Pattern Motif & Scale */}
                <div className="pt-5 border-t border-stone-100">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500">
                      Surface Pattern Motif
                    </h4>
                    <div className="flex items-center gap-1 p-0.5 bg-stone-100 rounded-md">
                      {(["fine", "medium", "bold"] as const).map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() =>
                            onChangeDesign({
                              ...design,
                              textile: { ...design.textile, patternScale: sc },
                            })
                          }
                          className={`px-2 py-1 text-[11px] font-medium rounded capitalize cursor-pointer ${
                            design.textile.patternScale === sc
                              ? "bg-white text-zinc-900 shadow-xs"
                              : "text-stone-600"
                          }`}
                        >
                          {sc}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PATTERN_LIBRARY.map((pat) => (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => updatePatternMotif(pat.id)}
                        className={`text-left px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          design.textile.patternMotif === pat.id
                            ? "border-[#9F1239] bg-[#9F1239]/5 text-[#9F1239]"
                            : "border-stone-200 bg-[#FAF9F6] text-zinc-800 hover:border-stone-300"
                        }`}
                      >
                        {pat.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "silhouette" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-1.5">
                    Garment Category
                  </label>
                  <select
                    value={design.category}
                    onChange={(e) =>
                      onChangeDesign({
                        ...design,
                        category: e.target.value as GarmentCategory,
                      })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-1.5">
                      Fit Profile
                    </label>
                    <select
                      value={design.silhouette.fit}
                      onChange={(e) =>
                        onChangeDesign({
                          ...design,
                          silhouette: {
                            ...design.silhouette,
                            fit: e.target.value as FitProfile,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900"
                    >
                      {FIT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-1.5">
                      Hem Length
                    </label>
                    <select
                      value={design.silhouette.hemLength}
                      onChange={(e) =>
                        onChangeDesign({
                          ...design,
                          silhouette: {
                            ...design.silhouette,
                            hemLength: e.target.value as HemLength,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900"
                    >
                      {HEM_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-1.5">
                      Neckline / Collar
                    </label>
                    <select
                      value={design.silhouette.neckline}
                      onChange={(e) =>
                        onChangeDesign({
                          ...design,
                          silhouette: {
                            ...design.silhouette,
                            neckline: e.target.value as NecklineStyle,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900"
                    >
                      {NECKLINE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-1.5">
                      Sleeve Architecture
                    </label>
                    <select
                      value={design.silhouette.sleeveStyle}
                      onChange={(e) =>
                        onChangeDesign({
                          ...design,
                          silhouette: {
                            ...design.silhouette,
                            sleeveStyle: e.target.value as SleeveStyle,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900"
                    >
                      {SLEEVE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-1.5">
                    Front Closure &amp; Hardware
                  </label>
                  <select
                    value={design.silhouette.closure}
                    onChange={(e) =>
                      onChangeDesign({
                        ...design,
                        silhouette: {
                          ...design.silhouette,
                          closure: e.target.value as ClosureStyle,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm text-zinc-900"
                  >
                    {CLOSURE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-2 text-xs text-stone-600">
                  <p>
                    <span className="font-semibold text-zinc-900">Waist Detail: </span>
                    {design.silhouette.waistDetail}
                  </p>
                  <p>
                    <span className="font-semibold text-zinc-900">Pocket Treatment: </span>
                    {design.silhouette.pocketStyle}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-2">
                    Editorial Concept
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {design.editorialSummary}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-2.5">
                    Tailoring &amp; Construction
                  </h4>
                  <ul className="space-y-2 text-sm text-stone-700">
                    {design.constructionDetails.map((item, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <span className="font-mono-tabular text-xs text-stone-400 mt-0.5">
                          0{index + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-2.5">
                    Styling &amp; Outfit Pairing
                  </h4>
                  <dl className="space-y-2 text-xs text-stone-700">
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500 shrink-0">Footwear</dt>
                      <dd className="text-right font-medium text-zinc-900">
                        {design.stylingNotes.footwear}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500 shrink-0">Accessories</dt>
                      <dd className="text-right font-medium text-zinc-900">
                        {design.stylingNotes.accessories}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500 shrink-0">Layering</dt>
                      <dd className="text-right font-medium text-zinc-900">
                        {design.stylingNotes.layering}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-stone-500 shrink-0">Occasion</dt>
                      <dd className="text-right font-medium text-zinc-900">
                        {design.stylingNotes.occasion}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-semibold tracking-[0.08em] uppercase text-stone-500 mb-2.5">
                    Pattern &amp; Measurements
                  </h4>
                  <div className="grid grid-cols-5 gap-2 mb-3">
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-center">
                      <div className="text-[11px] text-stone-500">Chest</div>
                      <div className="font-mono-tabular text-sm font-semibold text-zinc-900">
                        {design.measurements.chestCm}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-center">
                      <div className="text-[11px] text-stone-500">Waist</div>
                      <div className="font-mono-tabular text-sm font-semibold text-zinc-900">
                        {design.measurements.waistCm}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-center">
                      <div className="text-[11px] text-stone-500">Length</div>
                      <div className="font-mono-tabular text-sm font-semibold text-zinc-900">
                        {design.measurements.lengthCm}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-center">
                      <div className="text-[11px] text-stone-500">Sleeve</div>
                      <div className="font-mono-tabular text-sm font-semibold text-zinc-900">
                        {design.measurements.sleeveCm}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200 text-center">
                      <div className="text-[11px] text-stone-500">Fabric</div>
                      <div className="font-mono-tabular text-sm font-semibold text-zinc-900">
                        {design.measurements.yardageMeters}m
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {design.patternDraftingNotes}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
