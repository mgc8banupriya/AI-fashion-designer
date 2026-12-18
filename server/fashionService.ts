import { GoogleGenAI } from "@google/genai";

const VALID_CATEGORIES = new Set([
  "coat",
  "dress",
  "blazer",
  "trousers",
  "jumpsuit",
  "skirt_set",
  "shirt",
  "utility_jacket",
]);

const VALID_FITS = new Set([
  "architectural_oversized",
  "tailored_structured",
  "fluid_bias",
  "relaxed_drape",
  "sculpted_fitted",
]);

const VALID_HEMS = new Set(["cropped", "hip", "midi", "maxi", "asymmetric"]);

const VALID_NECKLINES = new Set([
  "notched_lapel",
  "shawl_collar",
  "mandarin",
  "v_neck",
  "sweetheart",
  "crew",
  "turtleneck",
  "spread_collar",
  "asymmetrical_drape",
]);

const VALID_SLEEVES = new Set([
  "tailored",
  "bishop",
  "bell",
  "sleeveless",
  "cap",
  "kimono",
  "raglan",
  "utility_cuff",
]);

const VALID_CLOSURES = new Set([
  "double_breasted",
  "single_breasted",
  "concealed_zip",
  "wrap_belt",
  "corset_lace",
  "pullover",
]);

const VALID_WEAVES = new Set([
  "wool_melton",
  "silk_charmeuse",
  "raw_linen",
  "selvedge_denim",
  "technical_ripstop",
  "cashmere_knit",
  "organza_sheer",
  "crushed_velvet",
]);

const VALID_PATTERNS = new Set([
  "solid",
  "pinstripe",
  "houndstooth",
  "tartan_plaid",
  "botanical_jacquard",
  "geometric_chevron",
  "atelier_dot",
]);

