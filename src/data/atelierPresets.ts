import type {
  FashionDesignSpec,
  PatternMotif,
  WeaveType,
} from "../types/fashion";

export const HERO_ATELIER_IMAGE =
  "/src/assets/images/hero_atelier_draping_1797565829597.jpg";

export interface EditorialCollectionItem {
  id: string;
  title: string;
  subtitle: string;
  season: string;
  fabricSummary: string;
  imageUrl: string;
  design: FashionDesignSpec;
}

export const TEXTILE_LIBRARY: Array<{
  id: WeaveType;
  label: string;
  typicalGsm: number;
  composition: string;
  drape: string;
  finish: string;
}> = [
  {
    id: "wool_melton",
    label: "Virgin Wool Melton",
    typicalGsm: 440,
    composition: "90% Virgin Wool, 10% Cashmere",
    drape: "Architectural structure that holds sculptural lapels and clean hems.",
    finish: "Dense brushed matte nap",
  },
  {
    id: "silk_charmeuse",
    label: "Silk Charmeuse",
    typicalGsm: 95,
    composition: "100% Mulberry Silk",
    drape: "Liquid bias-cut movement that skims curves with luminous sheen.",
    finish: "Lustrous satin face, crepe back",
  },
  {
    id: "raw_linen",
    label: "Belgian Raw Linen",
    typicalGsm: 230,
    composition: "100% Organic Flax Linen",
    drape: "Crisp relaxed drape that softens gracefully with natural slub texture.",
    finish: "Breathable dry tactile weave",
  },
  {
    id: "selvedge_denim",
    label: "Japanese Selvedge Denim",
    typicalGsm: 380,
    composition: "100% Ring-Spun Cotton",
    drape: "Structured diagonal twill capable of sharp contrast topstitching.",
    finish: "Unwashed raw indigo twill",
  },
  {
    id: "technical_ripstop",
    label: "Technical Ripstop Nylon",
    typicalGsm: 165,
    composition: "88% Recycled Polyamide, 12% Elastane",
    drape: "Lightweight, wind-resistant shell ideal for articulated utility cuts.",
    finish: "Matte water-repellent grid weave",
  },
  {
    id: "cashmere_knit",
    label: "Fine Ribbed Cashmere",
    typicalGsm: 280,
    composition: "100% Grade-A Inner Mongolian Cashmere",
    drape: "Soft contour-hugging elasticity with warm vertical rib lines.",
    finish: "Combed cloud-soft knit",
  },
  {
    id: "organza_sheer",
    label: "Silk Organza",
    typicalGsm: 48,
    composition: "100% Twisted Silk Filament",
    drape: "Translucent floating volume suited to dramatic sleeves and overlays.",
    finish: "Crisp translucent glass sheen",
  },
  {
    id: "crushed_velvet",
    label: "Silk-Blend Velvet",
    typicalGsm: 310,
    composition: "82% Viscose, 18% Silk Pile",
    drape: "Opulent heavy fall that captures deep directional highlights.",
    finish: "Plush directional pile",
  },
];

export const PATTERN_LIBRARY: Array<{
  id: PatternMotif;
  label: string;
  description: string;
}> = [
  { id: "solid", label: "Pure Solid", description: "Uninterrupted focus on seam architecture and texture" },
  { id: "pinstripe", label: "Chalk Pinstripe", description: "Elongating vertical Savile Row tailoring stripes" },
  { id: "houndstooth", label: "Classic Houndstooth", description: "Broken-check heritage motif with sharp geometry" },
  { id: "tartan_plaid", label: "Bias Plaid", description: "Cross-woven check balancing primary and accent tones" },
  { id: "botanical_jacquard", label: "Botanical Jacquard", description: "Woven organic foliage tonal relief" },
  { id: "geometric_chevron", label: "Atelier Chevron", description: "Architectural herringbone and chevron rhythm" },
  { id: "atelier_dot", label: "Micro Dot", description: "Subtle spaced dot motif for fluid shirting and silk" },
];

