"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  CalendarCheck,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
  Lamp,
  ZoomIn,
  ZoomOut,
  Move3d,
} from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import type {
  CameraPresetId,
  NailFinishId,
  NailShapeId,
  StudioLightId,
} from "./NailStudio3DCanvas";

const NailStudio3DCanvas = dynamic(() => import("./NailStudio3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] w-full items-center justify-center rounded-3xl border border-hairline bg-ivory/70 text-xs tracking-[0.18em] text-taupe uppercase sm:h-[480px]">
      Loading 3D Studio…
    </div>
  ),
});

interface NailStudioSectionProps {
  onBookCustomDesign: (summaryNote: string, serviceHint: string) => void;
}

const SKIN_TONES = [
  { id: "porcelain", hex: "#F2D7C4" },
  { id: "warm_ivory", hex: "#E6C1A6" },
  { id: "honey", hex: "#D1A382" },
  { id: "caramel", hex: "#A87756" },
] as const;

const NAIL_COLORS = [
  { id: "cashmere_nude", hex: "#E5CBB8", vi: "Cashmere Nude", en: "Cashmere Nude" },
  { id: "rose_syrup", hex: "#D99A9E", vi: "Hồng Thạch Sữa", en: "Rose Syrup" },
  { id: "glazed_pearl", hex: "#F3EAE2", vi: "Ngọc Trai Sữa", en: "Glazed Pearl" },
  { id: "champagne_gold", hex: "#C8A073", vi: "Vàng Champagne", en: "Champagne Gold" },
  { id: "bordeaux", hex: "#742834", vi: "Đỏ Rượu Bordeaux", en: "Bordeaux Wine" },
  { id: "sage_mist", hex: "#A7B4A2", vi: "Xanh Bơ Khói", en: "Sage Mist" },
  { id: "mocha_velvet", hex: "#8B6656", vi: "Nâu Tây Mocha", en: "Mocha Velvet" },
  { id: "espresso", hex: "#352622", vi: "Nâu Espresso", en: "Midnight Espresso" },
] as const;

const SHAPE_IDS: NailShapeId[] = ["almond", "coffin", "square", "stiletto", "short_round"];
const FINISH_IDS: NailFinishId[] = ["glossy_gel", "syrup_jelly", "glazed_pearl", "velvet_cat_eye"];
const ANGLE_IDS: CameraPresetId[] = ["front", "side", "closeup", "top"];

