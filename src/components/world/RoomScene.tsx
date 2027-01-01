'use client';

import React from 'react';
import CompanionAvatar from '@/components/Companion';
import type { CompanionState } from '@/components/Companion';
import { CharacterArt } from '@/components/world/WorldCharacter';
import type { CharacterPose } from '@/components/world/WorldCharacter';
import { resolveAmbience, resolveSeason } from '@/lib/decor';
import {
  itemById,
  type AvatarExpression,
  type AvatarProfile,
  type RoomItem,
  type RoomTheme,
  type WorldState,
} from '@/lib/worldRoom';

const truncateTask = (title: string) =>
  title.length > 21 ? `${title.slice(0, 20).trimEnd()}...` : title;

const BOOK_COLORS = [
  '#b4532a',
  '#d99a4e',
  '#5d8168',
  '#3e5b82',
  '#776696',
  '#9b4a4a',
  '#e7d8bd',
  '#46536a',
  '#7c5a3c',
  '#a4b494',
];

function ShelfRow({
  baseline,
  seed,
  shelfItem,
  theme,
  index,
}: {
  baseline: number;
  seed: number;
  shelfItem: RoomItem;
  theme: RoomTheme;
  index: number;
}) {
  const books: { x: number; width: number; height: number; color: string; lean?: number }[] = [];
  let cursor = 84;
  let count = 0;
  while (cursor < 286 && count < 13) {
    const width = 11 + ((seed * 7 + count * 5 + index * 3) % 9);
    const height = 46 + ((seed * 11 + count * 13 + index * 7) % 30);
    if (cursor + width > 300 - (index === 0 ? 64 : 0)) break;
    const color = BOOK_COLORS[(seed + count * 3 + index * 2) % BOOK_COLORS.length];
    books.push({
      x: cursor,
      width,
      height,
      color,
      ...(count === 2 && index % 2 === 1 ? { lean: -8 } : {}),
    });
    cursor += width + 2 + (count % 4 === 0 ? 2 : 0);
    count += 1;
  }

  return (
    <g>
      {books.map((book) => (
        <g key={`${index}-${book.x}`}>
          <rect
            x={book.x}
            y={baseline - book.height}
            width={book.width}
            height={book.height}
            rx="2"
            fill={book.color}
            transform={book.lean ? `rotate(${book.lean} ${book.x + book.width} ${baseline})` : undefined}
          />
          <rect
            x={book.x + 2}
            y={baseline - book.height + 7}
            width={Math.max(2, book.width - 4)}
            height="2.5"
            fill="#ffffff"
            opacity="0.35"
            transform={book.lean ? `rotate(${book.lean} ${book.x + book.width} ${baseline})` : undefined}
          />
        </g>
      ))}

      {index === 0 && shelfItem.variant === 'books' && (
        <g>
          <circle cx="294" cy={baseline - 20} r="13" fill={theme.palette.outsideDay} opacity="0.85" />
          <circle cx="286" cy={baseline - 11} r="5" fill={theme.palette.outsideDayShade} opacity="0.8" />
          <rect x="288" y={baseline - 10} width="12" height="10" rx="2" fill="#b4532a" />
        </g>
      )}
      {index === 0 && shelfItem.variant === 'plants' && (
        <g>
          {[282, 300].map((x) => (
            <g key={x}>
              <path d={`M${x - 9} ${baseline} H${x + 9} L${x + 6} ${baseline - 14} H${x - 6} Z`} fill="#b4532a" />
              <ellipse cx={x} cy={baseline - 18} rx="9" ry="5" fill="#4d7c0f" />
              <ellipse cx={x + 3} cy={baseline - 24} rx="4" ry="6" fill="#65a30d" />
            </g>
          ))}
        </g>
      )}
      {index === 1 && shelfItem.variant === 'trophy' && (
        <g>
          <path d="M276 304 H304 V318 Q304 332 290 332 Q276 332 276 318 Z" fill="#fbbf24" />
          <path d="M304 308 H312 Q312 320 302 322" stroke="#fbbf24" strokeWidth="3.5" fill="none" />
          <rect x="285" y="332" width="10" height="4" rx="1.5" fill="#d97706" />
        </g>
      )}
      {index === 1 && shelfItem.variant === 'postcards' && (
        <g>
          {[270, 288, 306].map((x, cardIndex) => (
            <g key={x} transform={`rotate(${cardIndex === 1 ? 4 : -3} ${x + 10} 314)`}>
              <rect x={x} y="286" width="19" height="26" rx="2" fill="#f8fafc" stroke="#cbd5e1" />
              <rect x={x} y="286" width="19" height="6" fill={['#38bdf8', '#f9a8d4', '#fbbf24'][cardIndex]} />
            </g>
          ))}
        </g>
      )}
      {index === 2 && shelfItem.variant === 'stationery' && (
        <g>
          <rect x="270" y="390" width="34" height="34" rx="4" fill={theme.palette.accent} opacity="0.85" />
          <path d="M276 398 H297 M276 405 H292" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" />
          <rect x="282" y="402" width="5" height="26" rx="2" fill="#1e293b" transform="rotate(18 282 402)" />
        </g>
      )}
      {index === 3 && shelfItem.variant === 'vinyl' && (
        <g>
          {[252, 272, 292].map((x, recordIndex) => (
            <g key={x}>
              <circle cx={x} cy="508" r="17" fill="#1e293b" />
              <circle cx={x} cy="508" r="12" fill="none" stroke="#475569" strokeWidth="1.4" />
              <circle cx={x} cy="508" r="5" fill={['#f472b6', '#38bdf8', '#fbbf24'][recordIndex]} />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

function Bookshelf({
  theme,
  shelfItem,
}: {
  theme: RoomTheme;
  shelfItem: RoomItem;
}) {
  return (
    <g>
      <ellipse cx="198" cy="574" rx="138" ry="12" fill="#000000" opacity="0.16" />
      <rect x="64" y="120" width="270" height="446" rx="8" fill="#7a5539" />
      <rect x="72" y="128" width="254" height="430" rx="4" fill="#4a3424" />
      <rect x="82" y="136" width="234" height="414" fill="#2d2118" />
      <g fill="#a77a52">
        <rect x="82" y="224" width="234" height="8" />
        <rect x="82" y="330" width="234" height="8" />
        <rect x="82" y="436" width="234" height="8" />
        <rect x="82" y="540" width="234" height="10" />
      </g>
      <g fill="#8d6543" opacity="0.8">
        <rect x="64" y="120" width="14" height="446" />
        <rect x="320" y="120" width="14" height="446" />
        <rect x="64" y="120" width="270" height="14" rx="2" />
      </g>
      <rect x="78" y="130" width="242" height="6" fill={theme.palette.accent} opacity="0.35" />
      {[0, 1, 2, 3].map((index) => (
        <ShelfRow
          key={index}
          baseline={[220, 326, 432, 536][index]}
          seed={index + 3}
          shelfItem={shelfItem}
          theme={theme}
          index={index}
        />
      ))}
      {theme.palette.builtIn === 'library' && (
        <g opacity="0.8">
          <rect x="286" y="136" width="14" height="40" fill="#d7c3a1" />
          <path d="M286 140 H300" stroke="#d7c3a1" strokeWidth="2" />
        </g>
      )}
    </g>
  );
}

function WallArt({ item }: { item: RoomItem }) {
  const frame = item.colors.accent;
  if (item.variant === 'gallery') {
    return (
      <g>
        {[
          { x: 408, y: 102, w: 88, h: 110, bg: '#f8f4ea', shape: 'sun' },
          { x: 508, y: 122, w: 80, h: 64, bg: '#dbeafe', shape: 'hills' },
          { x: 600, y: 96, w: 74, h: 96, bg: '#fce7f3', shape: 'leaf' },
          { x: 512, y: 196, w: 108, h: 72, bg: '#fef3c7', shape: 'line' },
          { x: 634, y: 202, w: 64, h: 86, bg: '#e0f2fe', shape: 'mountain' },
        ].map((f) => (
          <g key={`${f.x}-${f.y}`}>
            <rect x={f.x - 3} y={f.y - 3} width={f.w + 6} height={f.h + 6} rx="3" fill="#000000" opacity="0.12" />
            <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="2" fill={frame} />
            <rect x={f.x + 6} y={f.y + 6} width={f.w - 12} height={f.h - 12} fill={f.bg} />
            {f.shape === 'sun' && <circle cx={f.x + f.w / 2} cy={f.y + f.h / 2} r="18" fill="#f59e0b" opacity="0.7" />}
            {f.shape === 'hills' && (
              <path d={`M${f.x + 8} ${f.y + f.h - 14} L${f.x + f.w / 2} ${f.y + 26} L${f.x + f.w - 8} ${f.y + f.h - 14} Z`} fill="#86efac" />
            )}
            {f.shape === 'leaf' && (
              <path d={`M${f.x + f.w / 2} ${f.y + f.h - 16} Q${f.x + 18} ${f.y + 30} ${f.x + f.w / 2} ${f.y + 22} Q${f.x + f.w - 18} ${f.y + 30} ${f.x + f.w / 2} ${f.y + f.h - 16} Z`} fill="#4d7c0f" opacity="0.75" />
            )}
            {f.shape === 'line' && (
              <path d={`M${f.x + 18} ${f.y + f.h - 22} Q${f.x + f.w / 2} ${f.y + 16} ${f.x + f.w - 18} ${f.y + f.h - 22}`} stroke="#334155" strokeWidth="2" fill="none" />
            )}
            {f.shape === 'mountain' && (
              <path d={`M${f.x + 10} ${f.y + f.h - 12} L${f.x + f.w / 2} ${f.y + 22} L${f.x + f.w - 10} ${f.y + f.h - 12} Z`} fill="#93c5fd" opacity="0.7" />
            )}
          </g>
        ))}
      </g>
    );
  }

  if (item.variant === 'botanical') {
    return (
      <g>
        {[402, 508, 614].map((x, index) => {
          const colors = ['#4d7c0f', '#b45309', '#65a30d'];
          return (
            <g key={x}>
              <rect x={x - 3} y="112" width="92" height="124" rx="3" fill="#000000" opacity="0.12" />
              <rect x={x} y="115" width="86" height="118" rx="2" fill={frame} />
              <rect x={x + 7} y="122" width="72" height="104" fill="#f7f5ec" />
              <path
                d={`M${x + 43} 212 C${x + 40} 186 ${x + 48} 164 ${x + 43} 142`}
                stroke={colors[index]}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              {[156, 170, 184, 198].map((y, leafIndex) => (
                <ellipse
                  key={y}
                  cx={x + 43 + (leafIndex % 2 === 0 ? -13 : 13)}
                  cy={y}
                  rx="11"
                  ry="5"
                  fill={colors[index]}
                  opacity="0.8"
                  transform={`rotate(${leafIndex % 2 === 0 ? -28 : 28} ${x + 43 + (leafIndex % 2 === 0 ? -13 : 13)} ${y})`}
                />
              ))}
            </g>
          );
        })}
      </g>
    );
  }

  const dimensions: Record<string, { x: number; y: number; w: number; h: number }> = {
    line: { x: 484, y: 104, w: 156, h: 128 },
    mountain: { x: 462, y: 98, w: 200, h: 138 },
    abstract: { x: 470, y: 100, w: 184, h: 136 },
    stars: { x: 488, y: 88, w: 150, h: 186 },
  };
  const d = dimensions[item.variant] ?? dimensions.line;
  return (
    <g>
      <rect x={d.x - 5} y={d.y + 4} width={d.w + 10} height={d.h + 10} rx="4" fill="#000000" opacity="0.14" />
      <rect x={d.x} y={d.y} width={d.w} height={d.h} rx="3" fill={frame} />
      <rect x={d.x + 10} y={d.y + 10} width={d.w - 20} height={d.h - 20} fill={item.colors.primary} />
      {item.variant === 'line' && (
        <>
          <circle cx={d.x + d.w / 2} cy={d.y + d.h / 2 - 12} r="22" fill="none" stroke={item.colors.secondary} strokeWidth="3" />
          <path
            d={`M${d.x + d.w / 2 - 28} ${d.y + d.h / 2 + 26} Q${d.x + d.w / 2} ${d.y + 34} ${d.x + d.w / 2 + 30} ${d.y + d.h / 2 + 26}`}
            fill="none"
            stroke={item.colors.secondary}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
      {item.variant === 'mountain' && (
        <>
          <circle cx={d.x + d.w - 34} cy={d.y + 36} r="14" fill="#fbbf24" opacity="0.85" />
          <path d={`M${d.x + 10} ${d.y + d.h - 10} L${d.x + d.w * 0.38} ${d.y + 46} L${d.x + d.w * 0.58} ${d.y + d.h - 10} Z`} fill={item.colors.secondary} />
          <path d={`M${d.x + d.w * 0.44} ${d.y + d.h - 10} L${d.x + d.w * 0.7} ${d.y + 66} L${d.x + d.w - 10} ${d.y + d.h - 10} Z`} fill="#60a5fa" opacity="0.6" />
        </>
      )}
      {item.variant === 'abstract' && (
        <>
          <circle cx={d.x + 58} cy={d.y + 54} r="28" fill={item.colors.secondary} opacity="0.85" />
          <path d={`M${d.x + 88} ${d.y + 32} Q${d.x + d.w - 24} ${d.y + 80} ${d.x + 130} ${d.y + d.h - 24}`} stroke={item.colors.accent} strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx={d.x + d.w - 44} cy={d.y + d.h - 38} r="16" fill="#e7c4b6" />
        </>
      )}
      {item.variant === 'stars' && (
        <>
          <circle cx={d.x + d.w / 2} cy={d.y + 54} r="25" fill="#fde68a" />
          <circle cx={d.x + d.w / 2 + 13} cy={d.y + 48} r="23" fill={item.colors.primary} />
          {[
            [26, 118],
            [44, 140],
            [110, 110],
            [122, 150],
            [76, 160],
            [34, 90],
            [116, 78],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={d.x + x} cy={d.y + y} r="2" fill="#fef3c7" />
          ))}
        </>
      )}
    </g>
  );
}

function WindowScenery({
  view,
  isNight,
  theme,
}: {
  view: WorldState['windowView'];
  isNight: boolean;
  theme: RoomTheme;
}) {
  const p = theme.palette;
  const far = isNight ? p.outsideNight : p.outsideDay;
  const near = isNight ? p.outsideNightShade : p.outsideDayShade;

  if (view === 'city') {
    const buildings = [
      [840, 270, 34, 100],
      [878, 230, 44, 140],
      [926, 254, 30, 116],
      [960, 206, 48, 164],
      [1012, 246, 36, 124],
      [1052, 224, 44, 146],
    ];
    return (
      <g>
        {buildings.map(([x, y, w, h], index) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height={h} fill={index % 2 === 0 ? far : near} />
            {Array.from({ length: 6 }).map((_, row) =>
              Array.from({ length: 3 }).map((__, col) => (
                <rect
                  key={`${row}-${col}`}
                  x={x + 6 + col * ((w - 12) / 3)}
                  y={y + 10 + row * 18}
                  width="5"
                  height="7"
                  fill={isNight ? '#fde68a' : '#ffffff'}
                  opacity={isNight ? (row + col + index) % 3 === 0 ? 0.85 : 0.3 : 0.35}
                />
              )),
            )}
          </g>
        ))}
      </g>
    );
  }

  if (view === 'mountains') {
    return (
      <g>
        <path d="M834 330 L920 184 L992 286 L1044 214 L1112 330 Z" fill={far} />
        <path d="M860 330 L942 206 L1004 294 L1062 236 L1110 330 Z" fill={near} opacity="0.85" />
        <path d="M900 224 L920 184 L942 224 L930 216 L922 232 L912 216 Z" fill="#f8fafc" opacity={isNight ? 0.45 : 0.85} />
        <path d="M1024 244 L1044 214 L1064 244 L1052 238 L1044 252 L1036 238 Z" fill="#f8fafc" opacity={isNight ? 0.4 : 0.8} />
      </g>
    );
  }

  if (view === 'lake') {
    return (
      <g>
        <path d="M834 258 L928 164 L1008 248 L1070 190 L1112 258 Z" fill={far} />
        <path d="M834 270 H1112 V342 H834 Z" fill={isNight ? '#1f3657' : '#8ecae6'} />
        <g stroke={isNight ? '#93c5fd' : '#ffffff'} strokeWidth="2" opacity="0.45" strokeLinecap="round">
          <path d="M876 292 H952" />
          <path d="M986 300 H1080" />
          <path d="M860 318 H930" />
          <path d="M980 324 H1054" />
        </g>
        {[860, 1082].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="258" width="6" height="26" fill={near} />
            <circle cx={x} cy="248" r="18" fill={near} />
          </g>
        ))}
      </g>
    );
  }

  if (view === 'forest') {
    return (
      <g>
        <path d="M834 320 Q930 274 1004 308 T1112 296 V340 H834 Z" fill={far} />
        {[856, 902, 954, 1006, 1058].map((x, index) => (
          <g key={x}>
            <rect x={x - 3} y={isNight ? 268 : 262} width="6" height={index % 2 === 0 ? 64 : 54} fill={near} />
            <path
              d={`M${x - 24} ${isNight ? 282 : 278} L${x} ${isNight ? 204 : 194} L${x + 24} ${isNight ? 282 : 278} Z`}
              fill={index % 2 === 0 ? near : far}
            />
            <path
              d={`M${x - 19} ${isNight ? 304 : 302} L${x} ${isNight ? 236 : 226} L${x + 19} ${isNight ? 304 : 302} Z`}
              fill={near}
              opacity="0.88"
            />
          </g>
        ))}
      </g>
    );
  }

  return (
    <g>
      <path d="M834 304 Q904 256 982 292 T1112 276 V342 H834 Z" fill={far} />
      <path d="M834 320 Q918 280 1002 310 T1112 304 V342 H834 Z" fill={near} opacity="0.85" />
      {[872, 1084].map((x, index) => (
        <g key={x}>
          <rect x={x - 3} y="282" width="6" height="42" fill={isNight ? '#172033' : '#7c5a3c'} />
          <circle cx={x} cy="268" r={index === 0 ? 22 : 18} fill={near} />
          <circle cx={x - 10} cy="278" r="12" fill={far} opacity="0.85" />
        </g>
      ))}
      <g fill={isNight ? '#334155' : '#fda4af'}>
        <circle cx="946" cy="318" r="3" />
        <circle cx="976" cy="306" r="2.5" />
        <circle cx="1024" cy="320" r="3" />
        <circle cx="992" cy="330" r="2.2" />
      </g>
    </g>
  );
}

function Weather({ ambience }: { ambience: ReturnType<typeof resolveAmbience> }) {
  if (ambience === 'clear') return null;
  if (ambience === 'rain') {
    return (
      <g clipPath="url(#world-window-clip)">
        {Array.from({ length: 12 }).map((_, index) => {
          const x = 844 + ((index * 29) % 248);
          const y = 78 + ((index * 41) % 190);
          return (
            <line
              key={index}
              x1={x}
              y1={y}
              x2={x - 5}
              y2={y + 17}
              stroke="#bae6fd"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
              className="world-rain"
              style={{ animationDelay: `${(index % 7) * 0.24}s` }}
            />
          );
        })}
      </g>
    );
  }
  if (ambience === 'snow') {
    return (
      <g clipPath="url(#world-window-clip)" fill="#ffffff">
        {Array.from({ length: 16 }).map((_, index) => (
          <circle
            key={index}
            cx={842 + ((index * 37) % 252)}
            cy={78 + ((index * 43) % 190)}
            r={1.3 + (index % 3) * 0.55}
            opacity="0.88"
            className="world-snow"
            style={{ animationDelay: `${(index % 8) * 0.5}s` }}
          />
        ))}
      </g>
    );
  }
  if (ambience === 'fireflies') {
    return (
      <g clipPath="url(#world-window-clip)">
        {Array.from({ length: 9 }).map((_, index) => (
          <circle
            key={index}
            cx={852 + ((index * 43) % 238)}
            cy={104 + ((index * 47) % 180)}
            r="1.8"
            fill="#fde68a"
            className="world-firefly"
            style={{ animationDelay: `${(index % 5) * 0.7}s` }}
          />
        ))}
      </g>
    );
  }
  if (ambience === 'leaves') {
    return (
      <g clipPath="url(#world-window-clip)">
        {Array.from({ length: 10 }).map((_, index) => (
          <ellipse
            key={index}
            cx={854 + ((index * 41) % 230)}
            cy={96 + ((index * 37) % 180)}
            rx="3.6"
            ry="2"
            fill={index % 2 === 0 ? '#f59e0b' : '#ea580c'}
            opacity="0.85"
            className="world-leaf"
            style={{ animationDelay: `${(index % 6) * 0.6}s` }}
          />
        ))}
      </g>
    );
  }
  return (
    <g clipPath="url(#world-window-clip)">
      {Array.from({ length: 11 }).map((_, index) => (
        <ellipse
          key={index}
          cx={850 + ((index * 39) % 236)}
          cy={100 + ((index * 31) % 170)}
          rx="3.2"
          ry="1.8"
          fill={index % 2 === 0 ? '#f9a8d4' : '#fbcfe8'}
          opacity="0.9"
          className="world-petal"
          style={{ animationDelay: `${(index % 6) * 0.55}s` }}
        />
      ))}
    </g>
  );
}

function PetScene({
  pet,
  companionState,
}: {
  pet: RoomItem;
  companionState: CompanionState;
}) {
  if (pet.variant === 'momo') {
    return (
      <svg x="196" y="612" width="102" height="102" viewBox="0 0 96 96" overflow="visible">
        <CompanionAvatar state={companionState} decorative />
      </svg>
    );
  }
  if (pet.variant === 'cat') {
    return (
      <g className="world-pet">
        <ellipse cx="248" cy="676" rx="54" ry="26" fill={pet.colors.primary} />
        <circle cx="292" cy="646" r="27" fill={pet.colors.primary} />
        <path d="M276 626 L284 602 L296 620 Z" fill={pet.colors.primary} />
        <path d="M296 620 L310 600 L314 628 Z" fill={pet.colors.primary} />
        <path d="M282 645 Q288 650 294 645 M302 645 Q308 650 314 645" stroke="#3b2a20" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M292 653 L296 656 L300 653" stroke="#fca5a5" strokeWidth="2" fill="none" />
        <path d="M308 676 Q334 668 340 642" stroke={pet.colors.secondary} strokeWidth="9" strokeLinecap="round" fill="none" />
        <ellipse cx="272" cy="676" rx="8" ry="5" fill={pet.colors.accent} opacity="0.85" />
        <ellipse cx="216" cy="682" rx="6" ry="4" fill={pet.colors.secondary} opacity="0.5" />
      </g>
    );
  }
  if (pet.variant === 'bunny') {
    return (
      <g className="world-pet">
        <ellipse cx="252" cy="678" rx="46" ry="24" fill={pet.colors.primary} />
        <circle cx="292" cy="650" r="24" fill={pet.colors.primary} />
        <ellipse cx="282" cy="612" rx="9" ry="28" fill={pet.colors.primary} transform="rotate(-8 282 612)" />
        <ellipse cx="306" cy="614" rx="9" ry="28" fill={pet.colors.primary} transform="rotate(8 306 614)" />
        <ellipse cx="282" cy="614" rx="4.5" ry="19" fill={pet.colors.accent} transform="rotate(-8 282 614)" />
        <ellipse cx="306" cy="616" rx="4.5" ry="19" fill={pet.colors.accent} transform="rotate(8 306 616)" />
        <circle cx="286" cy="648" r="2.4" fill="#3b2a20" />
        <circle cx="300" cy="648" r="2.4" fill="#3b2a20" />
        <circle cx="293" cy="656" r="2" fill="#f9a8d4" />
        <circle cx="224" cy="684" r="8" fill={pet.colors.secondary} />
      </g>
    );
  }
  return (
    <g className="world-pet">
      <ellipse cx="250" cy="678" rx="44" ry="23" fill={pet.colors.secondary} />
      <ellipse cx="288" cy="654" rx="26" ry="22" fill={pet.colors.primary} />
      <path d="M268 640 L276 614 L290 634 Z" fill={pet.colors.primary} />
      <path d="M292 632 L306 612 L310 642 Z" fill={pet.colors.primary} />
      <path d="M270 652 Q278 666 290 654 Z" fill={pet.colors.accent} />
      <circle cx="300" cy="650" r="2.6" fill="#3b2a20" />
      <circle cx="282" cy="650" r="2.2" fill="#3b2a20" />
      <path d="M250 678 Q286 670 304 694 Q284 704 254 692 Z" fill={pet.colors.primary} />
      <path d="M206 678 Q172 660 176 634" stroke={pet.colors.primary} strokeWidth="18" strokeLinecap="round" fill="none" />
      <path d="M176 634 Q174 624 182 622" stroke={pet.colors.accent} strokeWidth="7" strokeLinecap="round" fill="none" />
    </g>
  );
}

export default function RoomScene({
  state,
  theme,
  avatar,
  characterPose,
  characterExpression,
  stage,
  flowers,
  deskTasks,
  deskTaskCount,
  companionState,
}: {
  state: WorldState;
  theme: RoomTheme;
  avatar: AvatarProfile;
  characterPose: CharacterPose;
  characterExpression?: AvatarExpression;
  stage: number;
  flowers: number;
  deskTasks: string[];
  deskTaskCount: number;
  companionState: CompanionState;
}) {
  const p = theme.palette;
  const hour = new Date().getHours();
  const isNight =
    state.timeOfDay === 'night' ||
    (state.timeOfDay === 'auto' && (hour < 7 || hour >= 19));
  const season = resolveSeason(state.season);
  const ambience = resolveAmbience(state.ambience, season);
  const wallpaper = itemById(state.equip.wallpaper) ?? itemById('classic')!;
  const rug = itemById(state.equip.rug) ?? itemById('classic')!;
  const desk = itemById(state.equip.desk) ?? itemById('oak')!;
  const lighting = itemById(state.equip.lighting) ?? itemById('classic')!;
  const shelfItem = itemById(state.equip.shelf) ?? itemById('books')!;
  const plantItem = itemById(state.equip.plant) ?? itemById('fern')!;
  const artItem = itemById(state.equip.art) ?? itemById('minimal')!;
  const curtainItem = itemById(state.equip.curtain) ?? itemById('linen')!;
  const petItem = itemById(state.equip.pet) ?? itemById('momo')!;
  const seasonalItem = itemById(state.equip.seasonal) ?? itemById('lights')!;
  const skyTop = isNight ? p.skyNightTop : p.skyDayTop;
  const skyBottom = isNight ? p.skyNightBottom : p.skyDayBottom;
  const lampOn = state.lampOn;
  const screenTasks = deskTasks.slice(0, 3);
  const stageLabel = ['Seedling', 'Sprout', 'Sapling', 'Blooming', 'Flourishing', 'Tree'][stage] ?? 'Seedling';
  const lampGlow = lighting.colors.accent;
  const lampShade = lighting.colors.primary;
  const plantHeight = 70 + stage * 34;

  const ariaLabel = `A ${theme.name.toLowerCase()} with a ${stageLabel} plant, a ${season} window with ${ambience === 'clear' ? 'clear glass' : ambience}, ${avatar.hairStyle} haired character ${characterPose === 'desk' ? 'at the desk' : characterPose === 'reading' ? 'reading' : characterPose === 'relaxing' ? 'relaxing' : 'celebrating'}, and ${deskTaskCount} tasks for today`;

  return (
    <svg
      viewBox="0 0 1200 760"
      role="img"
      aria-label={ariaLabel}
      className="h-auto w-full block"
    >
      <defs>
        <linearGradient id="world-wall-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.wall} />
          <stop offset="100%" stopColor={p.wallShade} />
        </linearGradient>
        <linearGradient id="world-floor-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.floor} />
          <stop offset="100%" stopColor={p.floorShade} />
        </linearGradient>
        <linearGradient id="world-desk-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={desk.colors.primary} />
          <stop offset="100%" stopColor={desk.colors.secondary} />
        </linearGradient>
        <linearGradient id="world-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id="world-beam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isNight ? '#bfdbfe' : '#fff7e6'} stopOpacity={isNight ? 0.16 : 0.3} />
          <stop offset="100%" stopColor={isNight ? '#bfdbfe' : '#fff7e6'} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="world-lamp-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={lampGlow} stopOpacity="0.5" />
          <stop offset="55%" stopColor={lampGlow} stopOpacity="0.18" />
          <stop offset="100%" stopColor={lampGlow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="world-window-light" cx="0.5" cy="0.2" r="0.8">
          <stop offset="0%" stopColor={isNight ? '#c7d2fe' : '#ffffff'} stopOpacity={isNight ? 0.22 : 0.4} />
          <stop offset="100%" stopColor={isNight ? '#c7d2fe' : '#ffffff'} stopOpacity="0" />
        </radialGradient>
        <clipPath id="world-window-clip">
          <rect x="834" y="86" width="276" height="288" rx="8" />
        </clipPath>
        <filter id="world-soft-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000000" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Room shell */}
      <rect width="1200" height="560" fill="url(#world-wall-grad)" />
      {/* Wallpaper tint and pattern */}
      <rect width="1200" height="560" fill={wallpaper.colors.primary} opacity="0.16" />
      {(wallpaper.variant === 'stripe' || wallpaper.variant === 'plaster') && (
        <g stroke={wallpaper.colors.accent} strokeWidth={wallpaper.variant === 'stripe' ? 2 : 1} opacity={wallpaper.variant === 'stripe' ? 0.16 : 0.14}>
          {Array.from({ length: 26 }).map((_, index) => (
            <line key={index} x1={index * 48 + 20} y1="0" x2={index * 48 + 20} y2="560" strokeDasharray={wallpaper.variant === 'plaster' ? '2 22' : undefined} />
          ))}
        </g>
      )}
      {wallpaper.variant === 'wash' && (
        <rect width="1200" height="560" fill={wallpaper.colors.primary} opacity="0.22" />
      )}
      {wallpaper.variant === 'botanical' && (
        <g fill={wallpaper.colors.accent} opacity="0.24">
          {Array.from({ length: 30 }).map((_, index) => {
            const x = 40 + ((index * 97) % 1160);
            const y = 30 + ((index * 67) % 500);
            return (
              <g key={index} transform={`rotate(${(index % 2 === 0 ? -24 : 24)} ${x} ${y})`}>
                <ellipse cx={x} cy={y} rx="11" ry="4.5" />
                <ellipse cx={x + 14} cy={y - 6} rx="9" ry="3.8" />
              </g>
            );
          })}
        </g>
      )}
      {wallpaper.variant === 'stars' && (
        <g fill={wallpaper.colors.accent} opacity="0.55">
          {Array.from({ length: 42 }).map((_, index) => (
            <circle key={index} cx={24 + ((index * 89) % 1152)} cy={20 + ((index * 71) % 520)} r={index % 4 === 0 ? 2 : 1.2} />
          ))}
        </g>
      )}

      {/* Wall panelling, trim, and built-in theme details */}
      {p.panelStyle === 'panels' && (
        <g stroke={p.wallLine} strokeWidth="2" fill="none" opacity="0.55">
          {[120, 360, 600, 720].map((x) => (
            <rect key={x} x={x} y="40" width="150" height="360" rx="4" />
          ))}
        </g>
      )}
      {p.panelStyle === 'library' && (
        <g>
          <rect y="430" width="1200" height="130" fill="#17271f" opacity="0.55" />
          <g stroke={p.trim} strokeWidth="2" opacity="0.28" fill="none">
            {Array.from({ length: 9 }).map((_, index) => (
              <rect key={index} x={index * 140 + 20} y="452" width="100" height="82" rx="3" />
            ))}
          </g>
        </g>
      )}
      {p.panelStyle === 'plaster' && (
        <g fill={p.wallLine} opacity="0.15">
          {Array.from({ length: 40 }).map((_, index) => (
            <circle key={index} cx={20 + ((index * 113) % 1160)} cy={20 + ((index * 79) % 520)} r="1.2" />
          ))}
        </g>
      )}

      <rect y="446" width="1200" height="10" fill={p.trim} opacity="0.55" />
      <rect y="546" width="1200" height="16" fill={p.trim} opacity="0.8" />
      <rect y="560" width="1200" height="200" fill="url(#world-floor-grad)" />
      <g stroke={p.floorLine} strokeWidth="1.5" opacity="0.32">
        <path d="M0 610 H1200 M0 668 H1200 M0 726 H1200" />
        <path d="M180 560 L120 760 M460 560 L440 760 M780 560 L800 760 M1060 560 L1120 760" />
      </g>

      {/* Light beam from window */}
      <path d="M806 60 L1160 60 L980 760 L420 760 Z" fill="url(#world-beam)" opacity={isNight ? 0.5 : 0.85} />
      <rect width="1200" height="760" fill={p.ambient} />
      {isNight && <rect width="1200" height="760" fill="#0b1226" opacity="0.22" />}

      {/* Bookshelf */}
      <Bookshelf theme={theme} shelfItem={shelfItem} />
      {theme.palette.builtIn === 'plants' && (
        <g>
          <path d="M72 148 C54 158 58 188 78 192" stroke="#4d7c0f" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="66" cy="166" rx="12" ry="5" fill="#65a30d" />
          <ellipse cx="92" cy="180" rx="10" ry="4" fill="#4d7c0f" />
          <path d="M332 160 C352 176 350 206 330 214" stroke="#4d7c0f" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="342" cy="180" rx="11" ry="4.5" fill="#65a30d" />
        </g>
      )}
      {theme.palette.builtIn === 'studio' && (
        <g>
          <rect x="352" y="112" width="34" height="56" rx="3" fill="#fef3c7" stroke="#8b5e3c" strokeWidth="3" />
          <circle cx="369" cy="136" r="10" fill="#d97757" opacity="0.8" />
        </g>
      )}

      {/* Wall art */}
      <WallArt item={artItem} />

      {/* Window */}
      <g>
        <rect x="818" y="66" width="312" height="332" rx="16" fill={p.trim} opacity="0.95" />
        <rect x="826" y="74" width="296" height="316" rx="12" fill={desk.colors.accent} opacity="0.68" />
        <rect x="834" y="86" width="276" height="288" rx="8" fill="url(#world-sky-grad)" />
        <g clipPath="url(#world-window-clip)">
          <circle
            cx={isNight ? 1046 : 1074}
            cy={isNight ? 134 : 128}
            r={isNight ? 20 : 22}
            fill={isNight ? '#e2e8f0' : '#fde68a'}
            opacity="0.95"
          />
          {isNight && (
            <g fill="#f8fafc">
              {[
                [866, 118],
                [900, 144],
                [944, 104],
                [996, 158],
                [1030, 112],
                [1082, 178],
                [880, 186],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={x % 2 === 0 ? 1.6 : 1.2} opacity="0.85" />
              ))}
            </g>
          )}
          {!isNight && (
            <g fill="#ffffff" opacity="0.72">
              <ellipse cx="882" cy="128" rx="24" ry="9" />
              <ellipse cx="902" cy="122" rx="16" ry="7" />
              <ellipse cx="1012" cy="182" rx="26" ry="9" />
              <ellipse cx="1034" cy="176" rx="16" ry="6" />
            </g>
          )}
          <WindowScenery view={state.windowView} isNight={isNight} theme={theme} />
          <Weather ambience={ambience} />
          <rect x="834" y="86" width="276" height="288" fill="url(#world-window-light)" />
        </g>
        <rect x="968" y="86" width="7" height="288" fill={p.trim} opacity="0.85" />
        <rect x="834" y="226" width="276" height="6" fill={p.trim} opacity="0.85" />
        <rect x="826" y="74" width="296" height="316" rx="12" fill="none" stroke={p.trim} strokeWidth="4" opacity="0.5" />
        <rect x="800" y="394" width="348" height="18" rx="6" fill={desk.colors.accent} opacity="0.8" />
        <rect x="800" y="394" width="348" height="7" rx="3" fill="#ffffff" opacity="0.2" />
        {/* Sill plant */}
        <g>
          <path d="M1058 394 H1092 L1086 372 H1064 Z" fill="#f2e4d4" />
          <ellipse cx="1075" cy="362" rx="16" ry="8" fill="#4d7c0f" />
          <ellipse cx="1078" cy="352" rx="8" ry="12" fill="#65a30d" />
          <ellipse cx="1065" cy="358" rx="11" ry="5" fill="#65a30d" transform="rotate(-28 1065 358)" />
        </g>
      </g>

      {/* Curtains */}
      <g>
        <rect x="780" y="42" width="384" height="8" rx="4" fill={p.trim} opacity="0.9" />
        <circle cx="784" cy="46" r="8" fill={p.trim} />
        <circle cx="1160" cy="46" r="8" fill={p.trim} />
        <g opacity={curtainItem.variant === 'sheer' ? 0.55 : 0.95}>
          <path d="M798 52 H842 Q834 210 842 402 H798 Q806 220 798 52 Z" fill={curtainItem.colors.primary} />
          <path d="M812 52 Q806 220 814 402" stroke={curtainItem.colors.secondary} strokeWidth="4" fill="none" opacity="0.6" />
          <path d="M1104 52 H1148 Q1140 220 1148 402 H1104 Q1112 210 1104 52 Z" fill={curtainItem.colors.primary} />
          <path d="M1120 52 Q1126 220 1118 402" stroke={curtainItem.colors.secondary} strokeWidth="4" fill="none" opacity="0.6" />
          {curtainItem.variant === 'velvet' && (
            <>
              <path d="M824 52 Q820 228 826 402" stroke={curtainItem.colors.accent} strokeWidth="3" fill="none" opacity="0.35" />
              <path d="M1132 52 Q1136 228 1130 402" stroke={curtainItem.colors.accent} strokeWidth="3" fill="none" opacity="0.35" />
            </>
          )}
          {curtainItem.variant === 'linen' && (
            <path d="M808 52 Q802 230 810 402 M1126 52 Q1132 230 1124 402" stroke={curtainItem.colors.secondary} strokeWidth="2" fill="none" opacity="0.45" />
          )}
        </g>
      </g>

      {/* Seasonal decorations */}
      {seasonalItem.variant === 'lights' && (
        <g>
          <path d="M16 30 Q260 62 500 32 T980 40 T1186 28" fill="none" stroke={p.trim} strokeWidth="2" opacity="0.55" />
          {Array.from({ length: 19 }).map((_, index) => {
            const x = 26 + index * 62;
            const y = 36 + Math.sin(index * 0.8) * 13;
            return (
              <g key={index}>
                <circle cx={x} cy={y + 5} r="3.4" fill={['#fde68a', '#fca5a5', '#86efac'][index % 3]} opacity="0.95" />
                <circle cx={x} cy={y + 5} r="10" fill={seasonalItem.colors.primary} opacity="0.14" />
              </g>
            );
          })}
        </g>
      )}
      {seasonalItem.variant === 'garland' && (
        <g>
          <path d="M360 44 Q560 94 760 44" stroke={seasonalItem.colors.accent} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" />
          {Array.from({ length: 12 }).map((_, index) => {
            const t = index / 11;
            const x = 368 + t * 384;
            const y = 48 + Math.sin(t * Math.PI) * 44;
            const color = season === 'autumn' ? ['#f59e0b', '#ea580c', '#fbbf24'][index % 3] : season === 'winter' ? ['#f8fafc', '#dbeafe', '#fca5a5'][index % 3] : season === 'spring' ? ['#f9a8d4', '#fbcfe8', '#86efac'][index % 3] : ['#86efac', '#fbbf24', '#f9a8d4'][index % 3];
            return <ellipse key={index} cx={x} cy={y} rx="8" ry="4" fill={color} transform={`rotate(${index % 2 === 0 ? 24 : -24} ${x} ${y})`} />;
          })}
        </g>
      )}
      {seasonalItem.variant === 'wreath' && (
        <g>
          <circle cx="756" cy="136" r="36" fill="none" stroke={seasonalItem.colors.primary} strokeWidth="14" opacity="0.9" />
          <circle cx="756" cy="136" r="36" fill="none" stroke={seasonalItem.colors.secondary} strokeWidth="6" strokeDasharray="6 10" />
          <circle cx="756" cy="136" r="36" fill="none" stroke={seasonalItem.colors.accent} strokeWidth="4" strokeDasharray="1 14" strokeLinecap="round" />
        </g>
      )}
      {seasonalItem.variant === 'blossom' && (
        <g>
          <path d="M64 110 Q190 150 332 108" stroke="#7c5a3c" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
          {Array.from({ length: 10 }).map((_, index) => {
            const x = 82 + index * 26;
            const y = 112 + Math.sin(index * 0.7) * 12;
            return <circle key={index} cx={x} cy={y} r={index % 2 === 0 ? 5 : 3.8} fill={index % 2 === 0 ? seasonalItem.colors.primary : seasonalItem.colors.secondary} opacity="0.9" />;
          })}
        </g>
      )}

      {/* Rug */}
      <g>
        <ellipse cx="650" cy="682" rx="474" ry="62" fill="#000000" opacity="0.16" />
        <ellipse cx="650" cy="674" rx="470" ry="60" fill={rug.colors.primary} />
        {rug.variant === 'border' && (
          <>
            <ellipse cx="650" cy="674" rx="438" ry="48" fill="none" stroke={rug.colors.accent} strokeWidth="6" opacity="0.8" />
            <ellipse cx="650" cy="674" rx="410" ry="40" fill="none" stroke={rug.colors.secondary} strokeWidth="3" opacity="0.7" />
          </>
        )}
        {rug.variant === 'solid' && (
          <ellipse cx="650" cy="674" rx="420" ry="44" fill={rug.colors.accent} opacity="0.16" />
        )}
        {rug.variant === 'kilim' && (
          <g opacity="0.8">
            <ellipse cx="650" cy="674" rx="420" ry="44" fill="none" stroke={rug.colors.accent} strokeWidth="4" />
            {Array.from({ length: 8 }).map((_, index) => {
              const x = 320 + index * 95;
              return (
                <path
                  key={x}
                  d={`M${x} 674 L${x + 28} 646 L${x + 56} 674 L${x + 28} 702 Z`}
                  fill="none"
                  stroke={index % 2 === 0 ? rug.colors.accent : rug.colors.secondary}
                  strokeWidth="4"
                />
              );
            })}
          </g>
        )}
        {rug.variant === 'vintage' && (
          <g opacity="0.55">
            <ellipse cx="650" cy="674" rx="430" ry="46" fill="none" stroke={rug.colors.accent} strokeWidth="5" strokeDasharray="12 10" />
            <ellipse cx="650" cy="674" rx="340" ry="32" fill={rug.colors.accent} opacity="0.25" />
          </g>
        )}
      </g>

      {/* Decorative plant (left foreground) */}
      <g>
        {plantItem.variant === 'fern' && (
          <g>
            <ellipse cx="124" cy="736" rx="48" ry="10" fill="#000000" opacity="0.13" />
            <path d="M86 700 H162 L152 742 H96 Z" fill={plantItem.colors.accent} />
            <rect x="82" y="692" width="84" height="12" rx="4" fill="#9a3412" />
            {[-1, 0, 1].map((direction) => (
              <g key={direction}>
                <path d={`M124 692 Q${124 + direction * 30} 652 ${124 + direction * 48} 606`} stroke={plantItem.colors.secondary} strokeWidth="5" fill="none" strokeLinecap="round" />
                {[0, 1, 2, 3].map((index) => (
                  <ellipse key={index} cx={124 + direction * (12 + index * 9)} cy={684 - index * 20} rx="12" ry="5" fill={plantItem.colors.primary} transform={`rotate(${direction * (30 + index * 8)} ${124 + direction * (12 + index * 9)} ${684 - index * 20})`} />
                ))}
              </g>
            ))}
          </g>
        )}
        {plantItem.variant === 'monstera' && (
          <g>
            <ellipse cx="124" cy="736" rx="54" ry="11" fill="#000000" opacity="0.14" />
            <path d="M80 686 H168 L156 742 H92 Z" fill="#e7e5e4" />
            <rect x="76" y="678" width="96" height="12" rx="4" fill="#d6d3d1" />
            <path d="M124 678 Q116 604 132 548" stroke={plantItem.colors.secondary} strokeWidth="6" fill="none" strokeLinecap="round" />
            {[
              [90, 642, -30],
              [160, 650, 28],
              [88, 588, -40],
              [166, 596, 38],
              [128, 556, 0],
            ].map(([x, y, rotate], index) => (
              <g key={index} transform={`rotate(${rotate} ${x} ${y})`}>
                <ellipse cx={x} cy={y} rx="27" ry="15" fill={plantItem.colors.primary} />
                <path d={`M${x - 22} ${y} H${x + 22}`} stroke={plantItem.colors.secondary} strokeWidth="2.5" opacity="0.6" />
                <ellipse cx={x} cy={y - 10} rx="10" ry="5" fill={plantItem.colors.secondary} opacity="0.25" />
              </g>
            ))}
          </g>
        )}
        {plantItem.variant === 'fiddle' && (
          <g>
            <ellipse cx="124" cy="736" rx="52" ry="11" fill="#000000" opacity="0.14" />
            <path d="M84 680 H164 L152 742 H96 Z" fill="#e7e5e4" />
            <rect x="80" y="672" width="88" height="12" rx="4" fill="#d6d3d1" />
            <path d="M124 672 Q116 566 124 474" stroke="#7c5a3c" strokeWidth="6" fill="none" strokeLinecap="round" />
            {[
              [96, 588, -24],
              [152, 572, 28],
              [92, 520, -30],
              [154, 508, 32],
              [124, 478, 0],
            ].map(([x, y, rotate], index) => (
              <ellipse key={index} cx={x} cy={y} rx="24" ry="14" fill={plantItem.colors.primary} transform={`rotate(${rotate} ${x} ${y})`} />
            ))}
          </g>
        )}
        {plantItem.variant === 'ivy' && (
          <g>
            <path d="M352 128 Q374 190 352 278 Q340 344 370 398" stroke={plantItem.colors.secondary} strokeWidth="4" fill="none" strokeLinecap="round" />
            {Array.from({ length: 10 }).map((_, index) => {
              const y = 156 + index * 25;
              const x = 356 + Math.sin(index * 1.4) * 20;
              return <path key={index} d={`M${x} ${y} q-14 -6 -18 6 q10 12 18 4 q10 10 18 -4 q-4 -12 -18 -6 Z`} fill={index % 2 === 0 ? plantItem.colors.primary : plantItem.colors.secondary} />;
            })}
            <g transform="translate(104 640)">
              <path d="M0 40 H46 L42 96 H6 Z" fill="#b4532a" />
              <path d="M20 40 Q8 6 24 -22 Q36 4 28 40 Z" fill={plantItem.colors.primary} />
            </g>
          </g>
        )}
        {plantItem.variant === 'blossom' && (
          <g>
            <ellipse cx="124" cy="736" rx="34" ry="8" fill="#000000" opacity="0.12" />
            <path d="M100 676 Q106 706 102 726 H146 Q142 704 148 676 Z" fill="#e2e8f0" />
            <path d="M124 678 Q110 632 92 584 M124 678 Q132 622 154 584 M124 678 Q122 632 124 566" stroke="#7c5a3c" strokeWidth="4" fill="none" strokeLinecap="round" />
            {[
              [94, 590, 0],
              [114, 640, 0],
              [152, 592, 0],
              [136, 628, 0],
              [124, 570, 0],
              [108, 604, 0],
              [140, 604, 0],
            ].map(([x, y], index) => (
              <g key={index}>
                {[0, 72, 144, 216, 288].map((angle) => {
                  const radians = (angle * Math.PI) / 180;
                  return <circle key={angle} cx={x + Math.cos(radians) * 6} cy={y + Math.sin(radians) * 6} r="4" fill={plantItem.colors.primary} opacity="0.9" />;
                })}
                <circle cx={x} cy={y} r="3" fill="#fde68a" />
              </g>
            ))}
          </g>
        )}
        {plantItem.variant === 'olive' && (
          <g>
            <ellipse cx="124" cy="736" rx="48" ry="10" fill="#000000" opacity="0.13" />
            <path d="M88 690 H160 L150 742 H98 Z" fill="#e7e5e4" />
            <rect x="84" y="682" width="80" height="12" rx="4" fill="#d6d3d1" />
            <path d="M124 682 Q112 598 124 530" stroke="#7c5a3c" strokeWidth="8" fill="none" strokeLinecap="round" />
            <circle cx="96" cy="574" r="30" fill={plantItem.colors.secondary} />
            <circle cx="150" cy="566" r="32" fill={plantItem.colors.primary} />
            <circle cx="124" cy="528" r="36" fill={plantItem.colors.primary} />
            <circle cx="112" cy="552" r="30" fill={plantItem.colors.secondary} opacity="0.85" />
          </g>
        )}
      </g>

      {/* Chair and character */}
      <g>
        <ellipse cx="728" cy="704" rx="134" ry="16" fill="#000000" opacity="0.14" />
        <rect x="640" y="350" width="190" height="200" rx="42" fill={desk.colors.accent} opacity="0.75" />
        <rect x="654" y="366" width="162" height="170" rx="32" fill={desk.colors.secondary} opacity="0.6" />
        <rect x="626" y="554" width="16" height="134" rx="6" fill={desk.colors.accent} />
        <rect x="834" y="554" width="16" height="134" rx="6" fill={desk.colors.accent} />
        <svg x="608" y="270" width="228" height="312" viewBox="0 0 220 300" overflow="visible">
          <CharacterArt
            avatar={avatar}
            pose={characterPose}
            expression={characterExpression}
            showLegs={false}
          />
        </svg>
      </g>

      {/* Desk */}
      <g>
        <ellipse cx="670" cy="712" rx="344" ry="20" fill="#000000" opacity="0.16" />
        <rect x="360" y="542" width="600" height="20" rx="10" fill={desk.colors.secondary} />
        <rect x="344" y="520" width="640" height="24" rx="10" fill="url(#world-desk-grad)" />
        <rect x="344" y="520" width="640" height="7" rx="3.5" fill="#ffffff" opacity="0.18" />
        <rect x="378" y="560" width="18" height="140" rx="6" fill={desk.colors.accent} />
        <rect x="930" y="560" width="18" height="140" rx="6" fill={desk.colors.accent} />
        <rect x="396" y="620" width="534" height="10" rx="5" fill={desk.colors.accent} opacity="0.55" />
        <rect x="744" y="560" width="152" height="42" rx="8" fill={desk.colors.secondary} />
        <circle cx="820" cy="581" r="4" fill={desk.colors.primary} opacity="0.85" />
      </g>

      {/* Laptop showing today's tasks */}
      <g>
        <rect x="420" y="510" width="176" height="10" rx="4" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
        <rect x="432" y="374" width="152" height="138" rx="10" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
        <rect x="442" y="384" width="132" height="94" rx="5" fill="#f8fafc" />
        <text x="452" y="402" fontSize="9" fontWeight="800" fill="#0f172a" fontFamily="system-ui, sans-serif">
          TODAY
        </text>
        <text x="562" y="402" fontSize="7.5" fontWeight="700" textAnchor="end" fill="#64748b" fontFamily="system-ui, sans-serif">
          {deskTaskCount} open
        </text>
        {screenTasks.length === 0 ? (
          <text x="452" y="428" fontSize="8" fill="#64748b" fontFamily="system-ui, sans-serif">
            A clear desk
          </text>
        ) : (
          screenTasks.map((task, index) => (
            <g key={`${task}-${index}`}>
              <circle cx="454" cy={419 + index * 17} r="2.6" fill={index === 0 ? '#ef4444' : '#cbd5e1'} />
              <text x="462" y={422 + index * 17} fontSize="7.6" fill="#334155" fontFamily="system-ui, sans-serif">
                {truncateTask(task)}
              </text>
            </g>
          ))
        )}
        <rect x="488" y="494" width="40" height="5" rx="2" fill="#334155" />
        <circle cx="508" cy="386" r="2" fill="#22c55e" />
      </g>

      {/* Desk accessories */}
      <g>
        <g transform="translate(364 492)">
          <rect width="48" height="28" rx="4" fill="#fef3c7" stroke="#fcd34d" />
          <path d="M8 8 H38 M8 14 H32 M8 20 H24" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        </g>
        <g>
          <rect x="856" y="492" width="44" height="9" rx="2" fill="#7c3aed" />
          <rect x="860" y="484" width="38" height="8" rx="2" fill="#f59e0b" />
          <rect x="854" y="500" width="48" height="9" rx="2" fill="#0f766e" />
        </g>
        <g>
          <rect x="906" y="486" width="22" height="30" rx="5" fill="#fb7185" />
          <path d="M928 493 Q938 497 928 507" stroke="#fb7185" strokeWidth="4" fill="none" />
          <ellipse cx="917" cy="486" rx="10" ry="3" fill="#fecdd3" />
          <g fill="none" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" className="world-steam">
            <path d="M912 479 Q906 471 913 463" />
            <path d="M921 478 Q915 468 923 460" />
          </g>
        </g>
        {/* Desk lamp */}
        <g>
          <ellipse cx="968" cy="500" rx="20" ry="7" fill="#000000" opacity="0.12" />
          <rect x="962" y="454" width="8" height="64" rx="4" fill={lampShade} />
          <rect x="944" y="512" width="44" height="7" rx="3.5" fill={lampShade} />
          <path d="M936 456 H996 L982 418 H950 Z" fill={lampShade} />
          <path d="M950 418 H982 L975 406 H957 Z" fill={lighting.colors.secondary} opacity="0.6" />
          {lampOn && (
            <>
              <ellipse cx="966" cy="452" rx="92" ry="66" fill="url(#world-lamp-glow)" />
              <ellipse cx="966" cy="444" rx="36" ry="18" fill={lampGlow} opacity="0.35" />
            </>
          )}
          {lighting.variant === 'fairy' && (
            <g>
              <path d="M922 406 Q966 386 1010 410" stroke={lighting.colors.secondary} strokeWidth="2" fill="none" />
              {[934, 950, 966, 982, 998].map((x, index) => (
                <circle key={x} cx={x} cy={402 - Math.sin(index * 0.8) * 8} r="3" fill={lighting.colors.primary} />
              ))}
            </g>
          )}
          {lighting.variant === 'moon' && (
            <circle cx="966" cy="438" r="17" fill={lighting.colors.primary} opacity="0.95" />
          )}
        </g>
        {seasonalItem.variant === 'snowglobe' && (
          <g transform="translate(742 480)">
            <rect x="-4" y="20" width="34" height="8" rx="3" fill="#8b5e3c" />
            <circle cx="13" cy="8" r="17" fill={seasonalItem.colors.primary} opacity="0.85" />
            <circle cx="13" cy="8" r="14" fill="none" stroke={seasonalItem.colors.secondary} strokeWidth="2" />
            <path d="M4 14 Q13 4 22 14 Z" fill="#ffffff" opacity="0.8" />
            <circle cx="8" cy="2" r="1.2" fill="#ffffff" />
            <circle cx="18" cy="4" r="1" fill="#ffffff" />
          </g>
        )}
      </g>

      {/* Main growth plant (right foreground) */}
      <g>
        <ellipse cx="1082" cy="742" rx="72" ry="12" fill="#000000" opacity="0.14" />
        <path d="M1040 690 H1124 L1110 744 H1054 Z" fill={p.accent} />
        <rect x="1034" y="680" width="96" height="14" rx="6" fill={p.accent} opacity="0.75" />
        <g className="plant-sway">
          <path
            d={`M1082 684 C1074 ${684 - plantHeight * 0.4}, 1090 ${684 - plantHeight * 0.72}, 1082 ${684 - plantHeight}`}
            stroke={p.outsideDayShade}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          {Array.from({ length: Math.min(12, 4 + stage * 2) }).map((_, index) => {
            const t = (index + 0.7) / (Math.min(12, 4 + stage * 2) + 0.4);
            const y = 684 - plantHeight * t;
            const side = index % 2 === 0 ? -1 : 1;
            const x = 1082 + side * (16 + t * 34);
            const scale = 0.6 + t * 0.6;
            return (
              <ellipse
                key={index}
                cx={x}
                cy={y}
                rx={22 * scale}
                ry={9 * scale}
                fill={index % 2 === 0 ? p.outsideDay : p.outsideDayShade}
                transform={`rotate(${side * 30} ${x} ${y})`}
                opacity="0.95"
              />
            );
          })}
          {Array.from({ length: stage >= 3 ? flowers : 0 }).map((_, index) => {
            const x = 1058 + index * 22;
            const y = 684 - plantHeight + 18 + index * 14;
            return (
              <g key={index} transform={`translate(${x} ${y})`}>
                {[0, 72, 144, 216, 288].map((angle) => {
                  const radians = (angle * Math.PI) / 180;
                  return <circle key={angle} cx={Math.cos(radians) * 7} cy={Math.sin(radians) * 7} r="5.5" fill="#fda4af" />;
                })}
                <circle r="4" fill="#fbbf24" />
              </g>
            );
          })}
        </g>
      </g>

      {/* Pet on the rug */}
      <PetScene pet={petItem} companionState={companionState} />
    </svg>
  );
}
