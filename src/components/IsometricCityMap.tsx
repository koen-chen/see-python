import React from 'react';
import type { Chapter } from '../types';

interface IsometricCityMapProps {
  chapters: Chapter[];
  completedEpisodes: Set<number>;
  selectedChapterId: number;
  activeStageFilter: number | null; // null = all stages
  onSelectChapter: (chapterId: number) => void;
}

interface BuildingSlot {
  chapterId: number;
  // Isometric grid coordinates (col, row) projected onto SVG (x, y)
  x: number;
  y: number;
  w: number; // isometric half-width
  d: number; // isometric half-depth
  h: number; // extrusion height
  roofStyle: 'flat' | 'gable' | 'tower' | 'dome' | 'awning';
  district: 1 | 2 | 3 | 4;
}

// Hand-composed 19-building 2.5D isometric city layout along a continuous scenic loop:
// Stage 1 (Market Corner, bottom-left): 1..4
// Stage 2 (Riverfront & Transit, center-left to center): 5..9
// Stage 3 (Engineering & Bike Network, center-right): 10..14
// Stage 4 (Data Tower & City Agent Plaza, top-right): 15..19
const BUILDING_SLOTS: BuildingSlot[] = [
  // Stage 1: Market Corner (Persimmon / Warm Terracotta)
  { chapterId: 1, x: 175, y: 458, w: 42, d: 24, h: 52, roofStyle: 'awning', district: 1 },
  { chapterId: 2, x: 266, y: 498, w: 36, d: 21, h: 42, roofStyle: 'flat', district: 1 },
  { chapterId: 3, x: 356, y: 454, w: 36, d: 21, h: 46, roofStyle: 'gable', district: 1 },
  { chapterId: 4, x: 268, y: 406, w: 38, d: 22, h: 48, roofStyle: 'flat', district: 1 },

  // Stage 2: River & Bus Transit (Cerulean Cobalt)
  { chapterId: 5, x: 432, y: 378, w: 32, d: 19, h: 58, roofStyle: 'tower', district: 2 },
  { chapterId: 6, x: 526, y: 422, w: 44, d: 24, h: 44, roofStyle: 'flat', district: 2 },
  { chapterId: 7, x: 618, y: 462, w: 38, d: 22, h: 40, roofStyle: 'awning', district: 2 },
  { chapterId: 8, x: 528, y: 330, w: 40, d: 23, h: 56, roofStyle: 'gable', district: 2 },
  { chapterId: 9, x: 430, y: 282, w: 38, d: 22, h: 48, roofStyle: 'flat', district: 2 },

  // Stage 3: Service Hall, Archive & Bike Stations (Emerald Celadon)
  { chapterId: 10, x: 634, y: 282, w: 44, d: 25, h: 66, roofStyle: 'gable', district: 3 },
  { chapterId: 11, x: 726, y: 326, w: 38, d: 22, h: 52, roofStyle: 'flat', district: 3 },
  { chapterId: 12, x: 816, y: 368, w: 38, d: 22, h: 54, roofStyle: 'tower', district: 3 },
  { chapterId: 13, x: 734, y: 228, w: 42, d: 24, h: 62, roofStyle: 'flat', district: 3 },
  { chapterId: 14, x: 842, y: 278, w: 42, d: 24, h: 48, roofStyle: 'awning', district: 3 },

  // Stage 4: Data Ledger & City Agent Spire (Cobalt-Violet + Amber Beacon)
  { chapterId: 15, x: 944, y: 318, w: 38, d: 22, h: 60, roofStyle: 'flat', district: 4 },
  { chapterId: 16, x: 866, y: 184, w: 40, d: 23, h: 68, roofStyle: 'tower', district: 4 },
  { chapterId: 17, x: 966, y: 226, w: 40, d: 23, h: 64, roofStyle: 'flat', district: 4 },
  { chapterId: 18, x: 1044, y: 266, w: 38, d: 22, h: 56, roofStyle: 'gable', district: 4 },
  { chapterId: 19, x: 984, y: 138, w: 46, d: 26, h: 86, roofStyle: 'dome', district: 4 },
];

const DISTRICT_PALETTE: Record<
  1 | 2 | 3 | 4,
  { top: string; left: string; right: string; accent: string; wire: string }