export function NailStudioSection({ onBookCustomDesign }: NailStudioSectionProps) {
  const { locale, t } = useLanguage();

  const [nailShape, setNailShape] = useState<NailShapeId>("almond");
  const [nailFinish, setNailFinish] = useState<NailFinishId>("glazed_pearl");
  const [selectedColorId, setSelectedColorId] = useState<string>("rose_syrup");
  const [skinTone, setSkinTone] = useState<string>(SKIN_TONES[1].hex);
  const [lightingMode, setLightingMode] = useState<StudioLightId>("studio");
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("front");
  const [cameraPresetTick, setCameraPresetTick] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(0);
  const [showFrenchTip, setShowFrenchTip] = useState(false);

  const selectedColor =
    NAIL_COLORS.find((c) => c.id === selectedColorId) ?? NAIL_COLORS[0];

  const handleSelectAngle = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraPresetTick((n) => n + 1);
  };

  const handleResetView = () => {
    setZoomLevel(0);
    handleSelectAngle("front");
  };

  const handleBookThisDesign = () => {
    const colorName = locale === "vi" ? selectedColor.vi : selectedColor.en;
    const shapeLabel = t.studio.shapes[nailShape];
    const finishLabel = t.studio.finishes[nailFinish];
    const frenchSuffix = showFrenchTip
      ? locale === "vi"
        ? " + Viền French trắng"
        : " + Micro-French tip"
      : "";

    const summary =
      locale === "vi"
        ? `Phối từ 3D Studio: Dáng ${shapeLabel} · Màu ${colorName} (${selectedColor.hex}) · Chất liệu ${finishLabel}${frenchSuffix}`
        : `From 3D Studio: ${shapeLabel} shape · ${colorName} (${selectedColor.hex}) · ${finishLabel}${frenchSuffix}`;

    const serviceHint =
      nailShape === "short_round" && nailFinish === "glossy_gel" && !showFrenchTip
        ? t.services.items[1]?.name ?? ""
        : t.services.items[5]?.name ?? t.services.items[1]?.name ?? "";

    onBookCustomDesign(summary, serviceHint);
  };

  return (
    <section id="studio" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-cashmere/85 px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-champagne-deep uppercase">
            <Move3d className="h-3.5 w-3.5" />
            <span>{t.studio.eyebrow}</span>
          </div>
          <div className="mt-3 overflow-hidden pb-1">
            <h2 className="js-reveal-text font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
              {t.studio.title}
            </h2>
          </div>
          <p className="mt-4 text-base leading-relaxed text-taupe">{t.studio.subtitle}</p>
        </div>

        {/* Interactive Split Studio */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: 3D/4D Viewport + Camera & Lighting Toolbar */}
          <div className="lg:col-span-7">
            <div className="relative">
              <NailStudio3DCanvas
                nailColor={selectedColor.hex}
                nailShape={nailShape}
                nailFinish={nailFinish}
                skinTone={skinTone}
                lightingMode={lightingMode}
                cameraPreset={cameraPreset}
                cameraPresetTick={cameraPresetTick}
                zoomLevel={zoomLevel}
                showFrenchTip={showFrenchTip}
              />

              {/* Top-left Drag Hint */}
              <div className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-cashmere/88 px-3 py-1.5 text-[11px] font-medium text-espresso shadow-sm backdrop-blur-md">
                <Move3d className="h-3.5 w-3.5 text-champagne-deep" />
                <span>{t.studio.dragHint}</span>
              </div>

              {/* Top-right Zoom & Reset Controls */}
              <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(1, Number((z + 0.35).toFixed(2))))}
                  aria-label="Zoom in"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-cashmere/90 text-espresso shadow-sm backdrop-blur-md transition-colors hover:border-champagne hover:text-champagne-deep"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(-1, Number((z - 0.35).toFixed(2))))}
                  aria-label="Zoom out"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-cashmere/90 text-espresso shadow-sm backdrop-blur-md transition-colors hover:border-champagne hover:text-champagne-deep"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset camera"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-cashmere/90 text-espresso shadow-sm backdrop-blur-md transition-colors hover:border-champagne hover:text-champagne-deep"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Bottom Camera Angle Presets */}
              <div className="absolute inset-x-3.5 bottom-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5 rounded-full border border-hairline/80 bg-cashmere/90 p-1 shadow-sm backdrop-blur-md">
                  {ANGLE_IDS.map((angle) => (
                    <button
                      key={angle}
                      type="button"
                      onClick={() => handleSelectAngle(angle)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        cameraPreset === angle
                          ? "bg-espresso text-cashmere"
                          : "text-taupe hover:text-espresso"
                      }`}
                    >
                      {t.studio.angles[angle]}
                    </button>
                  ))}
                </div>

                {/* 4D Lighting Mode Pills */}
                <div className="flex items-center gap-1 rounded-full border border-hairline/80 bg-cashmere/90 p-1 shadow-sm backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setLightingMode("daylight")}
                    title={t.studio.lights.daylight}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      lightingMode === "daylight"
                        ? "bg-espresso text-cashmere"
                        : "text-taupe hover:text-espresso"
                    }`}
                  >
                    <Sun className="h-3 w-3" />
                    <span className="hidden sm:inline">{t.studio.lights.daylight}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightingMode("studio")}
                    title={t.studio.lights.studio}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      lightingMode === "studio"
                        ? "bg-espresso text-cashmere"
                        : "text-taupe hover:text-espresso"
                    }`}
                  >
                    <Lamp className="h-3 w-3" />
                    <span className="hidden sm:inline">{t.studio.lights.studio}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightingMode("evening")}
                    title={t.studio.lights.evening}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      lightingMode === "evening"
                        ? "bg-espresso text-cashmere"
                        : "text-taupe hover:text-espresso"
                    }`}
                  >
                    <Moon className="h-3 w-3" />
                    <span className="hidden sm:inline">{t.studio.lights.evening}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Tactile Configurator Panel */}
          <div className="lg:col-span-5">
            <div className="space-y-6 rounded-3xl border border-hairline bg-cashmere/92 p-6 shadow-xl shadow-espresso/5 backdrop-blur-md sm:p-7">
              {/* 1. Nail Shape */}
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-espresso uppercase">
                  {t.studio.shapeLabel}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SHAPE_IDS.map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setNailShape(shape)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                        nailShape === shape
                          ? "bg-espresso text-cashmere shadow-sm"
                          : "border border-hairline bg-ivory/70 text-taupe hover:border-champagne hover:text-espresso"
                      }`}
                    >
                      {t.studio.shapes[shape]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Nail Color Palette */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-[0.16em] text-espresso uppercase">
                    {t.studio.colorLabel}
                  </p>
                  <span className="text-xs font-medium text-champagne-deep">
                    {locale === "vi" ? selectedColor.vi : selectedColor.en}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-8 gap-2">
                  {NAIL_COLORS.map((color) => {
                    const active = color.id === selectedColorId;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColorId(color.id)}
                        aria-label={locale === "vi" ? color.vi : color.en}
                        title={locale === "vi" ? color.vi : color.en}
                        className={`h-8 w-8 rounded-full border transition-transform ${
                          active
                            ? "scale-110 border-espresso ring-2 ring-champagne ring-offset-2 ring-offset-cashmere"
                            : "border-espresso/15 hover:scale-105"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 3. Material Finish */}
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-espresso uppercase">
                  {t.studio.finishLabel}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {FINISH_IDS.map((finish) => (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setNailFinish(finish)}
                      className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                        nailFinish === finish
                          ? "bg-espresso text-cashmere shadow-sm"
                          : "border border-hairline bg-ivory/65 text-taupe hover:border-champagne hover:text-espresso"
                      }`}
                    >
                      <Sparkles
                        className={`h-3.5 w-3.5 shrink-0 ${
                          nailFinish === finish ? "text-champagne" : "text-champagne-deep"
                        }`}
                      />
                      <span>{t.studio.finishes[finish]}</span>
                    </button>
                  ))}
                </div>

                {/* Toggle Micro-French Tip */}
                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-hairline/80 bg-ivory/50 px-3.5 py-2.5 text-xs font-medium text-espresso">
                  <span>{t.studio.frenchTipLabel}</span>
                  <input
                    type="checkbox"
                    checked={showFrenchTip}
                    onChange={(e) => setShowFrenchTip(e.target.checked)}
                    className="h-4 w-4 accent-espresso"
                  />
                </label>
              </div>

              {/* 4. Skin Tone */}
              <div className="flex items-center justify-between border-t border-hairline/80 pt-4">
                <p className="text-xs font-semibold tracking-[0.16em] text-espresso uppercase">
                  {t.studio.skinLabel}
                </p>
                <div className="flex items-center gap-2">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => setSkinTone(tone.hex)}
                      aria-label={tone.id}
                      className={`h-6 w-6 rounded-full border transition-transform ${
                        skinTone === tone.hex
                          ? "scale-110 border-espresso ring-2 ring-champagne ring-offset-1 ring-offset-cashmere"
                          : "border-espresso/20 hover:scale-105"
                      }`}
                      style={{ backgroundColor: tone.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* CTA: Send Custom Design to Booking Form */}
              <button
                type="button"
                onClick={handleBookThisDesign}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-espresso px-6 py-4 text-xs font-semibold tracking-[0.14em] text-cashmere uppercase shadow-lg shadow-espresso/12 transition-all hover:bg-champagne-deep active:scale-[0.98]"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>{t.studio.bookDesignCta}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
