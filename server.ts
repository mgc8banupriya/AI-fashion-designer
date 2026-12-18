import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" },
  },
});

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
      description: "Fashion season and year, e.g. Autumn / Winter 2026 or Resort 2027.",
    },
    editorialSummary: {
      type: "string",
      description: "Two refined sentences describing the design silhouette, mood, and creative vision.",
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
      description: "Exactly 4 color swatches: primary, secondary, accent, and hardware.",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Evocative color name, e.g. Raw Ecru." },
          hex: { type: "string", description: "Valid 6-digit hex color starting with #." },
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
        fabricName: { type: "string", description: "Specific textile name, e.g. Brushed Virgin Wool Melton." },
        composition: { type: "string", description: "Fiber blend percentages, e.g. 85% Virgin Wool, 15% Mulberry Silk." },
        weightGsm: { type: "integer", description: "Fabric weight in GSM (60 to 650)." },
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
        finish: { type: "string", description: "Surface finish, e.g. Matte brushed nap or Liquid bias sheen." },
        drapeNote: { type: "string", description: "How the textile hangs and moves on the body." },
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
      required: ["chestCm", "waistCm", "lengthCm", "sleeveCm", "yardageMeters"],
    },
    patternDraftingNotes: {
      type: "string",
      description: "Practical cutting and pattern-making guidance for designers and beginners.",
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

function sanitizeHex(hex: unknown, fallback: string): string {
  if (typeof hex === "string" && /^#[0-9A-Fa-f]{6}$/.test(hex.trim())) {
    return hex.trim().toUpperCase();
  }
  return fallback;
}

function normalizePalette(palette: unknown): Array<{ name: string; hex: string; role: "primary" | "secondary" | "accent" | "hardware" }> {
  const defaults = [
    { name: "Warm Alabaster", hex: "#EAE5DC", role: "primary" as const },
    { name: "Charcoal Slate", hex: "#27272A", role: "secondary" as const },
    { name: "Atelier Crimson", hex: "#9F1239", role: "accent" as const },
    { name: "Brushed Brass", hex: "#B08D57", role: "hardware" as const },
  ];

  if (!Array.isArray(palette)) return defaults;

  return defaults.map((def, idx) => {
    const found =
      palette.find((p) => p && typeof p === "object" && p.role === def.role) ||
      palette[idx];
    if (!found || typeof found !== "object") return def;
    return {
      name: typeof found.name === "string" && found.name.trim() ? found.name.trim() : def.name,
      hex: sanitizeHex(found.hex, def.hex),
      role: def.role,
    };
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: "GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.",
    };
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 403,
      message: "Your Gemini API key could not be authorized. Please check it in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "Design request limit reached momentarily. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: "Unable to generate fashion design right now. Please try again.",
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/design/generate", async (req, res) => {
    try {
      const { prompt, occasion, season, fabricHint, currentDesign } = req.body ?? {};
      const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";

      if (!cleanPrompt || cleanPrompt.length < 3) {
        res.status(400).json({ error: "Please describe your fashion design idea in at least a few words." });
        return;
      }
      if (cleanPrompt.length > 1500) {
        res.status(400).json({ error: "Design brief is too long. Keep it under 1500 characters." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "GEMINI_API_KEY is missing. Please configure it in Settings > Secrets.",
        });
        return;
      }

      const contextLines = [
        `Design Brief: ${cleanPrompt}`,
        occasion && typeof occasion === "string" ? `Target Occasion: ${occasion}` : "",
        season && typeof season === "string" ? `Preferred Season: ${season}` : "",
        fabricHint && typeof fabricHint === "string" ? `Textile Preference: ${fabricHint}` : "",
      ].filter(Boolean);

      if (currentDesign && typeof currentDesign === "object") {
        contextLines.push(
          `Refining Existing Design: ${JSON.stringify({
            title: currentDesign.title,
            category: currentDesign.category,
            silhouette: currentDesign.silhouette,
            palette: currentDesign.palette,
            textile: currentDesign.textile,
          })}`
        );
      }

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are the Head Creative Director and Master Pattern-Maker at a contemporary Parisian-meets-Tokyo luxury fashion atelier. " +
          "Design original, wearable, architecturally coherent garments from the user's creative brief. " +
          "Choose cohesive high-fashion color palettes with realistic hex codes, authentic textile compositions and GSM weights, " +
          "accurate garment proportions, and practical tailoring construction details. Never use cliché buzzwords.",
        input: contextLines.join("\n"),
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: DESIGN_SPEC_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty response from AI design director." });
        return;
      }

      const parsed = JSON.parse(rawText);
      const spec = {
        ...parsed,
        id: `look_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        palette: normalizePalette(parsed.palette),
        promptUsed: cleanPrompt,
        createdAt: new Date().toISOString(),
      };

      res.json({ design: spec });
    } catch (err) {
      console.error("Error generating fashion design:", err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/design/variations", async (req, res) => {
    try {
      const { design } = req.body ?? {};
      if (!design || typeof design !== "object" || typeof design.title !== "string") {
        res.status(400).json({ error: "A valid current design is required to explore variations." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "GEMINI_API_KEY is missing. Please configure it in Settings > Secrets.",
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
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
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: VARIATIONS_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty response from textile curator." });
        return;
      }

      const parsed = JSON.parse(rawText);
      const variations = Array.isArray(parsed.variations)
        ? parsed.variations.slice(0, 3).map((v: Record<string, unknown>) => ({
            variationTitle: typeof v.variationTitle === "string" ? v.variationTitle : "Atelier Edition",
            conceptNote: typeof v.conceptNote === "string" ? v.conceptNote : "",
            fabricName: typeof v.fabricName === "string" ? v.fabricName : "Signature Weave",
            weaveType: v.weaveType,
            patternMotif: v.patternMotif,
            finish: typeof v.finish === "string" ? v.finish : "Matte atelier finish",
            palette: normalizePalette(v.palette),
          }))
        : [];

      res.json({ variations });
    } catch (err) {
      console.error("Error generating variations:", err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Atelier Verve server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