> = {
  1: { top: '#FFA866', left: '#E85D2A', right: '#C24115', accent: '#FFF2DC', wire: '#E85D2A' },
  2: { top: '#74AEFF', left: '#276BE0', right: '#184BB0', accent: '#E8F2FF', wire: '#276BE0' },
  3: { top: '#5AD1AE', left: '#0C8C6C', right: '#06664E', accent: '#E3FAF3', wire: '#0C8C6C' },
  4: { top: '#9B8CFF', left: '#5B4BE7', right: '#3E2FB8', accent: '#F2EEFF', wire: '#5B4BE7' },
};

function isoBoxPaths(x: number, y: number, w: number, d: number, h: number) {
  // Base diamond centered at (x, y)
  const bRight = `${x + w},${y}`;
  const bBottom = `${x},${y + d}`;
  const bLeft = `${x - w},${y}`;

  // Top diamond shifted up by h
  const tTop = `${x},${y - d - h}`;
  const tRight = `${x + w},${y - h}`;
  const tBottom = `${x},${y + d - h}`;
  const tLeft = `${x - w},${y - h}`;

  return {
    topFace: `M ${tTop} L ${tRight} L ${tBottom} L ${tLeft} Z`,
    leftFace: `M ${tLeft} L ${tBottom} L ${bBottom} L ${bLeft} Z`,
    rightFace: `M ${tRight} L ${bRight} L ${bBottom} L ${tBottom} Z`,
    shadow: `M ${x - w - 6},${y + 4} L ${x},${y + d + 10} L ${x + w + 8},${y + 4} L ${x},${y - d + 4} Z`,
  };
}