export const CURATED_COLOR_PRESETS: Array<{ name: string; hex: string }> = [
  { name: "Alabaster Ivory", hex: "#EAE5DC" },
  { name: "Charcoal Wool", hex: "#2A2B2E" },
  { name: "Obsidian Ink", hex: "#141416" },
  { name: "Champagne Silk", hex: "#DFCBB2" },
  { name: "Olive Ripstop", hex: "#4D5645" },
  { name: "Atelier Crimson", hex: "#9F1239" },
  { name: "Midnight Cobalt", hex: "#1E3A5F" },
  { name: "Warm Camel", hex: "#B98E62" },
  { name: "Moss Sage", hex: "#768270" },
  { name: "Burnished Brass", hex: "#B58D4C" },
  { name: "Gunmetal Steel", hex: "#525760" },
  { name: "Porcelain Chalk", hex: "#F5F3EE" },
];

export const QUICK_DESIGN_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: "Asymmetric Charcoal Trench",
    prompt:
      "Architectural asymmetric charcoal wool trench coat with sculptural notched lapels, belted waist, and concealed brass hardware",
  },
  {
    label: "Champagne Bias Silk Gown",
    prompt:
      "Fluid champagne silk charmeuse evening gown cut on the bias with pleated sweetheart bodice and cascading maxi drape",
  },
  {
    label: "Ecru Linen Resort Suit",
    prompt:
      "Relaxed double-breasted ecru Belgian linen blazer with horn buttons and crisp patch pockets for Mediterranean summer",
  },
  {
    label: "Olive Technical Utility Jacket",
    prompt:
      "Articulated matte olive ripstop field jacket with mandarin stand collar, concealed zip placket, and bellows utility pockets",
  },
  {
    label: "Pinstripe Evening Jumpsuit",
    prompt:
      "Tailored midnight navy chalk-pinstripe jumpsuit with shawl collar, sculpted waist belt, and wide-leg drape",
  },
];

