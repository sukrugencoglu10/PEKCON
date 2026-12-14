'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowUpDown,
  Box,
  Layers,
  Eye,
  EyeOff,
  MoveHorizontal,
  Scale,
  Weight,
  DoorOpen,
  Snowflake,
  FileText,
  ArrowRight,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n';

type MorphId =
  | '20dc'
  | '40dc'
  | '40hc'
  | '45hc'
  | '20ot'
  | '40ot'
  | '20fr'
  | '40fr'
  | '20rf'
  | '40rf';

type MorphKind = 'standard' | 'opentop' | 'flatrack' | 'reefer';

interface MorphSpec {
  id: MorphId;
  kind: MorphKind;
  group: 'dry' | 'special';
  label: string;
  lengthM: number;
  widthM: number;
  heightM: number;
  internalLengthM: number;
  internalWidthM: number;
  internalHeightM: number;
  doorW: number | null;
  doorH: number | null;
  volume: number | null;
  euroPallets: number;
  stdPallets: number;
  sideSlots: number;
  tareKg: number;
  payloadKg: number;
  color: string;
  badgeTr: string;
  badgeEn: string;
  noteTr: string;
  noteEn: string;
}

const SPECS: MorphSpec[] = [
  {
    id: '20dc',
    kind: 'standard',
    group: 'dry',
    label: "20' DC",
    lengthM: 6.06,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 5.9,
    internalWidthM: 2.35,
    internalHeightM: 2.39,
    doorW: 2.34,
    doorH: 2.28,
    volume: 33.2,
    euroPallets: 11,
    stdPallets: 10,
    sideSlots: 5,
    tareKg: 2300,
    payloadKg: 28180,
    color: '#0069b4',
    badgeTr: 'Kompakt & Ağır Yük',
    badgeEn: 'Compact & Heavy Cargo',
    noteTr: 'Standart 6,06 m uzunluk, 2,59 m yükseklik — en yaygın kuru yük konteyneri.',
    noteEn: 'Standard 6.06 m length, 2.59 m height — the most common dry cargo unit.',
  },
  {
    id: '40dc',
    kind: 'standard',
    group: 'dry',
    label: "40' DC",
    lengthM: 12.19,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 12.03,
    internalWidthM: 2.35,
    internalHeightM: 2.39,
    doorW: 2.34,
    doorH: 2.28,
    volume: 67.7,
    euroPallets: 25,
    stdPallets: 21,
    sideSlots: 10,
    tareKg: 3750,
    payloadKg: 26730,
    color: '#aa1917',
    badgeTr: "20' DC'nin 2 Katı Uzunluk",
    badgeEn: "2× Length of 20' DC",
    noteTr: "20' DC ile aynı yükseklikte (2,59 m), iki katı uzunlukta (12,19 m) ve 2× hacim.",
    noteEn: "Same height as 20' DC (2.59 m), double the length (12.19 m) and 2× volume.",
  },
  {
    id: '40hc',
    kind: 'standard',
    group: 'dry',
    label: "40' HC",
    lengthM: 12.19,
    widthM: 2.44,
    heightM: 2.9,
    internalLengthM: 12.03,
    internalWidthM: 2.35,
    internalHeightM: 2.7,
    doorW: 2.34,
    doorH: 2.58,
    volume: 76.3,
    euroPallets: 25,
    stdPallets: 21,
    sideSlots: 10,
    tareKg: 3900,
    payloadKg: 26580,
    color: '#0f766e',
    badgeTr: '+31 cm Ekstra Yükseklik',
    badgeEn: '+31 cm Extra Height',
    noteTr: "40' DC ile aynı uzunlukta (12,19 m), +31 cm daha yüksek (2,90 m) — +8,6 m³ fazla hacim.",
    noteEn: "Same length as 40' DC (12.19 m), +31 cm taller (2.90 m) — +8.6 m³ extra volume.",
  },
  {
    id: '45hc',
    kind: 'standard',
    group: 'dry',
    label: "45' HC",
    lengthM: 13.72,
    widthM: 2.5,
    heightM: 2.9,
    internalLengthM: 13.56,
    internalWidthM: 2.35,
    internalHeightM: 2.7,
    doorW: 2.34,
    doorH: 2.58,
    volume: 86.0,
    euroPallets: 27,
    stdPallets: 24,
    sideSlots: 12,
    tareKg: 4800,
    payloadKg: 25680,
    color: '#d97706',
    badgeTr: '+1,53 m Ekstra Uzunluk',
    badgeEn: '+1.53 m Extra Length',
    noteTr: "40' HC ile aynı yükseklikte (2,90 m), +1,53 m daha uzun (13,72 m) — maksimum 86 m³ hacim.",
    noteEn: "Same height as 40' HC (2.90 m), +1.53 m longer (13.72 m) — maximum 86 m³ volume.",
  },
  {
    id: '20ot',
    kind: 'opentop',
    group: 'special',
    label: "20' Open Top",
    lengthM: 6.06,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 5.9,
    internalWidthM: 2.35,
    internalHeightM: 2.38,
    doorW: 2.34,
    doorH: 2.28,
    volume: 33.2,
    euroPallets: 11,
    stdPallets: 10,
    sideSlots: 5,
    tareKg: 2350,
    payloadKg: 28130,
    color: '#b45309',
    badgeTr: 'Üstü Açılır (Branda Tavan)',
    badgeEn: 'Removable Tarpaulin Roof',
    noteTr: 'Vinçle üstten yüklenen yüksek veya ağır makineler için çıkarılabilir brandalı 20’lik gövde.',
    noteEn: '20ft body with removable tarpaulin roof for top-loaded crane cargo and tall machinery.',
  },
  {
    id: '40ot',
    kind: 'opentop',
    group: 'special',
    label: "40' Open Top",
    lengthM: 12.19,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 12.03,
    internalWidthM: 2.35,
    internalHeightM: 2.38,
    doorW: 2.34,
    doorH: 2.28,
    volume: 67.7,
    euroPallets: 25,
    stdPallets: 21,
    sideSlots: 10,
    tareKg: 3850,
    payloadKg: 26630,
    color: '#9a3412',
    badgeTr: 'Uzun & Üstten Yükleme',
    badgeEn: 'Long Top-Loading Unit',
    noteTr: '12,19 m uzunlukta üstten vinçle yükleme; kapıdan sığmayan uzun ve yüksek sanayi yükleri için.',
    noteEn: '12.19 m crane-loaded open-top container for long, tall industrial shipments.',
  },
  {
    id: '20fr',
    kind: 'flatrack',
    group: 'special',
    label: "20' Flat Rack",
    lengthM: 6.06,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 5.8,
    internalWidthM: 2.4,
    internalHeightM: 2.3,
    doorW: null,
    doorH: null,
    volume: null,
    euroPallets: 10,
    stdPallets: 8,
    sideSlots: 5,
    tareKg: 2740,
    payloadKg: 31260,
    color: '#047857',
    badgeTr: '31,2 Ton Gabari Dışı Platform',
    badgeEn: '31.2 t Out-of-Gauge Platform',
    noteTr: 'Yanları ve tavanı açık çelik platform; ağır iş makineleri, boru ve mermer blokları için 31.260 kg kapasite.',
    noteEn: 'Open-sided heavy steel platform with 31,260 kg payload for machinery, pipes and marble.',
  },
  {
    id: '40fr',
    kind: 'flatrack',
    group: 'special',
    label: "40' Flat Rack",
    lengthM: 12.19,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 11.83,
    internalWidthM: 2.4,
    internalHeightM: 1.96,
    doorW: null,
    doorH: null,
    volume: null,
    euroPallets: 22,
    stdPallets: 18,
    sideSlots: 10,
    tareKg: 5000,
    payloadKg: 40000,
    color: '#065f46',
    badgeTr: '40 Ton Ağır Proje Platformu',
    badgeEn: '40 t Heavy Project Platform',
    noteTr: '40.000 kg azami yük kapasiteli güçlendirilmiş 40’lık açık platform; tekne, jeneratör ve dev proje yükleri için.',
    noteEn: 'Reinforced 40ft open platform rated up to 40,000 kg for boats, turbines and heavy project cargo.',
  },
  {
    id: '20rf',
    kind: 'reefer',
    group: 'special',
    label: "20' Reefer",
    lengthM: 6.06,
    widthM: 2.44,
    heightM: 2.59,
    internalLengthM: 5.44,
    internalWidthM: 2.29,
    internalHeightM: 2.27,
    doorW: 2.29,
    doorH: 2.26,
    volume: 28.3,
    euroPallets: 9,
    stdPallets: 8,
    sideSlots: 5,
    tareKg: 3080,
    payloadKg: 27400,
    color: '#0284c7',
    badgeTr: '-30°C / +30°C Soğutmalı',
    badgeEn: '-30°C / +30°C Refrigerated',
    noteTr: 'Entegre soğutma üniteli ve yalıtımlı 20’lik gövde; soğuk zincir gıda, ilaç ve kimyasal yükler için.',
    noteEn: 'Insulated 20ft unit with integrated refrigeration for cold-chain food, pharma and chemicals.',
  },
  {
    id: '40rf',
    kind: 'reefer',
    group: 'special',
    label: "40' Reefer",
    lengthM: 12.19,
    widthM: 2.44,
    heightM: 2.89,
    internalLengthM: 11.58,
    internalWidthM: 2.29,
    internalHeightM: 2.5,
    doorW: 2.29,
    doorH: 2.49,
    volume: 67.0,
    euroPallets: 23,
    stdPallets: 20,
    sideSlots: 10,
    tareKg: 4800,
    payloadKg: 25680,
    color: '#0369a1',
    badgeTr: "40' HC Soğutmalı (-30°C/+30°C)",
    badgeEn: "40' HC Refrigerated (-30°C/+30°C)",
    noteTr: 'High Cube yüksekliğinde (2,89 m) 67 m³ soğutmalı hacim; büyük ölçekli yaş sebze-meyve ve donuk ürün sevkiyatı için.',
    noteEn: 'High Cube height (2.89 m) refrigerated container with 67 m³ capacity for bulk cold-chain export.',
  },
];

