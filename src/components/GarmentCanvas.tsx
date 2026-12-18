import React, { useId } from "react";
import type { FashionDesignSpec } from "../types/fashion";

interface GarmentCanvasProps {
  design: FashionDesignSpec;
  viewMode: "front" | "back" | "split";
  showSeamLines: boolean;
  showMeasurements: boolean;
  backdrop: "alabaster" | "slate" | "blueprint";
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { r: 230, g: 225, b: 216 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function adjustBrightness(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `rgb(${clamp(r + amount)}, ${clamp(g + amount)}, ${clamp(b + amount)})`;
}

function isLightColor(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62;
}

export const GarmentCanvas: React.FC<GarmentCanvasProps> = ({
  design,
  viewMode,
  showSeamLines,
  showMeasurements,
  backdrop,
  svgRef,
}) => {
  const uid = useId().replace(/:/g, "");
  const primary =
    design.palette.find((c) => c.role === "primary")?.hex || "#EAE5DC";
  const secondary =
    design.palette.find((c) => c.role === "secondary")?.hex || "#3F3F46";
  const accent =
    design.palette.find((c) => c.role === "accent")?.hex || "#9F1239";
  const hardware =
    design.palette.find((c) => c.role === "hardware")?.hex || "#B08D57";

  const darkPrimary = adjustBrightness(primary, -26);
  const deepShade = adjustBrightness(primary, -44);
  const lightPrimary = adjustBrightness(primary, 24);
  const stitchStroke = isLightColor(primary) ? "rgba(24,24,27,0.38)" : "rgba(255,255,255,0.38)";
  const outlineStroke = isLightColor(primary) ? "#27272A" : "#18181B";

  const patternScalePx =
    design.textile.patternScale === "fine"
      ? 10
      : design.textile.patternScale === "bold"
      ? 26
      : 16;

  const isDarkBackdrop = backdrop === "slate" || backdrop === "blueprint";
  const bgColor =
    backdrop === "slate"
      ? "#18181B"
      : backdrop === "blueprint"
      ? "#132238"
      : "#F6F4EF";
  const gridStroke =
    backdrop === "blueprint"
      ? "rgba(148, 197, 255, 0.14)"
      : backdrop === "slate"
      ? "rgba(255, 255, 255, 0.06)"
      : "rgba(24, 24, 27, 0.06)";
  const annotationColor = isDarkBackdrop ? "#E4E4E7" : "#3F3F46";
  const croquisStroke = isDarkBackdrop
    ? "rgba(255,255,255,0.16)"
    : "rgba(24,24,27,0.14)";

  const fillId = `garmentFill_${uid}`;
  const sheenId = `garmentSheen_${uid}`;
  const weaveId = `garmentWeave_${uid}`;
  const motifId = `garmentMotif_${uid}`;

  const renderGarmentFigure = (side: "front" | "back", offsetX: number) => {
    const { category, silhouette } = design;
    const { fit, hemLength, neckline, sleeveStyle, closure } = silhouette;

    // Proportional calculations
    const shoulderSpread =
      fit === "architectural_oversized"
        ? 68
        : fit === "relaxed_drape"
        ? 62
        : fit === "sculpted_fitted"
        ? 54
        : 58;
    const waistHalf =
      fit === "architectural_oversized"
        ? 52
        : fit === "relaxed_drape"
        ? 46
        : fit === "sculpted_fitted"
        ? 34
        : fit === "fluid_bias"
        ? 38
        : 40;

    const hemY =
      category === "trousers" || category === "jumpsuit"
        ? 425
        : category === "blazer" ||
          category === "shirt" ||
          category === "utility_jacket"
        ? hemLength === "cropped"
          ? 248
          : 298
        : hemLength === "cropped"
        ? 250
        : hemLength === "hip"
        ? 305
        : hemLength === "midi"
        ? 375
        : hemLength === "asymmetric"
        ? 395
        : 425;

    const hemLeftY = hemLength === "asymmetric" ? hemY - 36 : hemY;
    const hemRightY = hemY;

    const hemFlare =
      category === "dress" || category === "skirt_set"
        ? fit === "fluid_bias"
          ? 86
          : 74
        : category === "coat"
        ? 68
        : 50;

    const cx = 180;
    const shoulderY = 104;
    const waistY = 216;
    const neckLeftX = cx - 22;
    const neckRightX = cx + 22;
    const neckTopY = 86;

    const renderDressmakerForm = () => (
      <g stroke={croquisStroke} strokeWidth="1" fill="none">
        {/* Mannequin neck & finial */}
        <path d={`M ${cx - 10} 58 L ${cx - 10} 86 M ${cx + 10} 58 L ${cx + 10} 86`} />
        <ellipse cx={cx} cy={55} rx="9" ry="5" />
        {/* Subtle croquis body guide */}
        <path
          d={`M ${cx - 46} 106 Q ${cx} 96 ${cx + 46} 106 L ${cx + 34} 214 L ${cx + 46} 290 L ${cx + 36} 436 M ${cx - 46} 106 L ${cx - 34} 214 L ${cx - 46} 290 L ${cx - 36} 436`}
          strokeDasharray="3 4"
        />
        {/* Mannequin stand */}
        <line x1={cx} y1="436" x2={cx} y2="466" strokeWidth="1.5" />
        <path d={`M ${cx - 28} 466 L ${cx + 28} 466`} strokeWidth="2" />
      </g>
    );

    const renderSleeves = () => {
      if (category === "trousers" || sleeveStyle === "sleeveless") {
        return null;
      }

      const sl = cx - shoulderSpread;
      const sr = cx + shoulderSpread;
      const sy = shoulderY + 6;

      if (sleeveStyle === "cap") {
        return (
          <g>
            <path
              d={`M ${sl} ${sy} C ${sl - 20} ${sy + 14}, ${sl - 22} ${sy + 34}, ${sl - 6} ${sy + 48} L ${sl + 6} ${sy + 38} Z`}
              fill={`url(#${fillId})`}
              stroke={outlineStroke}
              strokeWidth="1.5"
            />
            <path
              d={`M ${sr} ${sy} C ${sr + 20} ${sy + 14}, ${sr + 22} ${sy + 34}, ${sr + 6} ${sy + 48} L ${sr - 6} ${sy + 38} Z`}
              fill={`url(#${fillId})`}
              stroke={outlineStroke}
              strokeWidth="1.5"
            />
          </g>
        );
      }

      const cuffSpread =
        sleeveStyle === "bell"
          ? 24
          : sleeveStyle === "kimono"
          ? 28
          : sleeveStyle === "bishop"
          ? 10
          : 12;
      const elbowBulge =
        sleeveStyle === "bishop"
          ? 34
          : sleeveStyle === "kimono"
          ? 32
          : 14;
      const sleeveLenY = sy + (sleeveStyle === "kimono" ? 130 : 162);

      const leftSleevePath = `M ${sl} ${sy} C ${sl - 22} ${sy + 30}, ${sl - elbowBulge - 18} ${sy + 100}, ${sl - 28 - cuffSpread} ${sleeveLenY} L ${sl - 6} ${sleeveLenY + 6} C ${sl + 2} ${sy + 100}, ${sl + 4} ${sy + 52}, ${sl + 6} ${sy + 42} Z`;
      const rightSleevePath = `M ${sr} ${sy} C ${sr + 22} ${sy + 30}, ${sr + elbowBulge + 18} ${sy + 100}, ${sr + 28 + cuffSpread} ${sleeveLenY} L ${sr + 6} ${sleeveLenY + 6} C ${sr - 2} ${sy + 100}, ${sr - 4} ${sy + 52}, ${sr - 6} ${sy + 42} Z`;

      return (
        <g>
          <path
            d={leftSleevePath}
            fill={`url(#${fillId})`}
            stroke={outlineStroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d={rightSleevePath}
            fill={`url(#${fillId})`}
            stroke={outlineStroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Pattern overlay on sleeves */}
          {design.textile.patternMotif !== "solid" && (
            <>
              <path d={leftSleevePath} fill={`url(#${motifId})`} opacity="0.82" />
              <path d={rightSleevePath} fill={`url(#${motifId})`} opacity="0.82" />
            </>
          )}
          {/* Sleeve weave & sheen */}
          <path d={leftSleevePath} fill={`url(#${weaveId})`} opacity="0.5" />
          <path d={rightSleevePath} fill={`url(#${weaveId})`} opacity="0.5" />

          {/* Cuff detail or utility tab */}
          {(sleeveStyle === "utility_cuff" || sleeveStyle === "bishop" || sleeveStyle === "tailored") && (
            <g>
              <path
                d={`M ${sl - 28 - cuffSpread + 2} ${sleeveLenY - 14} L ${sl - 5} ${sleeveLenY - 8} L ${sl - 6} ${sleeveLenY + 6} L ${sl - 28 - cuffSpread} ${sleeveLenY} Z`}
                fill={secondary}
                opacity="0.35"
                stroke={outlineStroke}
                strokeWidth="1"
              />
              <path
                d={`M ${sr + 28 + cuffSpread - 2} ${sleeveLenY - 14} L ${sr + 5} ${sleeveLenY - 8} L ${sr + 6} ${sleeveLenY + 6} L ${sr + 28 + cuffSpread} ${sleeveLenY} Z`}
                fill={secondary}
                opacity="0.35"
                stroke={outlineStroke}
                strokeWidth="1"
              />
              {sleeveStyle === "utility_cuff" && (
                <>
                  <circle cx={sl - 16} cy={sleeveLenY - 5} r="2.5" fill={hardware} />
                  <circle cx={sr + 16} cy={sleeveLenY - 5} r="2.5" fill={hardware} />
                </>
              )}
            </g>
          )}
        </g>
      );
    };

    const renderTrousersOrJumpsuitLower = (topStartY: number) => {
      const legHalf = fit === "architectural_oversized" || fit === "relaxed_drape" ? 36 : 26;
      const outerLegX = fit === "sculpted_fitted" ? 38 : 48;
      const leftLegPath = `M ${cx - waistHalf} ${topStartY} L ${cx - outerLegX} 290 L ${cx - legHalf - 16} ${hemY} L ${cx - 8} ${hemY} L ${cx - 3} 280 L ${cx} 274`;
      const rightLegPath = `M ${cx} 274 L ${cx + 3} 280 L ${cx + 8} ${hemY} L ${cx + legHalf + 16} ${hemY} L ${cx + outerLegX} 290 L ${cx + waistHalf} ${topStartY}`;

      const fullLowerPath = `${leftLegPath} ${rightLegPath} Z`;
      return (
        <g>
          <path
            d={fullLowerPath}
            fill={`url(#${fillId})`}
            stroke={outlineStroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {design.textile.patternMotif !== "solid" && (
            <path d={fullLowerPath} fill={`url(#${motifId})`} opacity="0.85" />
          )}
          <path d={fullLowerPath} fill={`url(#${weaveId})`} opacity="0.55" />
          <path d={fullLowerPath} fill={`url(#${sheenId})`} opacity="0.4" />
          {/* Center leg crease / tailoring pleats */}
          {showSeamLines && (
            <g stroke={stitchStroke} strokeWidth="1" strokeDasharray="3 3">
              <line x1={cx - 24} y1={topStartY + 18} x2={cx - 22} y2={hemY - 12} />
              <line x1={cx + 24} y1={topStartY + 18} x2={cx + 22} y2={hemY - 12} />
            </g>
          )}
          {/* Waistband */}
          <path
            d={`M ${cx - waistHalf} ${topStartY} L ${cx + waistHalf} ${topStartY} L ${cx + waistHalf} ${topStartY + 16} L ${cx - waistHalf} ${topStartY + 16} Z`}
            fill={darkPrimary}
            stroke={outlineStroke}
            strokeWidth="1.3"
          />
          {side === "front" && (
            <>
              <circle cx={cx} cy={topStartY + 8} r="3" fill={hardware} stroke={outlineStroke} strokeWidth="0.7" />
              <line x1={cx} y1={topStartY + 16} x2={cx} y2={topStartY + 56} stroke={outlineStroke} strokeWidth="1.1" />
            </>
          )}
        </g>
      );
    };

    const renderUpperAndBody = () => {
      if (category === "trousers") {
        return renderTrousersOrJumpsuitLower(178);
      }

      const sl = cx - shoulderSpread;
      const sr = cx + shoulderSpread;

      let bodyPath = "";
      if (category === "jumpsuit") {
        bodyPath = `M ${neckLeftX} ${neckTopY} Q ${cx} ${neckTopY + 14} ${neckRightX} ${neckTopY} L ${sr} ${shoulderY + 6} L ${sr - 6} ${shoulderY + 46} C ${cx + waistHalf + 4} 175, ${cx + waistHalf} 200, ${cx + waistHalf} 216 L ${cx - waistHalf} 216 C ${cx - waistHalf} 200, ${cx - waistHalf - 4} 175, ${sl + 6} ${shoulderY + 46} L ${sl} ${shoulderY + 6} Z`;
      } else {
        bodyPath = `M ${neckLeftX} ${neckTopY} Q ${cx} ${
          side === "front" ? neckTopY + 26 : neckTopY + 8
        } ${neckRightX} ${neckTopY} L ${sr} ${shoulderY + 6} L ${sr - 6} ${
          shoulderY + 46
        } C ${cx + waistHalf + 6} 178, ${cx + waistHalf} 202, ${
          cx + waistHalf
        } ${waistY} C ${cx + hemFlare} ${waistY + 54}, ${cx + hemFlare} ${
          hemRightY - 24
        }, ${cx + hemFlare} ${hemRightY} Q ${cx} ${
          Math.max(hemLeftY, hemRightY) + 10
        } ${cx - hemFlare} ${hemLeftY} C ${cx - hemFlare} ${hemLeftY - 24}, ${
          cx - hemFlare
        } ${waistY + 54}, ${cx - waistHalf} ${waistY} C ${cx - waistHalf} 202, ${
          cx - waistHalf - 6
        } 178, ${sl + 6} ${shoulderY + 46} L ${sl} ${shoulderY + 6} Z`;
      }

      return (
        <g>
          {/* Main garment shell */}
          <path
            d={bodyPath}
            fill={`url(#${fillId})`}
            stroke={outlineStroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* Pattern motif */}
          {design.textile.patternMotif !== "solid" && (
            <path d={bodyPath} fill={`url(#${motifId})`} opacity="0.86" />
          )}

          {/* Textile weave + sheen */}
          <path d={bodyPath} fill={`url(#${weaveId})`} opacity="0.55" />
          <path d={bodyPath} fill={`url(#${sheenId})`} opacity="0.45" />

          {/* Jumpsuit lower legs */}
          {category === "jumpsuit" && renderTrousersOrJumpsuitLower(214)}

          {/* Skirt waistband divider for skirt_set */}
          {category === "skirt_set" && (
            <path
              d={`M ${cx - waistHalf} ${waistY - 6} L ${cx + waistHalf} ${waistY - 6} L ${cx + waistHalf + 1} ${waistY + 8} L ${cx - waistHalf - 1} ${waistY + 8} Z`}
              fill={accent}
              opacity="0.82"
              stroke={outlineStroke}
              strokeWidth="1.1"
            />
          )}

          {/* Draping / pleat folds for fluid bias dresses & coats */}
          {(fit === "fluid_bias" || category === "dress") && (
            <g stroke={deepShade} strokeWidth="1" opacity="0.32" fill="none">
              <path d={`M ${cx - 18} ${waistY + 12} Q ${cx - 28} ${(waistY + hemY) / 2} ${cx - 42} ${hemLeftY - 6}`} />
              <path d={`M ${cx + 16} ${waistY + 10} Q ${cx + 28} ${(waistY + hemY) / 2} ${cx + 44} ${hemRightY - 6}`} />
              <path d={`M ${cx} ${waistY + 18} Q ${cx + 4} ${(waistY + hemY) / 2} ${cx - 2} ${hemRightY - 4}`} />
            </g>
          )}

          {/* Front details: Lapels, Neckline, Closures, Pockets */}
          {side === "front" && (
            <g>
              {/* Neckline / Collar treatments */}
              {(neckline === "notched_lapel" || neckline === "shawl_collar") && (
                <g>
                  {/* Inner lining peek V */}
                  <path
                    d={`M ${neckLeftX} ${neckTopY} L ${cx} ${waistY - 42} L ${neckRightX} ${neckTopY} Z`}
                    fill={accent}
                    opacity="0.72"
                    stroke={outlineStroke}
                    strokeWidth="1"
                  />
                  {/* Left lapel */}
                  <path
                    d={`M ${neckLeftX} ${neckTopY} L ${neckLeftX - 18} ${neckTopY + 34} L ${neckLeftX - 6} ${neckTopY + 42} L ${neckLeftX - 20} ${neckTopY + 58} L ${cx} ${waistY - 42} Z`}
                    fill={lightPrimary}
                    stroke={outlineStroke}
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  {/* Right lapel */}
                  <path
                    d={`M ${neckRightX} ${neckTopY} L ${neckRightX + 18} ${neckTopY + 34} L ${neckRightX + 6} ${neckTopY + 42} L ${neckRightX + 20} ${neckTopY + 58} L ${cx} ${waistY - 42} Z`}
                    fill={lightPrimary}
                    stroke={outlineStroke}
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </g>
              )}

              {neckline === "mandarin" && (
                <path
                  d={`M ${neckLeftX} ${neckTopY} L ${neckLeftX + 2} ${neckTopY - 14} Q ${cx} ${neckTopY - 10} ${neckRightX - 2} ${neckTopY - 14} L ${neckRightX} ${neckTopY} Q ${cx} ${neckTopY + 8} ${neckLeftX} ${neckTopY} Z`}
                  fill={darkPrimary}
                  stroke={outlineStroke}
                  strokeWidth="1.3"
                />
              )}

              {neckline === "turtleneck" && (
                <path
                  d={`M ${neckLeftX + 2} ${neckTopY} L ${neckLeftX + 4} ${neckTopY - 24} Q ${cx} ${neckTopY - 20} ${neckRightX - 4} ${neckTopY - 24} L ${neckRightX - 2} ${neckTopY} Q ${cx} ${neckTopY + 10} ${neckLeftX + 2} ${neckTopY} Z`}
                  fill={darkPrimary}
                  stroke={outlineStroke}
                  strokeWidth="1.3"
                />
              )}

              {neckline === "sweetheart" && (
                <path
                  d={`M ${neckLeftX} ${neckTopY} Q ${cx - 12} ${neckTopY + 18} ${cx} ${neckTopY + 34} Q ${cx + 12} ${neckTopY + 18} ${neckRightX} ${neckTopY}`}
                  fill="none"
                  stroke={outlineStroke}
                  strokeWidth="1.4"
                />
              )}

              {neckline === "asymmetrical_drape" && (
                <path
                  d={`M ${neckLeftX - 4} ${neckTopY + 4} C ${cx - 10} ${neckTopY + 32}, ${cx + 14} ${neckTopY + 42}, ${neckRightX + 10} ${neckTopY + 12}`}
                  fill="none"
                  stroke={outlineStroke}
                  strokeWidth="1.5"
                />
              )}

              {/* Closures & Hardware */}
              {closure === "double_breasted" && (
                <g>
                  <line
                    x1={cx - 6}
                    y1={waistY - 40}
                    x2={cx - 6}
                    y2={Math.min(hemY - 12, waistY + 90)}
                    stroke={outlineStroke}
                    strokeWidth="1.1"
                    opacity="0.7"
                  />
                  {[0, 1, 2].map((row) => (
                    <g key={row}>
                      <circle
                        cx={cx - 16}
                        cy={waistY - 28 + row * 28}
                        r="3.8"
                        fill={hardware}
                        stroke={outlineStroke}
                        strokeWidth="0.9"
                      />
                      <circle
                        cx={cx + 14}
                        cy={waistY - 28 + row * 28}
                        r="3.8"
                        fill={hardware}
                        stroke={outlineStroke}
                        strokeWidth="0.9"
                      />
                    </g>
                  ))}
                </g>
              )}

              {closure === "single_breasted" && (
                <g>
                  <line
                    x1={cx}
                    y1={waistY - 40}
                    x2={cx}
                    y2={Math.min(hemY - 10, waistY + 95)}
                    stroke={outlineStroke}
                    strokeWidth="1.1"
                  />
                  {[0, 1, 2, 3].map((row) => (
                    <circle
                      key={row}
                      cx={cx}
                      cy={waistY - 26 + row * 28}
                      r="3.4"
                      fill={hardware}
                      stroke={outlineStroke}
                      strokeWidth="0.8"
                    />
                  ))}
                </g>
              )}

              {closure === "concealed_zip" && (
                <g>
                  <rect
                    x={cx - 4}
                    y={neckTopY + 12}
                    width="8"
                    height={Math.min(hemY - neckTopY - 20, 185)}
                    fill={darkPrimary}
                    opacity="0.55"
                    stroke={outlineStroke}
                    strokeWidth="1"
                  />
                  <rect
                    x={cx - 2.5}
                    y={neckTopY + 18}
                    width="5"
                    height="9"
                    rx="1"
                    fill={hardware}
                  />
                </g>
              )}

              {closure === "wrap_belt" && (
                <g>
                  <path
                    d={`M ${cx - waistHalf - 2} ${waistY - 6} L ${cx + waistHalf + 2} ${waistY - 6} L ${cx + waistHalf + 2} ${waistY + 10} L ${cx - waistHalf - 2} ${waistY + 10} Z`}
                    fill={darkPrimary}
                    stroke={outlineStroke}
                    strokeWidth="1.3"
                  />
                  {/* Belt buckle */}
                  <rect
                    x={cx - 10}
                    y={waistY - 8}
                    width="14"
                    height="20"
                    rx="2"
                    fill="none"
                    stroke={hardware}
                    strokeWidth="2.4"
                  />
                  {/* Hanging belt tail */}
                  <path
                    d={`M ${cx + 12} ${waistY + 10} L ${cx + 22} ${waistY + 56} L ${cx + 10} ${waistY + 62} L ${cx + 2} ${waistY + 10} Z`}
                    fill={darkPrimary}
                    stroke={outlineStroke}
                    strokeWidth="1.1"
                  />
                </g>
              )}

              {closure === "corset_lace" && (
                <g stroke={hardware} strokeWidth="1.5">
                  {[0, 1, 2, 3].map((i) => (
                    <g key={i}>
                      <line
                        x1={cx - 12}
                        y1={waistY - 46 + i * 16}
                        x2={cx + 12}
                        y2={waistY - 34 + i * 16}
                      />
                      <line
                        x1={cx + 12}
                        y1={waistY - 46 + i * 16}
                        x2={cx - 12}
                        y2={waistY - 34 + i * 16}
                      />
                    </g>
                  ))}
                </g>
              )}

              {/* Pockets for outerwear, blazers, shirts */}
              {(category === "coat" ||
                category === "blazer" ||
                category === "utility_jacket") && (
                <g>
                  <rect
                    x={cx - waistHalf - 2}
                    y={waistY + 26}
                    width="24"
                    height={category === "utility_jacket" ? 28 : 22}
                    rx="2"
                    fill={darkPrimary}
                    opacity="0.32"
                    stroke={outlineStroke}
                    strokeWidth="1.1"
                  />
                  <rect
                    x={cx + waistHalf - 22}
                    y={waistY + 26}
                    width="24"
                    height={category === "utility_jacket" ? 28 : 22}
                    rx="2"
                    fill={darkPrimary}
                    opacity="0.32"
                    stroke={outlineStroke}
                    strokeWidth="1.1"
                  />
                  {category === "utility_jacket" && (
                    <>
                      <rect
                        x={cx - 34}
                        y={shoulderY + 34}
                        width="22"
                        height="24"
                        rx="1.5"
                        fill={darkPrimary}
                        opacity="0.32"
                        stroke={outlineStroke}
                        strokeWidth="1.1"
                      />
                      <rect
                        x={cx + 12}
                        y={shoulderY + 34}
                        width="22"
                        height="24"
                        rx="1.5"
                        fill={darkPrimary}
                        opacity="0.32"
                        stroke={outlineStroke}
                        strokeWidth="1.1"
                      />
                    </>
                  )}
                </g>
              )}
            </g>
          )}

          {/* Back view construction */}
          {side === "back" && (
            <g>
              {/* Back yoke seam */}
              <path
                d={`M ${sl + 8} ${shoulderY + 32} Q ${cx} ${shoulderY + 38} ${sr - 8} ${shoulderY + 32}`}
                fill="none"
                stroke={stitchStroke}
                strokeWidth="1.3"
                strokeDasharray={showSeamLines ? "4 3" : undefined}
              />
              {/* Center back seam + vent */}
              <line
                x1={cx}
                y1={neckTopY + 10}
                x2={cx}
                y2={hemY}
                stroke={outlineStroke}
                strokeWidth="1.1"
                opacity="0.65"
              />
              {/* Back princess shaping darts */}
              {showSeamLines && (
                <g stroke={stitchStroke} strokeWidth="1" strokeDasharray="3 3" fill="none">
                  <path d={`M ${cx - 22} ${shoulderY + 38} Q ${cx - 18} ${waistY} ${cx - 26} ${hemY - 16}`} />
                  <path d={`M ${cx + 22} ${shoulderY + 38} Q ${cx + 18} ${waistY} ${cx + 26} ${hemY - 16}`} />
                </g>
              )}
              {closure === "wrap_belt" && (
                <rect
                  x={cx - waistHalf - 1}
                  y={waistY - 6}
                  width={waistHalf * 2 + 2}
                  height="16"
                  fill={darkPrimary}
                  stroke={outlineStroke}
                  strokeWidth="1.3"
                />
              )}
            </g>
          )}

          {/* Tailoring Seam & Dart Callout Lines */}
          {showSeamLines && side === "front" && (
            <g stroke={stitchStroke} strokeWidth="1" strokeDasharray="3 3" fill="none">
              <path d={`M ${cx - 24} ${shoulderY + 38} C ${cx - 20} ${waistY - 22}, ${cx - 22} ${waistY}, ${cx - 28} ${Math.min(hemY - 14, waistY + 80)}`} />
              <path d={`M ${cx + 24} ${shoulderY + 38} C ${cx + 20} ${waistY - 22}, ${cx + 22} ${waistY}, ${cx + 28} ${Math.min(hemY - 14, waistY + 80)}`} />
            </g>
          )}
        </g>
      );
    };

    const renderMeasurementOverlay = () => {
      if (!showMeasurements) return null;
      const { chestCm, waistCm, lengthCm, sleeveCm } = design.measurements;

      return (
        <g
          fill={annotationColor}
          stroke={annotationColor}
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {/* Chest span */}
          <line x1={cx - 56} y1={148} x2={cx + 56} y2={148} strokeWidth="0.9" strokeDasharray="2 2" />
          <circle cx={cx - 56} cy={148} r="2" />
          <circle cx={cx + 56} cy={148} r="2" />
          <line x1={cx + 56} y1={148} x2={cx + 96} y2={132} strokeWidth="0.8" />
          <text x={cx + 99} y={135} stroke="none" fontWeight="500">
            CHEST {chestCm}cm
          </text>

          {/* Waist span */}
          <line x1={cx - waistHalf} y1={waistY} x2={cx + waistHalf} y2={waistY} strokeWidth="0.9" strokeDasharray="2 2" />
          <line x1={cx + waistHalf} y1={waistY} x2={cx + 96} y2={waistY} strokeWidth="0.8" />
          <text x={cx + 99} y={waistY + 3} stroke="none" fontWeight="500">
            WAIST {waistCm}cm
          </text>

          {/* Garment length vertical */}
          <line x1={cx - 98} y1={neckTopY} x2={cx - 98} y2={hemY} strokeWidth="0.9" />
          <line x1={cx - 103} y1={neckTopY} x2={cx - 93} y2={neckTopY} strokeWidth="0.9" />
          <line x1={cx - 103} y1={hemY} x2={cx - 93} y2={hemY} strokeWidth="0.9" />
          <text
            x={cx - 106}
            y={(neckTopY + hemY) / 2}
            stroke="none"
            textAnchor="middle"
            transform={`rotate(-90 ${cx - 106} ${(neckTopY + hemY) / 2})`}
          >
            LEN {lengthCm}cm
          </text>

          {sleeveCm > 0 && (
            <>
              <line x1={cx + shoulderSpread} y1={110} x2={cx + shoulderSpread + 24} y2={260} strokeWidth="0.8" strokeDasharray="2 2" />
              <text x={cx + shoulderSpread + 26} y={248} stroke="none">
                SLV {sleeveCm}cm
              </text>
            </>
          )}
        </g>
      );
    };

    return (
      <g transform={`translate(${offsetX}, 0)`}>
        {renderDressmakerForm()}
        {renderSleeves()}
        {renderUpperAndBody()}
        {renderMeasurementOverlay()}
        <text
          x={cx}
          y={490}
          textAnchor="middle"
          fill={annotationColor}
          fontSize="11"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="0.14em"
          opacity="0.72"
        >
          {side === "front" ? "FRONT ELEVATION" : "BACK CONSTRUCTION"}
        </text>
      </g>
    );
  };

  const viewWidth = viewMode === "split" ? 720 : 380;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center rounded-xl overflow-hidden border border-stone-200 transition-colors duration-200"
      style={{ backgroundColor: bgColor }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${viewWidth} 510`}
        className="w-full h-full max-h-[540px] select-none"
        role="img"
        aria-label={`${design.title} technical garment illustration`}
      >
        <defs>
          {/* Base garment gradient */}
          <linearGradient id={fillId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={lightPrimary} />
            <stop offset="52%" stopColor={primary} />
            <stop offset="100%" stopColor={darkPrimary} />
          </linearGradient>

          {/* Textile sheen based on weave */}
          <linearGradient id={sheenId} x1="15%" y1="0%" x2="85%" y2="100%">
            {design.textile.weaveType === "silk_charmeuse" ||
            design.textile.weaveType === "crushed_velvet" ? (
              <>
                <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
                <stop offset="38%" stopColor="rgba(255,255,255,0.02)" />
                <stop offset="62%" stopColor="rgba(255,255,255,0.28)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
              </>
            ) : design.textile.weaveType === "organza_sheer" ? (
              <>
                <stop offset="0%" stopColor="rgba(255,255,255,0.52)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.12)" />
              </>
            )}
          </linearGradient>

          {/* Micro fabric weave texture */}
          <pattern id={weaveId} width="6" height="6" patternUnits="userSpaceOnUse">
            {design.textile.weaveType === "raw_linen" && (
              <path
                d="M 0 2 L 6 2 M 3 0 L 3 6"
                stroke="rgba(0,0,0,0.09)"
                strokeWidth="0.6"
              />
            )}
            {design.textile.weaveType === "selvedge_denim" && (
              <path
                d="M 0 6 L 6 0 M -2 2 L 2 -2 M 4 8 L 8 4"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="0.8"
              />
            )}
            {design.textile.weaveType === "technical_ripstop" && (
              <path
                d="M 0 0 L 6 0 L 6 6"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="0.55"
              />
            )}
            {design.textile.weaveType === "cashmere_knit" && (
              <path
                d="M 2 0 L 2 6 M 5 0 L 5 6"
                stroke="rgba(0,0,0,0.09)"
                strokeWidth="0.8"
              />
            )}
            {design.textile.weaveType === "wool_melton" && (
              <circle cx="2" cy="2" r="0.65" fill="rgba(0,0,0,0.08)" />
            )}
          </pattern>

          {/* Fashion pattern motif */}
          <pattern
            id={motifId}
            width={patternScalePx}
            height={patternScalePx}
            patternUnits="userSpaceOnUse"
          >
            {design.textile.patternMotif === "pinstripe" && (
              <line
                x1={patternScalePx / 2}
                y1="0"
                x2={patternScalePx / 2}
                y2={patternScalePx}
                stroke={secondary}
                strokeWidth="1.2"
                opacity="0.72"
              />
            )}
            {design.textile.patternMotif === "houndstooth" && (
              <path
                d={`M 0 0 L ${patternScalePx / 2} 0 L ${patternScalePx / 2} ${patternScalePx / 2} L ${patternScalePx} ${patternScalePx / 2} L ${patternScalePx} ${patternScalePx} L ${patternScalePx / 2} ${patternScalePx} L 0 ${patternScalePx / 2} Z`}
                fill={secondary}
                opacity="0.42"
              />
            )}
            {design.textile.patternMotif === "tartan_plaid" && (
              <g>
                <line
                  x1="0"
                  y1={patternScalePx / 2}
                  x2={patternScalePx}
                  y2={patternScalePx / 2}
                  stroke={secondary}
                  strokeWidth="2.4"
                  opacity="0.45"
                />
                <line
                  x1={patternScalePx / 2}
                  y1="0"
                  x2={patternScalePx / 2}
                  y2={patternScalePx}
                  stroke={secondary}
                  strokeWidth="2.4"
                  opacity="0.45"
                />
                <line
                  x1="0"
                  y1="2"
                  x2={patternScalePx}
                  y2="2"
                  stroke={accent}
                  strokeWidth="0.9"
                  opacity="0.65"
                />
              </g>
            )}
            {design.textile.patternMotif === "botanical_jacquard" && (
              <g fill="none" stroke={secondary} strokeWidth="1" opacity="0.48">
                <path
                  d={`M ${patternScalePx / 2} ${patternScalePx} Q ${patternScalePx * 0.2} ${patternScalePx * 0.5} ${patternScalePx / 2} 2`}
                />
                <ellipse
                  cx={patternScalePx * 0.34}
                  cy={patternScalePx * 0.45}
                  rx={patternScalePx * 0.16}
                  ry={patternScalePx * 0.08}
                  transform={`rotate(-30 ${patternScalePx * 0.34} ${patternScalePx * 0.45})`}
                />
                <ellipse
                  cx={patternScalePx * 0.66}
                  cy={patternScalePx * 0.62}
                  rx={patternScalePx * 0.16}
                  ry={patternScalePx * 0.08}
                  transform={`rotate(30 ${patternScalePx * 0.66} ${patternScalePx * 0.62})`}
                />
              </g>
            )}
            {design.textile.patternMotif === "geometric_chevron" && (
              <path
                d={`M 0 ${patternScalePx * 0.65} L ${patternScalePx / 2} ${patternScalePx * 0.2} L ${patternScalePx} ${patternScalePx * 0.65}`}
                fill="none"
                stroke={secondary}
                strokeWidth="1.6"
                opacity="0.55"
              />
            )}
            {design.textile.patternMotif === "atelier_dot" && (
              <circle
                cx={patternScalePx / 2}
                cy={patternScalePx / 2}
                r={Math.max(1.4, patternScalePx * 0.12)}
                fill={accent}
                opacity="0.68"
              />
            )}
          </pattern>

          {/* Subtle atelier background grid */}
          <pattern id={`grid_${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke={gridStroke}
              strokeWidth="0.75"
            />
          </pattern>
        </defs>

        {/* Background Grid */}
        <rect width={viewWidth} height="510" fill={bgColor} />
        <rect width={viewWidth} height="510" fill={`url(#grid_${uid})`} />

        {/* Render Front, Back, or Split */}
        {viewMode === "front" && renderGarmentFigure("front", 10)}
        {viewMode === "back" && renderGarmentFigure("back", 10)}
        {viewMode === "split" && (
          <>
            {renderGarmentFigure("front", 0)}
            <line
              x1="360"
              y1="36"
              x2="360"
              y2="474"
              stroke={gridStroke}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            {renderGarmentFigure("back", 360)}
          </>
        )}
      </svg>
    </div>
  );
};