export const EDITORIAL_COLLECTIONS: EditorialCollectionItem[] = [
  {
    id: "col-avant-garde-coat",
    title: "Sculptural Asymmetric Trench",
    subtitle: "Architectural Wool Outerwear",
    season: "Autumn / Winter 2026",
    fabricSummary: "Charcoal Virgin Wool Melton · 460 GSM",
    imageUrl: "/src/assets/images/editorial_avant_garde_coat_1797565829513.jpg",
    design: {
      id: "preset_asymmetric_coat",
      title: "Sculptural Asymmetric Trench",
      collectionName: "Monolith Tailoring",
      season: "Autumn / Winter 2026",
      editorialSummary:
        "An architectural overcoat defined by oversized notched lapels, a diagonal wrap closure, and an asymmetric calf-grazing hem. Cut from dense charcoal wool melton to hold crisp geometric volume in motion.",
      category: "coat",
      silhouette: {
        fit: "tailored_structured",
        hemLength: "asymmetric",
        neckline: "notched_lapel",
        sleeveStyle: "tailored",
        closure: "wrap_belt",
        waistDetail: "Self-fabric buckled waist cinch with asymmetric storm flap",
        pocketStyle: "Angled welt pockets with reinforced bar-tack corners",
      },
      palette: [
        { name: "Charcoal Slate", hex: "#2E3033", role: "primary" },
        { name: "Graphite Shadow", hex: "#45484D", role: "secondary" },
        { name: "Oxblood Lining", hex: "#7A2032", role: "accent" },
        { name: "Antique Brass", hex: "#B08D57", role: "hardware" },
      ],
      textile: {
        fabricName: "Double-Faced Virgin Wool Melton",
        composition: "90% Virgin Wool, 10% Cashmere",
        weightGsm: 460,
        weaveType: "wool_melton",
        finish: "Dense brushed matte nap with clean raw-edge seams",
        drapeNote: "Holds sharp lapel geometry while sweeping cleanly below the knee.",
        patternMotif: "solid",
        patternScale: "medium",
      },
      constructionDetails: [
        "Oversized peak-notched lapel with hand-padded canvas interlining",
        "Asymmetric diagonal front wrap anchored by a single brass collar button",
        "Two-piece tailored sleeve with buckled cuff tabs",
        "Half-lined interior in oxblood silk twill with French-bound seams",
      ],
      stylingNotes: {
        footwear: "Pointed black calfskin ankle boots with sculpted heel",
        accessories: "Minimalist brushed gold hoop earrings and leather clutch",
        layering: "Layer over cigarette wool trousers and fine merino knit",
        occasion: "Gallery openings, winter city tailoring, evening arrivals",
      },
      measurements: {
        chestCm: 104,
        waistCm: 84,
        lengthCm: 118,
        sleeveCm: 62,
        yardageMeters: 3.4,
      },
      patternDraftingNotes:
        "Draft the left front panel 14cm past center front for the diagonal wrap; interface the entire lapel roll line with medium horsehair canvas.",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  },
  {
    id: "col-silk-evening",
    title: "Bias-Cut Champagne Gown",
    subtitle: "Liquid Silk Eveningwear",
    season: "Resort / Gala 2027",
    fabricSummary: "Champagne Silk Charmeuse · 95 GSM",
    imageUrl: "/src/assets/images/editorial_silk_evening_1797565829878.jpg",
    design: {
      id: "preset_silk_evening",
      title: "Bias-Cut Champagne Gown",
      collectionName: "Lumière Drape",
      season: "Resort / Gala 2027",
      editorialSummary:
        "A floor-sweeping evening silhouette cut on a true 45-degree bias for fluid, sculptural movement. Hand-pleated cross-over bodice bands frame the collarbone before releasing into a luminous champagne skirt.",
      category: "dress",
      silhouette: {
        fit: "fluid_bias",
        hemLength: "maxi",
        neckline: "sweetheart",
        sleeveStyle: "sleeveless",
        closure: "concealed_zip",
        waistDetail: "Crisscrossed ruched empire waist band",
        pocketStyle: "Seamless bias side drape",
      },
      palette: [
        { name: "Warm Champagne", hex: "#E4D1B8", role: "primary" },
        { name: "Alabaster Mist", hex: "#F3EAE0", role: "secondary" },
        { name: "Burnished Rose", hex: "#A87C6F", role: "accent" },
        { name: "Pearl Silk Zip", hex: "#D6C5B3", role: "hardware" },
      ],
      textile: {
        fabricName: "Heavyweight Mulberry Silk Charmeuse",
        composition: "100% 30-Momme Mulberry Silk",
        weightGsm: 95,
        weaveType: "silk_charmeuse",
        finish: "Lustrous liquid satin exterior with matte crepe interior",
        drapeNote: "Clings lightly at the waist and cascades into soft vertical ripples.",
        patternMotif: "solid",
        patternScale: "fine",
      },
      constructionDetails: [
        "12 hand-pinned bias pleats across the sculpted wrap bodice",
        "True 45-degree bias skirt panels with baby-rolled hem finish",
        "Silk organza internal waist stay for weight support",
        "Invisible side-seam zipper with silk-covered hook-and-eye",
      ],
      stylingNotes: {
        footwear: "Strappy champagne satin heeled sandals",
        accessories: "Drop baroque pearl earrings and fine metallic bracelet",
        layering: "Pair with a cropped ivory cashmere bolero for cool evenings",
        occasion: "Black-tie galas, modern bridal reception, summer evening",
      },
      measurements: {
        chestCm: 88,
        waistCm: 70,
        lengthCm: 148,
        sleeveCm: 0,
        yardageMeters: 4.2,
      },
      patternDraftingNotes:
        "Allow the cut skirt panels to hang on a dress form for 48 hours before leveling the hem to account for natural bias elongation.",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  },
  {
    id: "col-tailored-linen",
    title: "Mediterranean Linen Blazer",
    subtitle: "Relaxed Resort Tailoring",
    season: "Spring / Summer 2027",
    fabricSummary: "Raw Belgian Flax Linen · 235 GSM",
    imageUrl: "/src/assets/images/editorial_tailored_linen_1797565828246.jpg",
    design: {
      id: "preset_linen_blazer",
      title: "Mediterranean Linen Blazer",
      collectionName: "Solstice Linen",
      season: "Spring / Summer 2027",
      editorialSummary:
        "Unstructured double-breasted tailoring crafted from breathable raw Belgian linen in sun-bleached ecru. Designed with soft unpadded shoulders, deep patch pockets, and natural horn buttons for effortless coastal elegance.",
      category: "blazer",
      silhouette: {
        fit: "relaxed_drape",
        hemLength: "hip",
        neckline: "notched_lapel",
        sleeveStyle: "tailored",
        closure: "double_breasted",
        waistDetail: "Straight boxy cut with subtle back-dart taper",
        pocketStyle: "Oversized rounded patch pockets at lower hip",
      },
      palette: [
        { name: "Sun-Bleached Ecru", hex: "#EAE3D5", role: "primary" },
        { name: "Limestone Sand", hex: "#D4C9B8", role: "secondary" },
        { name: "Terracotta Clay", hex: "#9E5B40", role: "accent" },
        { name: "Caramel Horn", hex: "#A8885C", role: "hardware" },
      ],
      textile: {
        fabricName: "Enzyme-Washed Belgian Flax Linen",
        composition: "100% Organic European Flax",
        weightGsm: 235,
        weaveType: "raw_linen",
        finish: "Soft stone-washed dry hand with organic slub yarns",
        drapeNote: "Breathable, crisp body that softens naturally throughout the day.",
        patternMotif: "solid",
        patternScale: "medium",
      },
      constructionDetails: [
        "Unstructured soft shoulder without synthetic padding",
        "6x2 double-breasted front with genuine horn buttons",
        "Buggy-lined upper yoke in breathable cotton batiste",
        "Twin side vents for effortless movement",
      ],
      stylingNotes: {
        footwear: "Tan vegetable-tanned leather sandals or suede loafers",
        accessories: "Fine gold collar chain and sculptural brass cuff",
        layering: "Wear solo over bare skin or layer atop fine ribbed silk knit",
        occasion: "Summer destination travel, daytime tailoring, resort dining",
      },
      measurements: {
        chestCm: 102,
        waistCm: 92,
        lengthCm: 74,
        sleeveCm: 60,
        yardageMeters: 2.6,
      },
      patternDraftingNotes:
        "Pre-wash linen yardage before cutting to eliminate residual shrinkage; finish interior seams with bias-bound cotton tape.",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  },
  {
    id: "col-streetwear-utility",
    title: "Articulated Ripstop Field Jacket",
    subtitle: "Technical Urban Outerwear",
    season: "Autumn / Winter 2026",
    fabricSummary: "Matte Olive Ripstop Nylon · 175 GSM",
    imageUrl: "/src/assets/images/editorial_streetwear_utility_1797565830686.jpg",
    design: {
      id: "preset_utility_jacket",
      title: "Articulated Ripstop Field Jacket",
      collectionName: "Kinetic Utility",
      season: "Autumn / Winter 2026",
      editorialSummary:
        "A contemporary utility jacket engineered with articulated elbow darts, concealed storm-flap closure, and gusseted cargo chest pockets. Built in matte olive technical ripstop for weather-ready urban layering.",
      category: "utility_jacket",
      silhouette: {
        fit: "architectural_oversized",
        hemLength: "hip",
        neckline: "mandarin",
        sleeveStyle: "utility_cuff",
        closure: "concealed_zip",
        waistDetail: "Internal drawcord waist channel with matte toggles",
        pocketStyle: "Twin bellows chest pockets with buckled webbing straps",
      },
      palette: [
        { name: "Matte Olive Drab", hex: "#505946", role: "primary" },
        { name: "Concrete Ash", hex: "#767A73", role: "secondary" },
        { name: "Chalk Cotton", hex: "#EDEAE4", role: "accent" },
        { name: "Matte Gunmetal", hex: "#2A2D30", role: "hardware" },
      ],
      textile: {
        fabricName: "High-Density Technical Ripstop",
        composition: "88% Recycled Polyamide, 12% Elastane",
        weightGsm: 175,
        weaveType: "technical_ripstop",
        finish: "PFC-free water-repellent matte grid surface",
        drapeNote: "Crisp technical volume that holds articulated sleeve pleats.",
        patternMotif: "solid",
        patternScale: "fine",
      },
      constructionDetails: [
        "Double-needle felled seams for tear resistance",
        "Articulated two-dart elbow construction with velcro cuff adjusters",
        "Two-way matte gunmetal zipper under storm placket",
        "Modular chest bellows pockets with tonal grosgrain pull tabs",
      ],
      stylingNotes: {
        footwear: "Lug-sole leather boots or tonal high-top technical sneakers",
        accessories: "Crossbody nylon sling pack and minimalist silver hardware",
        layering: "Layer over heavyweight chalk loopback fleece hoodie",
        occasion: "All-weather city transit, studio workwear, weekend travel",
      },
      measurements: {
        chestCm: 118,
        waistCm: 112,
        lengthCm: 72,
        sleeveCm: 64,
        yardageMeters: 2.8,
      },
      patternDraftingNotes:
        "Add 1.5cm ease across the upper back scye for unrestricted arm reach; topstitch pocket gussets with heavy bonded nylon thread.",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  },
];