const DESIGN_SPEC_SCHEMA = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "Evocative couture garment name (3 to 6 words, title case).",
    },
    collectionName: {
      type: "string",
      description: "Capsule collection title (2 to 4 words).",
    },
    season: {
      type: "string",
      description:
        "Fashion season and year, e.g. Autumn / Winter 2026 or Resort 2027.",
    },
    editorialSummary: {
      type: "string",
      description:
        "Two refined sentences describing the design silhouette, mood, and creative vision.",
    },
    category: {
      type: "string",
      enum: [
        "coat",
        "dress",
        "blazer",
        "trousers",
        "jumpsuit",
        "skirt_set",
        "shirt",
        "utility_jacket",
      ],
    },
    silhouette: {
      type: "object",
      properties: {
        fit: {
          type: "string",
          enum: [
            "architectural_oversized",
            "tailored_structured",
            "fluid_bias",
            "relaxed_drape",
            "sculpted_fitted",
          ],
        },
        hemLength: {
          type: "string",
          enum: ["cropped", "hip", "midi", "maxi", "asymmetric"],
        },
        neckline: {
          type: "string",
          enum: [
            "notched_lapel",
            "shawl_collar",
            "mandarin",
            "v_neck",
            "sweetheart",
            "crew",
            "turtleneck",
            "spread_collar",
            "asymmetrical_drape",
          ],
        },
        sleeveStyle: {
          type: "string",
          enum: [
            "tailored",
            "bishop",
            "bell",
            "sleeveless",
            "cap",
            "kimono",
            "raglan",
            "utility_cuff",
          ],
        },
        closure: {
          type: "string",
          enum: [
            "double_breasted",
            "single_breasted",
            "concealed_zip",
            "wrap_belt",
            "corset_lace",
            "pullover",
          ],
        },
        waistDetail: {
          type: "string",
          description: "Short description of waist shaping or belt treatment.",
        },
        pocketStyle: {
          type: "string",
          description: "Short description of pocket design or seam pockets.",
        },
      },
      required: [
        "fit",
        "hemLength",
        "neckline",
        "sleeveStyle",
        "closure",
        "waistDetail",
        "pocketStyle",
      ],
    },
    palette: {
      type: "array",
      description:
        "Exactly 4 color swatches: primary, secondary, accent, and hardware.",
      items: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Evocative color name, e.g. Raw Ecru.",
          },
          hex: {
            type: "string",
            description: "Valid 6-digit hex color starting with #.",
          },
          role: {
            type: "string",
            enum: ["primary", "secondary", "accent", "hardware"],
          },
        },
        required: ["name", "hex", "role"],
      },
    },
    textile: {
      type: "object",
      properties: {
        fabricName: {
          type: "string",
          description:
            "Specific textile name, e.g. Brushed Virgin Wool Melton.",
        },
        composition: {
          type: "string",
          description:
            "Fiber blend percentages, e.g. 85% Virgin Wool, 15% Mulberry Silk.",
        },
        weightGsm: {
          type: "integer",
          description: "Fabric weight in GSM (60 to 650).",
        },
        weaveType: {
          type: "string",
          enum: [
            "wool_melton",
            "silk_charmeuse",
            "raw_linen",
            "selvedge_denim",
            "technical_ripstop",
            "cashmere_knit",
            "organza_sheer",
            "crushed_velvet",
          ],
        },
        finish: {
          type: "string",
          description:
            "Surface finish, e.g. Matte brushed nap or Liquid bias sheen.",
        },
        drapeNote: {
          type: "string",
          description: "How the textile hangs and moves on the body.",
        },
        patternMotif: {
          type: "string",
          enum: [
            "solid",
            "pinstripe",
            "houndstooth",
            "tartan_plaid",
            "botanical_jacquard",
            "geometric_chevron",
            "atelier_dot",
          ],
        },
        patternScale: {
          type: "string",
          enum: ["fine", "medium", "bold"],
        },
      },
      required: [
        "fabricName",
        "composition",
        "weightGsm",
        "weaveType",
        "finish",
        "drapeNote",
        "patternMotif",
        "patternScale",
      ],
    },
    constructionDetails: {
      type: "array",
      items: { type: "string" },
      description: "4 to 5 concise atelier tailoring and seam construction notes.",
    },
    stylingNotes: {
      type: "object",
      properties: {
        footwear: { type: "string" },
        accessories: { type: "string" },
        layering: { type: "string" },
        occasion: { type: "string" },
      },
      required: ["footwear", "accessories", "layering", "occasion"],
    },
    measurements: {
      type: "object",
      properties: {
        chestCm: { type: "integer" },
        waistCm: { type: "integer" },
        lengthCm: { type: "integer" },
        sleeveCm: { type: "integer" },
        yardageMeters: { type: "number" },
      },
      required: [
        "chestCm",
        "waistCm",
        "lengthCm",
        "sleeveCm",
        "yardageMeters",
      ],
    },
    patternDraftingNotes: {
      type: "string",
      description:
        "Practical cutting and pattern-making guidance for designers and beginners.",
    },
  },
  required: [
    "title",
    "collectionName",
    "season",
    "editorialSummary",
    "category",
    "silhouette",
    "palette",
    "textile",
    "constructionDetails",
    "stylingNotes",
    "measurements",
    "patternDraftingNotes",
  ],
};

const VARIATIONS_SCHEMA = {
  type: "object",
  properties: {
    variations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          variationTitle: { type: "string" },
          conceptNote: { type: "string" },
          fabricName: { type: "string" },
          weaveType: {
            type: "string",
            enum: [
              "wool_melton",
              "silk_charmeuse",
              "raw_linen",
              "selvedge_denim",
              "technical_ripstop",
              "cashmere_knit",
              "organza_sheer",
              "crushed_velvet",
            ],
          },
          patternMotif: {
            type: "string",
            enum: [
              "solid",
              "pinstripe",
              "houndstooth",
              "tartan_plaid",
              "botanical_jacquard",
              "geometric_chevron",
              "atelier_dot",
            ],
          },
          finish: { type: "string" },
          palette: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                hex: { type: "string" },
                role: {
                  type: "string",
                  enum: ["primary", "secondary", "accent", "hardware"],
                },
              },
              required: ["name", "hex", "role"],
            },
          },
        },
        required: [
          "variationTitle",
          "conceptNote",
          "fabricName",
          "weaveType",
          "patternMotif",
          "finish",
          "palette",
        ],
      },
    },
  },
  required: ["variations"],
};

function getAiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: { "User-Agent": "aistudio-build" },
    },
  });
}

function sanitizeHex(hex: unknown, fallback: string): string {
  if (typeof hex === "string" && /^#[0-9A-Fa-f]{6}$/.test(hex.trim())) {
    return hex.trim().toUpperCase();
  }
  return fallback;
}

