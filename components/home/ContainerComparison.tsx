'use client';

import { Ruler, Box, Weight } from 'lucide-react';
import { containers } from '@/data/containers';
import { getTranslations, type Locale } from '@/lib/i18n';
import type { ContainerType, ContainerCategory } from './KonteynerScene';

const CONTAINER_DATA_BY_CATEGORY: Record<ContainerCategory, Array<{
  id: string;
  label: string;
  widthRatio: number;
  heightRatio: number;
  isPopular?: boolean;
  /** data/containers içinde kaydı olmayan tipler için (değerler: data/container-dimensions) */
  specs?: { length: number; volume: number; maxPayload: number };
}>> = {
  standard: [
    { id: '20dc', label: "20' DC", widthRatio: 0.5,  heightRatio: 0.89 },
    { id: '40dc', label: "40' DC", widthRatio: 1.0,  heightRatio: 0.89 },
    { id: '40hc', label: "40' HC", widthRatio: 1.0,  heightRatio: 1.0, isPopular: true },
    { id: '45hc', label: "45' HC", widthRatio: 1.12, heightRatio: 1.0 },
  ],
  reefer: [
    { id: '20rf', label: "20' Reefer",    widthRatio: 0.5,  heightRatio: 0.90, specs: { length: 6.06, volume: 28, maxPayload: 20800 } },
    { id: '40rf', label: "40' HC Reefer", widthRatio: 1.0,  heightRatio: 1.0, isPopular: true },
  ],
  flat_rack: [
    { id: '20fr', label: "20' Flat Rack", widthRatio: 0.5,  heightRatio: 0.89 },
    { id: '40fr', label: "40' Flat Rack", widthRatio: 1.0,  heightRatio: 0.89, isPopular: true },
  ],
  open_top: [
    { id: '20ot', label: "20' Open Top",  widthRatio: 0.5,  heightRatio: 0.89 },
    { id: '40ot', label: "40' Open Top",  widthRatio: 1.0,  heightRatio: 0.89, isPopular: true },
  ],
};

const CATEGORY_ACCENT: Record<ContainerCategory, { stroke: string; fill: string; textLight: string; textDark: string }> = {
  standard:  { stroke: '#3396cf', fill: 'rgba(0,105,180,0.12)',  textLight: 'text-primary-600', textDark: 'text-primary-200' },
  reefer:    { stroke: '#00bcd4', fill: 'rgba(0,188,212,0.12)',  textLight: 'text-cyan-700',    textDark: 'text-cyan-200'    },
  flat_rack: { stroke: '#e64a19', fill: 'rgba(230,74,25,0.12)',  textLight: 'text-orange-700',  textDark: 'text-orange-200'  },
  open_top:  { stroke: '#546e7a', fill: 'rgba(84,110,122,0.12)', textLight: 'text-slate-700',   textDark: 'text-slate-200'   },
};

function ContainerSilhouette({
  widthRatio,
  heightRatio,
  isPopular,
  category = 'standard',
}: {
  widthRatio: number;
  heightRatio: number;
  isPopular?: boolean;
  category?: ContainerCategory;
}) {
  const accent = CATEGORY_ACCENT[category];
  const svgW = 120;
  const svgH = 50;
  const maxW = 100;
  const maxH = 36;

  const w = maxW * widthRatio;
  const h = maxH * heightRatio;
  const x = (svgW - w) / 2;
  const y = svgH - h - 4;

  const isFlatRack = category === 'flat_rack';
  const isOpenTop  = category === 'open_top';

  return (
    <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-16 md:h-20" aria-hidden="true">
      {isFlatRack ? (
        <>
          <rect x={x} y={y + h - 6} width={w} height={6} rx={0.5}
            fill={accent.fill} stroke={accent.stroke} strokeWidth={1.2} />
          <rect x={x} y={y} width={6} height={h} rx={0.5}
            fill={accent.fill} stroke={accent.stroke} strokeWidth={1.0} />
          <rect x={x + w - 6} y={y} width={6} height={h} rx={0.5}
            fill={accent.fill} stroke={accent.stroke} strokeWidth={1.0} />
          <line x1={x + 6} y1={y + 4} x2={x + w - 6} y2={y + h - 6}
            stroke={accent.stroke} strokeWidth={0.6} opacity={0.4} />
          <line x1={x + w - 6} y1={y + 4} x2={x + 6} y2={y + h - 6}
            stroke={accent.stroke} strokeWidth={0.6} opacity={0.4} />
        </>
      ) : (
        <rect
          x={x} y={y} width={w} height={h} rx={1.5}
          fill={isPopular ? `${accent.fill.replace('0.12', '0.2')}` : accent.fill}
          stroke={accent.stroke} strokeWidth={1.2}
        />
      )}

      {isOpenTop && (
        <line x1={x} y1={y} x2={x + w} y2={y}
          stroke={accent.stroke} strokeWidth={1.2}
          strokeDasharray="3 3" opacity={0.7} />
      )}

      {!isFlatRack && (
        <>
          <line x1={x + w - 1} y1={y + 3} x2={x + w - 1} y2={y + h - 3}
            stroke={accent.stroke} strokeWidth={0.6} opacity={0.5} />
          <line x1={x + w - 4} y1={y + 3} x2={x + w - 4} y2={y + h - 3}
            stroke={accent.stroke} strokeWidth={0.6} opacity={0.5} />
        </>
      )}

      {[
        [x, y], [x + w - 4, y],
        [x, y + h - 3], [x + w - 4, y + h - 3],
      ].map(([cx, cy], i) => (
        <rect key={i} x={cx} y={cy} width={4} height={3} rx={0.5}
          fill={accent.stroke} opacity={0.3} />
      ))}

      {!isFlatRack && Array.from({ length: Math.floor(w / 6) }).map((_, i) => (
        <line key={i}
          x1={x + 6 + i * 6} y1={y + 2}
          x2={x + 6 + i * 6} y2={y + h - 2}
          stroke={accent.stroke} strokeWidth={0.3} opacity={0.15} />
      ))}

      {category === 'reefer' && (
        <rect x={x + w - 10} y={y + 4} width={6} height={h * 0.6} rx={0.5}
          fill={accent.stroke} opacity={0.25} />
      )}

      <line x1={10} y1={svgH - 3} x2={svgW - 10} y2={svgH - 3}
        stroke="#d1d5db" strokeWidth={0.5} strokeDasharray="2 2" />
    </svg>
  );
}