const MAX_LENGTH = 13.72;
const MAX_HEIGHT = 2.9;
const HUMAN_HEIGHT_M = 1.78;

const PREFILL_TIP: Record<MorphId, string> = {
  '20dc': '20DC',
  '40dc': '40DC',
  '40hc': '40HC',
  '45hc': '45HC',
  '20ot': 'OPENTOP',
  '40ot': 'OPENTOP',
  '20fr': 'FLATRACK',
  '40fr': 'FLATRACK',
  '20rf': '40REEFER',
  '40rf': '40REEFER',
};

export default function ContainerSizeMorph({ locale = 'tr' }: { locale?: Locale }) {
  const isTr = locale === 'tr';
  const [activeId, setActiveId] = useState<MorphId>('20dc');
  const [prevId, setPrevId] = useState<MorphId | null>(null);
  const [showPallets, setShowPallets] = useState(true);
  const [palletType, setPalletType] = useState<'euro' | 'std'>('euro');

  const active = SPECS.find((s) => s.id === activeId) ?? SPECS[0];
  const prev = prevId ? SPECS.find((s) => s.id === prevId) ?? null : null;
  const activePalletCount = palletType === 'euro' ? active.euroPallets : active.stdPallets;
  const totalStackedPallets = activePalletCount * 2;
  const prevPalletCount = prev
    ? palletType === 'euro'
      ? prev.euroPallets
      : prev.stdPallets
    : null;
  const palletDiff = prevPalletCount !== null ? activePalletCount - prevPalletCount : 0;
  const isHighCube = active.heightM >= 2.89;

  const handleSelect = (id: MorphId) => {
    if (id === activeId) return;
    setPrevId(activeId);
    setActiveId(id);
  };

  const widthPct = (active.lengthM / MAX_LENGTH) * 100;
  const heightPct = (active.heightM / MAX_HEIGHT) * 100;
  const prevWidthPct = prev ? (prev.lengthM / MAX_LENGTH) * 100 : null;
  const prevHeightPct = prev ? (prev.heightM / MAX_HEIGHT) * 100 : null;
  const humanHeightPct = (HUMAN_HEIGHT_M / MAX_HEIGHT) * 100;

  const lengthDiff = prev ? +(active.lengthM - prev.lengthM).toFixed(2) : 0;
  const heightDiffCm = prev ? Math.round((active.heightM - prev.heightM) * 100) : 0;
  const volumeDiff =
    prev && active.volume !== null && prev.volume !== null
      ? +(active.volume - prev.volume).toFixed(1)
      : 0;

  const fmt = (n: number) =>
    n.toLocaleString(isTr ? 'tr-TR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const drySpecs = SPECS.filter((s) => s.group === 'dry');
  const specialSpecs = SPECS.filter((s) => s.group === 'special');

  const isReefer = active.kind === 'reefer';
  const isFlatRack = active.kind === 'flatrack';
  const isOpenTop = active.kind === 'opentop';
  const quoteHref = `${isTr ? '/tr/teklif-al' : '/en/quote'}?tip=${PREFILL_TIP[active.id]}`;

  return (
    <section
      aria-label={isTr ? 'İnteraktif konteyner ebat karşılaştırması' : 'Interactive container size comparison'}
      className="rounded-2xl sm:rounded-3xl bg-white border border-gray-200 shadow-xl p-4 sm:p-8 text-dark-900 overflow-hidden"
    >
      {/* Header + Dynamic Quote CTA + 2-Row Selector Pills */}
      <div className="space-y-4 mb-5 sm:mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-primary-700 bg-primary-50 border border-primary-200 px-2.5 sm:px-3 py-1 rounded-full mb-2">
              {isTr ? 'Canlı Ölçekli Karşılaştırma' : 'Live True-to-Scale Comparison'}
            </span>
            <h3 className="text-lg sm:text-2xl font-display font-black tracking-tight text-dark-900">
              {isTr ? 'Konteyner Ebat Farkını Canlı Görün' : 'See Container Size Differences Live'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
              {isTr
                ? 'Standart, High Cube, Open Top, Flat Rack ve Reefer tiplerine tıklayarak gerçek oranları ve palet yerleşimini izleyin.'
                : 'Click Standard, High Cube, Open Top, Flat Rack and Reefer units to watch true-scale dimensions and pallet loading.'}
            </p>
          </div>

          <Link
            href={quoteHref}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 shrink-0 rounded-xl bg-secondary-500 hover:bg-secondary-600 text-white font-bold text-sm px-5 py-3 sm:py-3.5 shadow-md hover:shadow-lg transition-all group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            <FileText size={16} aria-hidden="true" />
            <span>
              {isTr ? `${active.label} İçin Teklif Al` : `Get Quote for ${active.label}`}
            </span>
            <ArrowRight size={16} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Row 1: Dry & High Cube + Row 2: Special 20' / 40' */}
        <div className="space-y-2.5">
          <div className="sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <span className="block sm:inline text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 sm:mb-0 sm:mr-1">
              {isTr ? 'Standart:' : 'Standard:'}
            </span>
            <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
              {drySpecs.map((spec) => {
                const selected = spec.id === activeId;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelect(spec.id)}
                    className={`px-2 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      selected
                        ? 'text-white shadow-md scale-[1.02]'
                        : 'bg-gray-100 text-dark-800 border border-gray-200 hover:bg-gray-200/80'
                    }`}
                    style={selected ? { backgroundColor: spec.color } : undefined}
                  >
                    {spec.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <span className="block sm:inline text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 sm:mb-0 sm:mr-1">
              {isTr ? 'Özel Tipler:' : 'Special:'}
            </span>
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
              {specialSpecs.map((spec) => {
                const selected = spec.id === activeId;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelect(spec.id)}
                    className={`px-1.5 sm:px-3.5 py-2 rounded-xl font-bold text-[11px] sm:text-[13px] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      selected
                        ? 'text-white shadow-md scale-[1.02]'
                        : 'bg-slate-50 text-dark-800 border border-slate-200 hover:bg-slate-100'
                    }`}
                    style={selected ? { backgroundColor: spec.color } : undefined}
                  >
                    {spec.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <span className="block sm:inline text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 sm:mb-0 sm:mr-1">
              {isTr ? 'Palet Yerleştirme:' : 'Pallet Loading:'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setShowPallets((v) => !v)}
                aria-pressed={showPallets}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-2 text-xs sm:text-[13px] font-bold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  showPallets
                    ? 'bg-amber-600 border-amber-600 text-white shadow-md'
                    : 'bg-slate-50 border-slate-200 text-dark-800 hover:bg-slate-100'
                }`}
              >
                {showPallets ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{isTr ? 'Palet Yükleme (X-Ray)' : 'Pallet Loading (X-Ray)'}</span>
              </button>

              {showPallets && (
                <>
                  <div className="inline-flex rounded-xl bg-slate-100 border border-slate-200 p-0.5 text-[11px] sm:text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setPalletType('euro')}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                        palletType === 'euro' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:text-dark-900'
                      }`}
                    >
                      Euro (120×80)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPalletType('std')}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                        palletType === 'std' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:text-dark-900'
                      }`}
                    >
                      {isTr ? 'Std (120×100)' : 'ISO (120×100)'}
                    </button>
                  </div>

                  <span className="text-[11px] sm:text-xs font-mono text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5 font-bold">
                    {isTr
                      ? `Tek Kat: ${activePalletCount} • Çift Kat: ${totalStackedPallets} Palet`
                      : `1-Tier: ${activePalletCount} • 2-Tier: ${totalStackedPallets} Pallets`}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Live Morphing Blueprint Stage (Dark inner viewport) */}
      <div className="relative rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#0A1628] via-[#0f203a] to-[#0A1628] border border-slate-800 px-3 sm:px-8 pt-6 sm:pt-7 pb-8 sm:pb-10 overflow-hidden shadow-inner">
        {/* Dark blueprint grid background */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Delta comparison pill (top-right) */}
        <AnimatePresence mode="wait">
          {prev && (lengthDiff !== 0 || heightDiffCm !== 0 || volumeDiff !== 0 || palletDiff !== 0) && (
            <motion.div
              key={`${prev.id}-${active.id}`}
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 mb-3 sm:mb-4 flex flex-wrap items-center justify-center sm:justify-end gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold"
            >
              <span className="text-slate-300 font-semibold">
                {prev.label} → {active.label}:
              </span>
              {lengthDiff !== 0 && (
                <span
                  className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border ${
                    lengthDiff > 0
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                      : 'bg-rose-500/20 text-rose-300 border-rose-400/35'
                  }`}
                >
                  {lengthDiff > 0 ? `+${fmt(lengthDiff)} m` : `${fmt(lengthDiff)} m`}{' '}
                  {isTr ? 'uzunluk' : 'length'}
                </span>
              )}
              {heightDiffCm !== 0 && (
                <span
                  className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border ${
                    heightDiffCm > 0
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/35'
                      : 'bg-rose-500/20 text-rose-300 border-rose-400/35'
                  }`}
                >
                  {heightDiffCm > 0 ? `+${heightDiffCm} cm` : `${heightDiffCm} cm`}{' '}
                  {isTr ? 'yükseklik' : 'height'}
                </span>
              )}
              {volumeDiff !== 0 && (
                <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/35">
                  {volumeDiff > 0 ? `+${volumeDiff}` : volumeDiff} m³
                </span>
              )}
              {palletDiff !== 0 && (
                <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-orange-500/20 text-orange-200 border border-orange-400/35">
                  {palletDiff > 0 ? `+${palletDiff}` : palletDiff}{' '}
                  {isTr ? 'palet' : 'pallets'}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage Row: Human Reference + Scaling Container Area */}
        <div className="relative z-10 flex items-end gap-2 sm:gap-5 h-[82px] sm:h-[125px] md:h-[155px] lg:h-[190px] border-b-2 border-slate-600/80 pb-0.5">
          {/* 1.78m Human Scale Silhouette */}
          <div
            className="relative flex flex-col items-center justify-end shrink-0 w-4 sm:w-7 md:w-8 lg:w-9 select-none"
            style={{ height: `${humanHeightPct}%` }}
            title={isTr ? 'İnsan boyu referansı (1,78 m)' : 'Human height reference (1.78 m)'}
          >
            <svg viewBox="0 0 32 76" className="w-full h-full text-sky-300" fill="currentColor" aria-hidden="true">
              <circle cx="16" cy="9" r="6.5" />
              <path d="M9 20c0-2.5 2-4 7-4s7 1.5 7 4l2 22h-4l-1-14v46h-4V49h-2v25h-4V28l-1 14H7l2-22z" />
            </svg>
            <span className="absolute -bottom-6 text-[9px] sm:text-[10px] font-mono font-semibold text-slate-300 whitespace-nowrap">
              1,78m
            </span>
          </div>

          {/* Container Scale Box (100% = 13.72m × 2.90m) */}
          <div className="relative flex-1 h-full flex items-end">
            {/* Ghost dashed outline of previous container */}
            {prevWidthPct !== null && prevHeightPct !== null && (
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 rounded-md border-2 border-dashed border-white/30 bg-white/[0.04] pointer-events-none transition-all duration-300"
                style={{
                  width: `${prevWidthPct}%`,
                  height: `${prevHeightPct}%`,
                }}
              >
                <span className="absolute top-1.5 right-2 text-[10px] font-mono font-bold text-white/50">
                  {prev?.label}
                </span>
              </div>
            )}

            {/* Animated True-to-Scale PEKCON Container (structurally adapts per kind!) */}
            <motion.div
              animate={{
                width: `${widthPct}%`,
                height: `${heightPct}%`,
                backgroundColor: isFlatRack
                  ? 'rgba(4, 120, 87, 0.12)'
                  : isReefer
                  ? '#e2e8f0'
                  : active.color,
              }}
              transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              className={`relative rounded-md shadow-2xl overflow-visible flex items-center justify-center ${
                isFlatRack
                  ? 'border-x-[4px] sm:border-x-[6px] border-b-[10px] sm:border-b-[14px] border-t-0 border-emerald-600'
                  : isOpenTop
                  ? 'border-x border-b border-t-2 border-t-dashed border-white/40 border-t-amber-300'
                  : isReefer
                  ? 'border-2 border-sky-400'
                  : 'border border-white/25'
              }`}
            >
              {/* Corrugated ribs (hidden on Flat Rack open sides) */}
              {!isFlatRack && (
                <div
                  className="absolute inset-x-2 inset-y-2 rounded-sm pointer-events-none"
                  style={{
                    opacity: isReefer ? 0.12 : 0.35,
                    backgroundImage:
                      'repeating-linear-gradient(to right, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 4px, transparent 4px, transparent 14px)',
                  }}
                />
              )}

              {/* Reefer Left Cooling Machinery Unit */}
              {isReefer && (
                <div className="absolute left-0 inset-y-0 w-5 sm:w-9 bg-slate-800 border-r-2 border-sky-400 rounded-l-md flex flex-col items-center justify-center gap-0.5 sm:gap-1 z-20 pointer-events-none">
                  <Snowflake size={12} className="sm:w-3.5 sm:h-3.5 text-sky-300 animate-spin [animation-duration:10s]" />
                  <span className="hidden sm:inline text-[7px] font-mono font-bold text-sky-200">-30°</span>
                </div>
              )}

              {/* Open Top Tarpaulin Roof Label */}
              {isOpenTop && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 px-1.5 sm:px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[8px] sm:text-[10px] font-black uppercase tracking-wide whitespace-nowrap shadow">
                  <span className="sm:hidden">{isTr ? '▲ Branda' : '▲ Open Roof'}</span>
                  <span className="hidden sm:inline">{isTr ? '▲ Üstü Açılır Branda' : '▲ Removable Roof'}</span>
                </div>
              )}

              {/* Flat Rack Open Sides Badge */}
              {isFlatRack && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 px-1.5 sm:px-2 py-0.5 rounded bg-emerald-500 text-slate-950 text-[8px] sm:text-[10px] font-black uppercase tracking-wide whitespace-nowrap shadow">
                  <span className="sm:hidden">{isTr ? 'Açık Platform' : 'Open Platform'}</span>
                  <span className="hidden sm:inline">{isTr ? 'Yanları & Üstü Açık Platform' : 'Open Sides & Top Platform'}</span>
                </div>
              )}

              {/* Corner castings */}
              {!isFlatRack && (
                <>
                  <span className="absolute top-0 left-0 w-2.5 h-2.5 bg-white/40 rounded-tl-md" />
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-white/40 rounded-tr-md" />
                  <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-white/40 rounded-bl-md" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-white/40 rounded-br-md" />
                </>
              )}

              {/* Animated Side-View X-Ray 2-Tier Pallets Loading Inside */}
              <AnimatePresence>
                {showPallets && (
                  <motion.div
                    key={`${active.id}-${palletType}-side`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`absolute bottom-1 top-1 sm:bottom-1.5 sm:top-1.5 z-10 flex flex-col justify-end gap-0.5 sm:gap-1 pointer-events-none ${
                      isReefer ? 'left-6 sm:left-11 right-1 sm:right-1.5' : 'inset-x-1 sm:inset-x-1.5'
                    }`}
                  >
                    {isHighCube && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 }}
                        className="flex items-center justify-center shrink-0"
                      >
                        <span className="px-1.5 sm:px-2 py-0.5 rounded bg-slate-950/75 border border-amber-300/60 text-[8px] sm:text-[10px] font-bold text-amber-200 tracking-wide whitespace-nowrap">
                          <span className="sm:hidden">+31 cm HC</span>
                          <span className="hidden sm:inline">
                            {isTr ? '+31 cm HC Üst Kat Avantajı' : '+31 cm HC Top-Tier Advantage'}
                          </span>
                        </span>
                      </motion.div>
                    )}

                    {/* 2. Kat (Üst Palet Sırası) */}
                    <div
                      className="grid gap-0.5 sm:gap-1 w-full flex-1 items-stretch min-h-0"
                      style={{
                        gridTemplateColumns: `repeat(${active.sideSlots}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: active.sideSlots }).map((_, idx) => {
                        const isFinalPallet = idx === active.sideSlots - 1;
                        return (
                          <motion.div
                            key={`${active.id}-${palletType}-top-${idx}`}
                            initial={{ opacity: 0, y: -14, scaleY: 0.4 }}
                            animate={{ opacity: 1, y: 0, scaleY: 1 }}
                            transition={{
                              type: 'spring',
                              stiffness: 250,
                              damping: 20,
                              delay: 0.16 + idx * 0.03,
                            }}
                            className="origin-bottom flex flex-col items-stretch h-full"
                          >
                            <div
                              className={`relative flex-1 rounded-t-[2px] sm:rounded-t-[3px] border shadow-inner flex flex-col items-center justify-center overflow-hidden ${
                                isFinalPallet
                                  ? 'border-amber-100/60 bg-gradient-to-b from-amber-200/90 to-amber-400/90 sm:border-white sm:from-slate-900 sm:to-slate-950 sm:shadow-lg'
                                  : 'border-amber-100/60 bg-gradient-to-b from-amber-200/90 to-amber-400/90'
                              }`}
                            >
                              {isFinalPallet && (
                                <div className="hidden sm:block text-center leading-none px-0.5">
                                  <div className="text-sm font-black text-amber-300 tabular-nums">
                                    {totalStackedPallets}
                                  </div>
                                  <div className="text-[9px] font-bold text-white/90 uppercase tracking-tight mt-0.5">
                                    {isTr ? 'Palet' : 'Plt'}
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="h-1 sm:h-1.5 bg-amber-900/95 border-t border-amber-200/40 rounded-b-[2px] flex items-center justify-around px-0.5 shrink-0">
                              <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-amber-950 rounded-full" />
                              <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-amber-950 rounded-full" />
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* 1. Kat (Alt Palet Sırası) */}
                    <div
                      className="grid gap-0.5 sm:gap-1 w-full flex-1 items-stretch min-h-0"
                      style={{
                        gridTemplateColumns: `repeat(${active.sideSlots}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: active.sideSlots }).map((_, idx) => (
                        <motion.div
                          key={`${active.id}-${palletType}-bot-${idx}`}
                          initial={{ opacity: 0, x: 18, scaleY: 0.4 }}
                          animate={{ opacity: 1, x: 0, scaleY: 1 }}
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 20,
                            delay: idx * 0.028,
                          }}
                          className="origin-bottom flex flex-col items-stretch h-full"
                        >
                          <div className="flex-1 rounded-t-[2px] sm:rounded-t-[3px] border border-amber-200/50 bg-gradient-to-b from-amber-300/90 to-amber-500/90 shadow-inner" />
                          <div className="h-1 sm:h-2 bg-amber-900/95 border-t border-amber-200/40 rounded-b-[2px] flex items-center justify-around px-0.5 shrink-0">
                            <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-amber-950 rounded-full" />
                            <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-amber-950 rounded-full" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Center label */}
              <div
                className={`relative z-20 text-center px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-slate-950/85 backdrop-blur-xs border border-white/25 shadow-xl ${
                  isReefer ? 'ml-4 sm:ml-7' : ''
                }`}
              >
                <div className="text-[10px] sm:text-base md:text-lg font-display font-black tracking-tight text-white leading-tight whitespace-nowrap">
                  <span className="hidden sm:inline">PEKCON </span>
                  {active.label}
                </div>
                <div className="text-[9px] sm:text-xs font-mono text-sky-200 mt-0.5">
                  {active.volume !== null
                    ? `${active.volume} m³`
                    : `${(active.payloadKg / 1000).toFixed(1)} t`}
                </div>
              </div>

              {/* Height ruler on the right edge */}
              <div className="absolute left-full ml-1.5 sm:ml-2.5 inset-y-0 flex flex-col items-center justify-between py-0.5 pointer-events-none">
                <span className="w-2 sm:w-2.5 h-[1.5px] bg-amber-300" />
                <span className="w-[1.5px] flex-1 bg-amber-300/70" />
                <span className="px-1 sm:px-1.5 py-0.5 rounded bg-slate-900/95 border border-amber-400/50 text-[9px] sm:text-xs font-mono font-bold text-amber-300 whitespace-nowrap">
                  {fmt(active.heightM)}m
                </span>
                <span className="w-[1.5px] flex-1 bg-amber-300/70" />
                <span className="w-2 sm:w-2.5 h-[1.5px] bg-amber-300" />
              </div>

              {/* Length ruler along the bottom */}
              <div className="absolute -bottom-7 sm:-bottom-8 inset-x-0 flex items-center justify-between px-0.5 pointer-events-none">
                <span className="h-2 sm:h-2.5 w-[1.5px] bg-sky-300" />
                <span className="h-[1.5px] flex-1 bg-sky-300/70" />
                <span className="px-1.5 sm:px-2 py-0.5 rounded bg-slate-900/95 border border-sky-400/50 text-[9px] sm:text-xs font-mono font-bold text-sky-300 whitespace-nowrap">
                  {fmt(active.lengthM)} m
                </span>
                <span className="h-[1.5px] flex-1 bg-sky-300/70" />
                <span className="h-2 sm:h-2.5 w-[1.5px] bg-sky-300" />
              </div>
            </motion.div>
          </div>

          {/* Right spacer for height ruler */}
          <div className="w-11 sm:w-14 shrink-0" aria-hidden="true" />
        </div>

        {/* Top-Down Animated Pallet Floor Grid (horizontally synced with container scale box above) */}
        <AnimatePresence>
          {showPallets && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="relative z-10 mt-10 sm:mt-11 pt-3.5 sm:pt-4 border-t border-white/10"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-200 mb-2">
                <span className="font-semibold">
                  {isTr ? 'Kuş Bakışı Taban Palet Dizilimi' : 'Top-Down Floor Pallet Layout'}
                </span>
                <span className="font-mono text-amber-300 font-bold">
                  {activePalletCount} {isTr ? 'Adet' : 'Units'}
                </span>
              </div>
              <div className="flex items-stretch gap-2 sm:gap-5">
                <div className="w-4 sm:w-7 md:w-8 lg:w-9 shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <motion.div
                    animate={{ width: `${widthPct}%` }}
                    transition={{ type: 'spring', stiffness: 170, damping: 22 }}
                    className="rounded-md sm:rounded-lg border border-white/20 bg-slate-900/90 p-1 sm:p-1.5"
                  >
                    <div className="grid grid-flow-col grid-rows-2 gap-0.5 sm:gap-1">
                      {Array.from({ length: activePalletCount }).map((_, idx) => (
                        <motion.div
                          key={`${active.id}-${palletType}-floor-${idx}`}
                          initial={{ opacity: 0, scale: 0.4 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{
                            type: 'spring',
                            stiffness: 320,
                            damping: 22,
                            delay: idx * 0.018,
                          }}
                          className="h-3.5 sm:h-5 rounded-[2px] sm:rounded-[3px] bg-gradient-to-br from-amber-300 to-amber-500 border border-amber-800/60 flex items-center justify-center text-[9px] font-bold text-amber-950 tabular-nums"
                        >
                          <span className="hidden sm:inline">{idx + 1}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>
                <div className="w-11 sm:w-14 shrink-0" aria-hidden="true" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Live Stats Strip (Full ISO Specs: 8 cards) */}
      <div className="mt-4 sm:mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <MoveHorizontal size={13} className="text-primary-600 shrink-0" />
            <span className="truncate">{isTr ? 'Genişlik (Dış / İç)' : 'Width (Ext / Int)'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums leading-snug">
            {fmt(active.widthM)} m{' '}
            <span className="block sm:inline text-[11px] sm:text-xs font-medium text-slate-500">/ {fmt(active.internalWidthM)} m</span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <ArrowLeftRight size={13} className="text-primary-600 shrink-0" />
            <span className="truncate">{isTr ? 'Uzunluk (Dış / İç)' : 'Length (Ext / Int)'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums leading-snug">
            {fmt(active.lengthM)} m{' '}
            <span className="block sm:inline text-[11px] sm:text-xs font-medium text-slate-500">/ {fmt(active.internalLengthM)} m</span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <ArrowUpDown size={13} className="text-amber-600 shrink-0" />
            <span className="truncate">{isTr ? 'Yükseklik (Dış / İç)' : 'Height (Ext / Int)'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums leading-snug">
            {fmt(active.heightM)} m{' '}
            <span className="block sm:inline text-[11px] sm:text-xs font-medium text-slate-500">/ {fmt(active.internalHeightM)} m</span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <DoorOpen size={13} className="text-indigo-600 shrink-0" />
            <span className="truncate">{isTr ? 'Kapı (G × Y)' : 'Door (W × H)'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums">
            {active.doorW !== null && active.doorH !== null
              ? `${fmt(active.doorW)} × ${fmt(active.doorH)} m`
              : isTr
              ? 'Açık Platform'
              : 'Open Platform'}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <Box size={13} className="text-emerald-600 shrink-0" />
            <span>{isTr ? 'Hacim' : 'Volume'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums">
            {active.volume !== null ? `${active.volume} m³` : isTr ? 'Gabari Dışı' : 'Out-of-Gauge'}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <Scale size={13} className="text-slate-600 shrink-0" />
            <span className="truncate">{isTr ? 'Boş Ağırlık (Dara)' : 'Tare Weight'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums">
            {active.tareKg.toLocaleString(isTr ? 'tr-TR' : 'en-US')} kg
          </div>
        </div>

        <div className="rounded-xl bg-primary-50/80 border border-primary-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-primary-700 font-semibold uppercase">
            <Weight size={13} className="text-primary-600 shrink-0" />
            <span className="truncate">{isTr ? 'Yük Kapasitesi' : 'Max Payload'}</span>
          </div>
          <div className="text-sm sm:text-lg font-black text-primary-700 mt-1 tabular-nums">
            {active.payloadKg.toLocaleString(isTr ? 'tr-TR' : 'en-US')} kg
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 sm:p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-600 font-semibold uppercase">
            <Layers size={13} className="text-secondary-500 shrink-0" />
            <span className="truncate">
              {palletType === 'euro'
                ? isTr
                  ? 'Euro Palet (1/2 Kat)'
                  : 'Euro Pallets (1/2T)'
                : isTr
                ? 'Std Palet (1/2 Kat)'
                : 'ISO Pallets (1/2T)'}
            </span>
          </div>
          <div className="text-sm sm:text-lg font-black text-dark-900 mt-1 tabular-nums leading-snug">
            {activePalletCount}{' '}
            <span className="block sm:inline text-[11px] sm:text-xs font-bold text-amber-700">/ {totalStackedPallets} {isTr ? 'Adet' : 'Units'}</span>
          </div>
        </div>
      </div>

      {/* Explanatory note */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-dark-700 bg-primary-50/70 rounded-xl px-4 py-3 border border-primary-200/80">
        <span className="font-bold text-primary-900">{isTr ? active.badgeTr : active.badgeEn}:</span>
        <span className="flex-1">{isTr ? active.noteTr : active.noteEn}</span>
      </div>
    </section>
  );
}