function pickValid(value: unknown, validSet: Set<string>, fallback: string): string {
  return typeof value === "string" && validSet.has(value) ? value : fallback;
}

function normalizePalette(palette: unknown) {
  const defaults = [
    { name: "Warm Alabaster", hex: "#EAE5DC", role: "primary" as const },
    { name: "Charcoal Slate", hex: "#27272A", role: "secondary" as const },
    { name: "Atelier Crimson", hex: "#9F1239", role: "accent" as const },
    { name: "Brushed Brass", hex: "#B08D57", role: "hardware" as const },
  ];

  if (!Array.isArray(palette)) return defaults;

  return defaults.map((def, idx) => {
    const found =
      palette.find(
        (p) =>
          p &&
          typeof p === "object" &&
          (p as Record<string, unknown>).role === def.role
      ) || palette[idx];
    if (!found || typeof found !== "object") return def;
    const item = found as Record<string, unknown>;
    return {
      name:
        typeof item.name === "string" && item.name.trim()
          ? item.name.trim()
          : def.name,
      hex: sanitizeHex(item.hex, def.hex),
      role: def.role,
    };
  });
}

function extractInteractionJson(interaction: {
  output_text?: string;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}): Record<string, unknown> {
  let raw = interaction.output_text?.trim() ?? "";

  if (!raw && Array.isArray(interaction.steps)) {
    const parts: string[] = [];
    for (const step of interaction.steps) {
      if (step.type === "model_output" && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block.type === "text" && typeof block.text === "string") {
            parts.push(block.text);
          }
        }
      }
    }
    raw = parts.join("").trim();
  }

  if (!raw) {
    throw new Error("Empty response from AI design director.");
  }

  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned) as Record<string, unknown>;
}