export default function ContainerComparison({
  locale = 'tr',
  selected,
  onSelect,
  variant = 'light',
  containerCategory = 'standard',
}: {
  locale?: Locale;
  selected?: ContainerType;
  onSelect?: (type: ContainerType) => void;
  variant?: 'light' | 'dark';
  containerCategory?: ContainerCategory;
}) {
  const isDark = variant === 'dark';
  const t = getTranslations(locale);
  const cc = t.containerComparison;
  const localeContainers = (containers as any)[locale] || (containers as any).tr;
  const accent = CATEGORY_ACCENT[containerCategory];
  const accentTextClass = isDark ? accent.textDark : accent.textLight;

  const containerData = CONTAINER_DATA_BY_CATEGORY[containerCategory];
  const isWide = containerCategory === 'standard';

  const categoryLabel: Record<ContainerCategory, { tr: string; en: string }> = {
    standard:  { tr: 'Uluslararası Dolaşımda, 20ft, 40ft, 40HC Konteyner Seçenekleri',  en: 'International SOC Containers: 20ft, 40ft, 40HC Options'  },
    reefer:    { tr: 'Soğutmalı Karşılaştırma',  en: 'Reefer Comparison'     },
    flat_rack: { tr: 'Flat Rack Karşılaştırma',  en: 'Flat Rack Comparison'  },
    open_top:  { tr: 'Open Top Karşılaştırma',   en: 'Open Top Comparison'   },
  };
  const sectionLabel = locale === 'tr' ? categoryLabel[containerCategory].tr : categoryLabel[containerCategory].en;

  return (
    <div className="mt-1 md:mt-6">
      <div className="flex justify-center mb-3">
        <h3 className={`text-xs md:text-sm uppercase tracking-[0.15em] font-semibold text-center ${isDark ? 'text-primary-200' : 'text-primary-700'}`}>
          {sectionLabel}
        </h3>
      </div>

      <div className={`grid gap-1.5 xl:gap-2 ${isWide ? 'grid-cols-4' : 'grid-cols-2'}`}>
        {containerData.map((cd) => {
          const data = localeContainers?.find((c: any) => c.id === cd.id);
          const specs = cd.specs ?? (data && {
            length: data.dimensions?.external?.length,
            volume: data.capacity?.volume,
            maxPayload: data.capacity?.maxPayload ?? 0,
          });

          return (
            <button
              type="button"
              key={cd.id}
              onClick={() => onSelect?.(cd.id as ContainerType)}
              aria-pressed={selected === cd.id}
              className={`relative text-left border rounded-xl p-2 xl:p-2.5 transition-all duration-200 group cursor-pointer ${
                isDark
                  ? selected === cd.id
                    ? 'bg-white/15 border-primary-400 shadow-md ring-2 ring-primary-400/30'
                    : 'bg-white/10 border-white/20 hover:border-primary-300 hover:bg-white/15'
                  : selected === cd.id
                    ? 'bg-white/90 shadow-md ring-2'
                    : 'bg-white/90 border-gray-200 hover:shadow-md'
              }`}
              style={selected === cd.id && !isDark ? {
                borderColor: accent.stroke,
              } : undefined}
            >
              {cd.isPopular && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
                  <span className="bg-red-700 text-white text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                    {cc?.popular || 'En Popüler'}
                  </span>
                </div>
              )}

              <ContainerSilhouette
                widthRatio={cd.widthRatio}
                heightRatio={cd.heightRatio}
                isPopular={cd.isPopular}
                category={containerCategory}
              />

              <p className={`text-center font-bold text-xs md:text-sm mt-1 mb-2 ${accentTextClass}`}>
                {cd.label}
              </p>

              {specs && (
                <div className="space-y-1.5">
                  <div className={`flex items-center gap-1.5 text-xs ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                    <Ruler size={12} className={`flex-shrink-0 ${accentTextClass}`} aria-hidden="true" />
                    <span className="truncate">{specs.length}m</span>
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                    <Box size={12} className={`flex-shrink-0 ${accentTextClass}`} aria-hidden="true" />
                    <span className="truncate">{specs.volume} m&sup3;</span>
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                    <Weight size={12} className={`flex-shrink-0 ${accentTextClass}`} aria-hidden="true" />
                    <span className="truncate">{(specs.maxPayload / 1000).toFixed(1)}t</span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
