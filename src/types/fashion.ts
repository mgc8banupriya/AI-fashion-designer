export type GarmentCategory =
  | "coat"
  | "dress"
  | "blazer"
  | "trousers"
  | "jumpsuit"
  | "skirt_set"
  | "shirt"
  | "utility_jacket";

export type NecklineStyle =
  | "notched_lapel"
  | "shawl_collar"
  | "mandarin"
  | "v_neck"
  | "sweetheart"
  | "crew"
  | "turtleneck"
  | "spread_collar"
  | "asymmetrical_drape";

export type SleeveStyle =
  | "tailored"
  | "bishop"
  | "bell"
  | "sleeveless"
  | "cap"
  | "kimono"
  | "raglan"
  | "utility_cuff";

export type HemLength =
  | "cropped"
  | "hip"
  | "midi"
  | "maxi"
  | "asymmetric";

export type ClosureStyle =
  | "double_breasted"
  | "single_breasted"
  | "concealed_zip"
  | "wrap_belt"
  | "corset_lace"
  | "pullover";

export type FitProfile =
  | "architectural_oversized"
  | "tailored_structured"
  | "fluid_bias"
  | "relaxed_drape"
  | "sculpted_fitted";

export type WeaveType =
  | "wool_melton"
  | "silk_charmeuse"
  | "raw_linen"
  | "selvedge_denim"
  | "technical_ripstop"
  | "cashmere_knit"
  | "organza_sheer"
  | "crushed_velvet";

export type PatternMotif =
  | "solid"
  | "pinstripe"
  | "houndstooth"
  | "tartan_plaid"
  | "botanical_jacquard"
  | "geometric_chevron"
  | "atelier_dot";

export type ColorRole = "primary" | "secondary" | "accent" | "hardware";

export interface ColorSwatch {
  name: string;
  hex: string;
  role: ColorRole;
}

export interface SilhouetteSpec {
  fit: FitProfile;
  hemLength: HemLength;
  neckline: NecklineStyle;
  sleeveStyle: SleeveStyle;
  closure: ClosureStyle;
  waistDetail: string;
  pocketStyle: string;
}

export interface TextileSpec {
  fabricName: string;
  composition: string;
  weightGsm: number;
  weaveType: WeaveType;
  finish: string;
  drapeNote: string;
  patternMotif: PatternMotif;
  patternScale: "fine" | "medium" | "bold";
}

export interface StylingNotes {
  footwear: string;
  accessories: string;
  layering: string;
  occasion: string;
}

export interface GarmentMeasurements {
  chestCm: number;
  waistCm: number;
  lengthCm: number;
  sleeveCm: number;
  yardageMeters: number;
}

export interface FashionDesignSpec {
  id: string;
  title: string;
  collectionName: string;
  season: string;
  editorialSummary: string;
  category: GarmentCategory;
  silhouette: SilhouetteSpec;
  palette: ColorSwatch[];
  textile: TextileSpec;
  constructionDetails: string[];
  stylingNotes: StylingNotes;
  measurements: GarmentMeasurements;
  patternDraftingNotes: string;
  promptUsed?: string;
  createdAt: string;
}

export interface DesignVariation {
  variationTitle: string;
  conceptNote: string;
  palette: ColorSwatch[];
  weaveType: WeaveType;
  fabricName: string;
  patternMotif: PatternMotif;
  finish: string;
}