function normalizeDesignSpec(
  parsed: Record<string, unknown>,
  cleanPrompt: string
) {
  const sil =
    parsed.silhouette && typeof parsed.silhouette === "object"
      ? (parsed.silhouette as Record<string, unknown>)
      : {};
  const tex =
    parsed.textile && typeof parsed.textile === "object"
      ? (parsed.textile as Record<string, unknown>)
      : {};
  const style =
    parsed.stylingNotes && typeof parsed.stylingNotes === "object"
      ? (parsed.stylingNotes as Record<string, unknown>)
      : {};
  const meas =
    parsed.measurements && typeof parsed.measurements === "object"
      ? (parsed.measurements as Record<string, unknown>)
      : {};

  return {
    id: `look_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title:
      typeof parsed.title === "string" && parsed.title.trim()
        ? parsed.title.trim()
        : "Atelier Custom Silhouette",
    collectionName:
      typeof parsed.collectionName === "string" && parsed.collectionName.trim()
        ? parsed.collectionName.trim()
        : "Signature Capsule",
    season:
      typeof parsed.season === "string" && parsed.season.trim()
        ? parsed.season.trim()
        : "Autumn / Winter 2026",
    editorialSummary:
      typeof parsed.editorialSummary === "string" && parsed.editorialSummary.trim()
        ? parsed.editorialSummary.trim()
        : "Custom tailored garment synthesized from your creative brief.",
    category: pickValid(parsed.category, VALID_CATEGORIES, "coat"),
    silhouette: {
      fit: pickValid(sil.fit, VALID_FITS, "tailored_structured"),
      hemLength: pickValid(sil.hemLength, VALID_HEMS, "midi"),
      neckline: pickValid(sil.neckline, VALID_NECKLINES, "notched_lapel"),
      sleeveStyle: pickValid(sil.sleeveStyle, VALID_SLEEVES, "tailored"),
      closure: pickValid(sil.closure, VALID_CLOSURES, "single_breasted"),
      waistDetail:
        typeof sil.waistDetail === "string" && sil.waistDetail.trim()
          ? sil.waistDetail.trim()
          : "Tailored waist shaping with internal stay",
      pocketStyle:
        typeof sil.pocketStyle === "string" && sil.pocketStyle.trim()
          ? sil.pocketStyle.trim()
          : "Discreet welt pockets",
    },
    palette: normalizePalette(parsed.palette),
    textile: {
      fabricName:
        typeof tex.fabricName === "string" && tex.fabricName.trim()
          ? tex.fabricName.trim()
          : "Signature Wool Blend",
      composition:
        typeof tex.composition === "string" && tex.composition.trim()
          ? tex.composition.trim()
          : "85% Virgin Wool, 15% Mulberry Silk",
      weightGsm:
        typeof tex.weightGsm === "number" && Number.isFinite(tex.weightGsm)
          ? Math.max(40, Math.min(700, Math.round(tex.weightGsm)))
          : 280,
      weaveType: pickValid(tex.weaveType, VALID_WEAVES, "wool_melton"),
      finish:
        typeof tex.finish === "string" && tex.finish.trim()
          ? tex.finish.trim()
          : "Refined atelier finish",
      drapeNote:
        typeof tex.drapeNote === "string" && tex.drapeNote.trim()
          ? tex.drapeNote.trim()
          : "Balanced structure with clean movement.",
      patternMotif: pickValid(tex.patternMotif, VALID_PATTERNS, "solid"),
      patternScale:
        tex.patternScale === "fine" ||
        tex.patternScale === "medium" ||
        tex.patternScale === "bold"
          ? tex.patternScale
          : "medium",
    },
    constructionDetails: Array.isArray(parsed.constructionDetails)
      ? parsed.constructionDetails
          .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
          .slice(0, 6)
      : ["Clean-finished French seams", "Hand-basted collar roll"],
    stylingNotes: {
      footwear:
        typeof style.footwear === "string" && style.footwear.trim()
          ? style.footwear.trim()
          : "Sculpted leather ankle boots",
      accessories:
        typeof style.accessories === "string" && style.accessories.trim()
          ? style.accessories.trim()
          : "Minimalist metallic hardware accents",
      layering:
        typeof style.layering === "string" && style.layering.trim()
          ? style.layering.trim()
          : "Fine merino or silk base layer",
      occasion:
        typeof style.occasion === "string" && style.occasion.trim()
          ? style.occasion.trim()
          : "Editorial and contemporary tailoring",
    },
    measurements: {
      chestCm:
        typeof meas.chestCm === "number" && Number.isFinite(meas.chestCm)
          ? Math.round(meas.chestCm)
          : 100,
      waistCm:
        typeof meas.waistCm === "number" && Number.isFinite(meas.waistCm)
          ? Math.round(meas.waistCm)
          : 82,
      lengthCm:
        typeof meas.lengthCm === "number" && Number.isFinite(meas.lengthCm)
          ? Math.round(meas.lengthCm)
          : 108,
      sleeveCm:
        typeof meas.sleeveCm === "number" && Number.isFinite(meas.sleeveCm)
          ? Math.round(meas.sleeveCm)
          : 61,
      yardageMeters:
        typeof meas.yardageMeters === "number" &&
        Number.isFinite(meas.yardageMeters)
          ? Number(meas.yardageMeters.toFixed(1))
          : 3.0,
    },
    patternDraftingNotes:
      typeof parsed.patternDraftingNotes === "string" &&
      parsed.patternDraftingNotes.trim()
        ? parsed.patternDraftingNotes.trim()
        : "Allow 1.5cm seam allowances on major structural panels and press seams open over a tailor's ham.",
    promptUsed: cleanPrompt,
    createdAt: new Date().toISOString(),
  };
}

export function formatGeminiError(err: unknown): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message:
        "GEMINI_API_KEY is not configured. Please add it to your environment secrets.",
    };
  }
  if (
    raw.includes("API_KEY_INVALID") ||
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("403")
  ) {
    return {
      status: 403,
      message:
        "Your Gemini API key could not be authorized. Please check your GEMINI_API_KEY secret.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message:
        "Design request limit reached momentarily. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: "Unable to generate fashion design right now. Please try again.",
  };
}

export async function generateFashionDesign(input: {
  prompt?: unknown;
  occasion?: unknown;
  season?: unknown;
  fabricHint?: unknown;
  currentDesign?: unknown;
}) {
  const cleanPrompt =
    typeof input.prompt === "string" ? input.prompt.trim() : "";

  if (!cleanPrompt || cleanPrompt.length < 3) {
    return {
      status: 400,
      body: {
        error:
          "Please describe your fashion design idea in at least a few words.",
      },
    };
  }
  if (cleanPrompt.length > 1500) {
    return {
      status: 400,
      body: {
        error: "Design brief is too long. Keep it under 1500 characters.",
      },
    };
  }

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      body: {
        error:
          "GEMINI_API_KEY is missing. Please configure it in your environment secrets.",
      },
    };
  }

  const contextLines = [
    `Design Brief: ${cleanPrompt}`,
    input.occasion && typeof input.occasion === "string"
      ? `Target Occasion: ${input.occasion}`
      : "",
    input.season && typeof input.season === "string"
      ? `Preferred Season: ${input.season}`
      : "",
    input.fabricHint && typeof input.fabricHint === "string"
      ? `Textile Preference: ${input.fabricHint}`
      : "",
  ].filter(Boolean);

  if (input.currentDesign && typeof input.currentDesign === "object") {
    const cd = input.currentDesign as Record<string, unknown>;
    contextLines.push(
      `Refining Existing Design: ${JSON.stringify({
        title: cd.title,
        category: cd.category,
        silhouette: cd.silhouette,
        palette: cd.palette,
        textile: cd.textile,
      })}`
    );
  }

  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: "gemini-3.5-flash-lite",
    system_instruction:
      "You are the Head Creative Director and Master Pattern-Maker at a contemporary Parisian-meets-Tokyo luxury fashion atelier. " +
      "Design original, wearable, architecturally coherent garments from the user's creative brief. " +
      "Choose cohesive high-fashion color palettes with realistic hex codes, authentic textile compositions and GSM weights, " +
      "accurate garment proportions, and practical tailoring construction details. Never use cliché buzzwords.",
    input: contextLines.join("\n"),
    generation_config: { thinking_level: "minimal" },
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: DESIGN_SPEC_SCHEMA,
    },
  });

  const parsed = extractInteractionJson(interaction);
  const design = normalizeDesignSpec(parsed, cleanPrompt);
  return { status: 200, body: { design } };
}

export async function generateDesignVariations(input: { design?: unknown }) {
  const design =
    input.design && typeof input.design === "object"
      ? (input.design as Record<string, unknown>)
      : null;

  if (!design || typeof design.title !== "string") {
    return {
      status: 400,
      body: {
        error: "A valid current design is required to explore variations.",
      },
    };
  }

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      body: {
        error:
          "GEMINI_API_KEY is missing. Please configure it in your environment secrets.",
      },
    };
  }

  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: "gemini-3.5-flash-lite",
    system_instruction:
      "You are a Master Textile Curator & Colorist at a luxury fashion house. " +
      "Given an existing garment blueprint, propose exactly 3 distinct colorway, weave, and pattern variations " +
      "that transform its mood (e.g. daytime resort, architectural evening, artisanal heritage). " +
      "Each variation must include 4 harmonized color swatches (primary, secondary, accent, hardware) with valid 6-digit hex codes.",
    input: `Propose 3 distinct colorway and textile variations for this garment:\n${JSON.stringify({
      title: design.title,
      category: design.category,
      editorialSummary: design.editorialSummary,
      currentTextile: design.textile,
      currentPalette: design.palette,
    })}`,
    generation_config: { thinking_level: "minimal" },
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: VARIATIONS_SCHEMA,
    },
  });

  const parsed = extractInteractionJson(interaction);
  const variations = Array.isArray(parsed.variations)
    ? parsed.variations.slice(0, 3).map((item) => {
        const v =
          item && typeof item === "object"
            ? (item as Record<string, unknown>)
            : {};
        return {
          variationTitle:
            typeof v.variationTitle === "string" && v.variationTitle.trim()
              ? v.variationTitle.trim()
              : "Atelier Edition",
          conceptNote:
            typeof v.conceptNote === "string" ? v.conceptNote.trim() : "",
          fabricName:
            typeof v.fabricName === "string" && v.fabricName.trim()
              ? v.fabricName.trim()
              : "Signature Weave",
          weaveType: pickValid(v.weaveType, VALID_WEAVES, "wool_melton"),
          patternMotif: pickValid(v.patternMotif, VALID_PATTERNS, "solid"),
          finish:
            typeof v.finish === "string" && v.finish.trim()
              ? v.finish.trim()
              : "Matte atelier finish",
          palette: normalizePalette(v.palette),
        };
      })
    : [];

  return { status: 200, body: { variations } };
}