export const IsometricCityMap: React.FC<IsometricCityMapProps> = ({
  chapters,
  completedEpisodes,
  selectedChapterId,
  activeStageFilter,
  onSelectChapter,
}) => {
  const chapterById = new Map(chapters.map((c) => [c.id, c]));

  // Sort back-to-front by base y so painter's algorithm renders 2.5D occlusion accurately!
  const sortedSlots = [...BUILDING_SLOTS].sort((a, b) => a.y - b.y);
  const selectedSlot =
    BUILDING_SLOTS.find((s) => s.chapterId === selectedChapterId) ?? BUILDING_SLOTS[0];

  return (
    <div className="diorama-canvas-wrap">
      <svg
        viewBox="0 0 1160 580"
        className="diorama-svg"
        role="img"
        aria-label="看见 Python 2.5D 微缩建造城市沙盘，包含 4 大街区和 19 座可交互建筑"
      >
        <defs>
          <pattern
            id="iso-grid"
            width="64"
            height="37"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 18.5 L 32 0 L 64 18.5 L 32 37 Z"
              fill="none"
              stroke="#132338"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id="river-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8CC7FF" />
            <stop offset="100%" stopColor="#4893F0" />
          </linearGradient>
          <linearGradient id="island-top" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EBF2F7" />
          </linearGradient>
        </defs>

        {/* Subtle drafting grid backdrop */}
        <rect x="0" y="0" width="1160" height="580" fill="url(#iso-grid)" />

        {/* Elevated Isometric City Slab (Monument Valley floating platform) */}
        <g className="city-slab" aria-hidden="true">
          {/* Deep slab shadow */}
          <polygon
            points="580,554 1110,270 580,46 50,270"
            fill="#132338"
            fillOpacity="0.06"
            transform="translate(0, 14)"
          />
          {/* Left thickness edge */}
          <polygon points="50,270 580,554 580,572 50,288" fill="#CBD7E2" />
          {/* Right thickness edge */}
          <polygon points="1110,270 580,554 580,572 1110,288" fill="#B5C5D4" />
          {/* Top platform face */}
          <polygon
            points="580,44 1110,270 580,554 50,270"
            fill="url(#island-top)"
            stroke="#C7D5E2"
            strokeWidth="1.5"
          />

          {/* 4 District Ground Pads (subtle tonal zoning) */}
          <polygon
            points="270,355 420,432 270,528 110,442"
            fill="#FFF0E5"
            fillOpacity="0.85"
          />
          <polygon
            points="515,242 695,335 580,492 375,388"
            fill="#EAF3FF"
            fillOpacity="0.85"
          />
          <polygon
            points="735,172 910,260 795,402 585,302"
            fill="#E5F7F1"
            fillOpacity="0.85"
          />
          <polygon
            points="960,92 1096,248 960,352 818,215"
            fill="#F0EEFF"
            fillOpacity="0.88"
          />

          {/* Winding River across the city between Stage 1/2 and Stage 2/3 */}
          <path
            d="M 295 190 C 370 250, 390 325, 455 375 C 510 415, 515 470, 565 538"
            fill="none"
            stroke="url(#river-grad)"
            strokeWidth="26"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M 295 190 C 370 250, 390 325, 455 375 C 510 415, 515 470, 565 538"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeDasharray="10 14"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Connecting City Transit & Learning Route Line */}
          <path
            d="M 175 458 L 266 498 L 356 454 L 268 406 L 432 378 L 526 422 L 618 462 L 528 330 L 430 282 L 634 282 L 726 326 L 816 368 L 734 228 L 842 278 L 944 318 L 866 184 L 966 226 L 1044 266 L 984 138"
            fill="none"
            stroke="#132338"
            strokeOpacity="0.18"
            strokeWidth="2.5"
            strokeDasharray="5 6"
            strokeLinejoin="round"
          />

          {/* District Architectural Labels on the Slab */}
          <text x="155" y="514" className="map-district-label" fill="#C24115">
            01 基础语法
          </text>
          <text x="415" y="458" className="map-district-label" fill="#184BB0">
            02 循环与容器
          </text>
          <text x="720" y="418" className="map-district-label" fill="#06664E">
            03 工程与类
          </text>
          <text x="955" y="362" className="map-district-label" fill="#3E2FB8">
            04 数据与 Agent
          </text>
        </g>

        {/* 19 Interactive Isometric Buildings */}
        {sortedSlots.map((slot) => {
          const ch = chapterById.get(slot.chapterId);
          if (!ch) return null;

          const doneCount = ch.episodeIds.filter((id) =>
            completedEpisodes.has(id)
          ).length;
          const isLit = doneCount === ch.episodeIds.length;
          const isStarted = doneCount > 0;
          const isFeaturedMvp = ch.id === 1;
          const isSelected = ch.id === selectedChapterId;
          const isDimmed =
            activeStageFilter !== null && ch.stageId !== activeStageFilter;

          // Chapter 1 starts materialized as our flagship open Bakery; others materialize once started/selected/lit!
          const isSolid = isLit || isStarted || isFeaturedMvp || isSelected;
          const pal = DISTRICT_PALETTE[slot.district];
          const lift = isSelected ? -8 : 0;
          const paths = isoBoxPaths(slot.x, slot.y + lift, slot.w, slot.d, slot.h);

          return (
            <g
              key={slot.chapterId}
              className={`iso-building ${isSelected ? 'is-selected' : ''} ${
                isDimmed ? 'is-dimmed' : ''
              } ${isSolid ? 'is-solid' : 'is-blueprint'}`}
              tabIndex={0}
              role="button"
              aria-label={`第 ${String(ch.id).padStart(2, '0')} 章 ${ch.name}，${ch.zone}，已完成 ${doneCount} 集`}
              aria-pressed={isSelected}
              onClick={() => onSelectChapter(ch.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectChapter(ch.id);
                }
              }}
            >
              {/* Ground drop shadow */}
              <path
                d={paths.shadow}
                fill="#132338"
                fillOpacity={isSelected ? 0.18 : 0.08}
              />

              {isSolid ? (
                <>
                  {/* Solid Monument-Valley extruded building */}
                  <path d={paths.leftFace} fill={pal.left} />
                  <path d={paths.rightFace} fill={pal.right} />
                  <path d={paths.topFace} fill={pal.top} />

                  {/* Roof architectural details */}
                  {slot.roofStyle === 'awning' && (
                    <path
                      d={`M ${slot.x - slot.w},${slot.y + lift - slot.h + 14} L ${slot.x},${slot.y + lift + slot.d - slot.h + 14} L ${slot.x - 4},${slot.y + lift + slot.d - slot.h + 23} L ${slot.x - slot.w - 4},${slot.y + lift - slot.h + 23} Z`}
                      fill="#FFFFFF"
                      fillOpacity="0.88"
                    />
                  )}
                  {slot.roofStyle === 'dome' && (
                    <circle
                      cx={slot.x}
                      cy={slot.y + lift - slot.h - 4}
                      r="14"
                      fill="#F5A524"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                  )}
                  {slot.roofStyle === 'tower' && (
                    <line
                      x1={slot.x}
                      y1={slot.y + lift - slot.h - 2}
                      x2={slot.x}
                      y2={slot.y + lift - slot.h - 22}
                      stroke={pal.right}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Warm glowing windows on right/left faces */}
                  <rect
                    x={slot.x - slot.w * 0.52}
                    y={slot.y + lift - slot.h * 0.52}
                    width="7"
                    height="9"
                    rx="1.5"
                    fill={isLit || isFeaturedMvp ? '#FFE182' : pal.accent}
                    fillOpacity="0.92"
                    transform={`skewY(28)`}
                    style={{ transformOrigin: `${slot.x}px ${slot.y + lift}px` }}
                  />
                  <rect
                    x={slot.x + slot.w * 0.25}
                    y={slot.y + lift - slot.h * 0.48}
                    width="8"
                    height="9"
                    rx="1.5"
                    fill={isLit || isFeaturedMvp ? '#FFE182' : pal.accent}
                    fillOpacity="0.82"
                  />
                </>
              ) : (
                <>
                  {/* Blueprint wireframe state for unstarted chapters */}
                  <path
                    d={paths.leftFace}
                    fill="#FFFFFF"
                    fillOpacity="0.58"
                    stroke={pal.wire}
                    strokeOpacity="0.48"
                    strokeWidth="1.25"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={paths.rightFace}
                    fill="#DCE6F0"
                    fillOpacity="0.52"
                    stroke={pal.wire}
                    strokeOpacity="0.48"
                    strokeWidth="1.25"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={paths.topFace}
                    fill="#FFFFFF"
                    fillOpacity="0.88"
                    stroke={pal.wire}
                    strokeOpacity="0.62"
                    strokeWidth="1.4"
                  />
                </>
              )}

              {/* Selection halo ring */}
              {isSelected && (
                <path
                  d={`M ${slot.x},${slot.y + lift - slot.d - slot.h - 4} L ${slot.x + slot.w + 4},${slot.y + lift - slot.h} L ${slot.x},${slot.y + lift + slot.d - slot.h + 4} L ${slot.x - slot.w - 4},${slot.y + lift - slot.h} Z`}
                  fill="none"
                  stroke="#132338"
                  strokeWidth="2.5"
                />
              )}

              {/* Crisp floating number plaque */}
              <g transform={`translate(${slot.x}, ${slot.y + lift - slot.h - slot.d - 10})`}>
                <rect
                  x="-15"
                  y="-11"
                  width="30"
                  height="19"
                  rx="6"
                  fill={isSelected ? '#132338' : '#FFFFFF'}
                  stroke={isSelected ? '#132338' : pal.left}
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="2.5"
                  textAnchor="middle"
                  className="iso-plaque-num"
                  fill={isSelected ? '#FFFFFF' : '#132338'}
                >
                  {String(ch.id).padStart(2, '0')}
                </text>
              </g>
            </g>
          );
        })}

        {/* Little Isometric Robot Guide perched next to the currently selected building */}
        <g
          className="iso-robot-guide"
          transform={`translate(${selectedSlot.x + selectedSlot.w + 8}, ${selectedSlot.y - selectedSlot.h - 24})`}
          aria-hidden="true"
        >
          <line x1="12" y1="-2" x2="12" y2="-10" stroke="#132338" strokeWidth="2.2" />
          <circle cx="12" cy="-12" r="3.5" fill="#F5A524" stroke="#132338" strokeWidth="1.6" />
          <rect
            x="0"
            y="-2"
            width="24"
            height="18"
            rx="6"
            fill="#FFFFFF"
            stroke="#132338"
            strokeWidth="2"
          />
          <rect x="4" y="2" width="16" height="9" rx="3" fill="#0C8C6C" />
          <circle cx="9" cy="6.5" r="1.5" fill="#FFFFFF" />
          <circle cx="15" cy="6.5" r="1.5" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};
