'use client';

import React from 'react';
import {
  AVATAR_HAIR_COLORS,
  AVATAR_OUTFITS,
  AVATAR_SHOES,
  AVATAR_SKINS,
} from '@/lib/worldRoom';
import type {
  AvatarAccessory,
  AvatarExpression,
  AvatarProfile,
} from '@/lib/worldRoom';

export type CharacterPose = 'desk' | 'reading' | 'relaxing' | 'celebrate';

function HairBack({
  style,
  color,
  shade,
}: {
  style: AvatarProfile['hairStyle'];
  color: string;
  shade: string;
}) {
  if (style === 'waves') {
    return (
      <path
        d="M66 92 C58 120 58 152 68 176 C78 166 82 148 82 128 L138 128 C138 148 142 166 152 176 C162 152 162 120 154 92 C150 58 128 42 110 42 C92 42 70 58 66 92 Z"
        fill={shade}
      />
    );
  }
  if (style === 'bob') {
    return (
      <path
        d="M68 88 C64 110 66 132 74 146 L146 146 C154 132 156 110 152 88 C148 56 128 42 110 42 C92 42 72 56 68 88 Z"
        fill={shade}
      />
    );
  }
  if (style === 'braids') {
    return (
      <>
        <path d="M72 88 C68 62 88 44 110 44 C132 44 152 62 148 88 Z" fill={shade} />
        {[0, 1, 2, 3].map((index) => (
          <g key={index}>
            <ellipse cx="70" cy={122 + index * 18} rx="9" ry="12" fill={color} />
            <ellipse cx="150" cy={122 + index * 18} rx="9" ry="12" fill={color} />
            <path
              d={`M62 ${126 + index * 18} Q70 ${132 + index * 18} 78 ${126 + index * 18}`}
              stroke={shade}
              strokeWidth="2"
              fill="none"
              opacity="0.6"
            />
            <path
              d={`M142 ${126 + index * 18} Q150 ${132 + index * 18} 158 ${126 + index * 18}`}
              stroke={shade}
              strokeWidth="2"
              fill="none"
              opacity="0.6"
            />
          </g>
        ))}
      </>
    );
  }
  if (style === 'curly') {
    return (
      <g fill={shade}>
        {[
          [78, 68, 20],
          [102, 48, 22],
          [130, 52, 20],
          [148, 78, 18],
          [64, 98, 17],
          [156, 104, 17],
          [70, 128, 16],
          [150, 132, 16],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    );
  }
  if (style === 'bun') {
    return (
      <>
        <circle cx="110" cy="48" r="21" fill={shade} />
        <path d="M72 92 C72 64 90 46 110 46 C130 46 148 64 148 92 Z" fill={shade} />
      </>
    );
  }
  return null;
}

function HairFront({
  style,
  color,
  shade,
}: {
  style: AvatarProfile['hairStyle'];
  color: string;
  shade: string;
}) {
  if (style === 'short') {
    return (
      <>
        <path
          d="M76 88 C74 58 92 42 114 44 C138 44 148 64 144 90 C138 76 128 68 112 68 C98 68 86 76 76 88 Z"
          fill={color}
        />
        <path d="M112 52 C126 56 136 66 139 78 C130 66 120 62 108 60 Z" fill="#ffffff" opacity="0.16" />
      </>
    );
  }
  if (style === 'bun') {
    return (
      <>
        <path
          d="M74 94 C70 66 88 48 112 48 C134 48 148 64 146 92 C134 74 122 68 110 68 C96 68 84 78 74 94 Z"
          fill={color}
        />
        <path d="M86 62 C96 54 118 52 132 62" stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.16" />
      </>
    );
  }
  if (style === 'curly') {
    return (
      <g fill={color}>
        {[
          [84, 72, 17],
          [104, 56, 18],
          [126, 58, 17],
          [142, 78, 15],
          [76, 92, 13],
          [90, 80, 12],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    );
  }
  if (style === 'braids') {
    return (
      <>
        <path
          d="M76 90 C74 62 90 46 112 46 C134 46 148 62 144 88 C136 72 124 66 110 66 C96 66 86 74 76 90 Z"
          fill={color}
        />
        <path d="M112 44 L110 66" stroke={shade} strokeWidth="4" strokeLinecap="round" />
      </>
    );
  }
  if (style === 'waves') {
    return (
      <>
        <path
          d="M74 96 C72 66 90 46 112 46 C136 46 148 64 146 94 C138 80 130 72 118 70 C114 78 110 82 104 86 C96 76 86 82 74 96 Z"
          fill={color}
        />
        <path d="M82 74 C94 60 118 55 136 68" stroke="#ffffff" strokeWidth="3.5" fill="none" opacity="0.16" />
      </>
    );
  }
  return (
    <>
      <path
        d="M74 94 C72 64 90 46 112 46 C136 46 148 64 146 94 C138 78 128 70 112 70 C98 70 86 78 74 94 Z"
        fill={color}
      />
      <path d="M84 70 C96 58 118 54 136 64" stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.15" />
    </>
  );
}

function Face({
  expression,
  skin,
  shade,
  blush,
}: {
  expression: AvatarExpression;
  skin: string;
  shade: string;
  blush: string;
}) {
  const closedEyes = expression === 'happy' || expression === 'sleepy';
  return (
    <>
      <ellipse cx="110" cy="98" rx="33" ry="37" fill={skin} />
      <path
        d="M82 118 C92 132 126 134 138 116 C130 134 96 136 82 118 Z"
        fill={shade}
        opacity="0.35"
      />
      <circle cx="77" cy="102" r="7" fill={skin} />
      <circle cx="143" cy="102" r="7" fill={skin} />
      <circle cx="77" cy="102" r="3.5" fill={shade} opacity="0.35" />
      <circle cx="143" cy="102" r="3.5" fill={shade} opacity="0.35" />
      <ellipse cx="96" cy="107" rx="7" ry="4" fill={blush} opacity={expression === 'happy' ? 0.55 : 0.32} />
      <ellipse cx="124" cy="107" rx="7" ry="4" fill={blush} opacity={expression === 'happy' ? 0.55 : 0.32} />
      <ellipse cx="102" cy="88" rx="12" ry="5" fill="#ffffff" opacity="0.16" />

      {closedEyes ? (
        expression === 'happy' ? (
          <>
            <path d="M87 99 Q94 93 101 99" stroke="#2d2430" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M119 99 Q126 93 133 99" stroke="#2d2430" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M87 100 Q94 104 101 100" stroke="#2d2430" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M119 100 Q126 104 133 100" stroke="#2d2430" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </>
        )
      ) : (
        <>
          <ellipse cx="94" cy="97" rx="3.4" ry="4.4" fill="#2d2430" />
          <ellipse cx="126" cy="97" rx="3.4" ry="4.4" fill="#2d2430" />
          <circle cx="95.2" cy="95.6" r="1" fill="#ffffff" opacity="0.85" />
          <circle cx="127.2" cy="95.6" r="1" fill="#ffffff" opacity="0.85" />
        </>
      )}

      <path
        d={
          expression === 'focused'
            ? 'M85 86 L101 88 M119 88 L135 86'
            : expression === 'sleepy'
              ? 'M86 86 Q95 83 102 87 M118 87 Q125 83 134 86'
              : 'M86 88 Q94 84 102 87 M118 87 Q126 84 134 88'
        }
        stroke={shade}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
      <path d="M110 99 Q107 106 112 108" stroke={shade} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />

      {expression === 'happy' ? (
        <path d="M100 116 Q110 126 120 116 Q110 130 100 116 Z" fill="#7c3f45" />
      ) : expression === 'smile' ? (
        <path d="M101 117 Q110 124 119 117" stroke="#7c3f45" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      ) : expression === 'focused' ? (
        <path d="M103 119 H117" stroke="#7c3f45" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : expression === 'sleepy' ? (
        <ellipse cx="110" cy="119" rx="3.4" ry="4" fill="#7c3f45" opacity="0.8" />
      ) : (
        <path d="M103 117 Q110 122 117 117" stroke="#7c3f45" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      )}
    </>
  );
}

function Accessory({
  accessory,
  outfitAccent,
}: {
  accessory: AvatarAccessory;
  outfitAccent: string;
}) {
  if (accessory === 'glasses') {
    return (
      <g>
        <circle cx="94" cy="99" r="13" fill="rgba(255,255,255,0.16)" stroke="#33313a" strokeWidth="2.4" />
        <circle cx="126" cy="99" r="13" fill="rgba(255,255,255,0.16)" stroke="#33313a" strokeWidth="2.4" />
        <path d="M107 98 Q110 95 113 98" stroke="#33313a" strokeWidth="2.2" fill="none" />
        <path d="M81 97 L73 95 M139 97 L147 95" stroke="#33313a" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  }
  if (accessory === 'headphones') {
    return (
      <g>
        <path d="M72 94 C72 56 148 56 148 94" stroke="#2d2f3a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="62" y="84" width="18" height="30" rx="9" fill="#2d2f3a" />
        <rect x="140" y="84" width="18" height="30" rx="9" fill="#2d2f3a" />
        <rect x="67" y="90" width="8" height="18" rx="4" fill={outfitAccent} opacity="0.75" />
        <rect x="145" y="90" width="8" height="18" rx="4" fill={outfitAccent} opacity="0.75" />
      </g>
    );
  }
  if (accessory === 'scarf') {
    return (
      <g>
        <path d="M82 132 Q110 152 138 132 L142 150 Q110 170 78 150 Z" fill={outfitAccent} />
        <path d="M122 150 L132 202 L116 206 L110 154 Z" fill={outfitAccent} opacity="0.9" />
        <path d="M128 160 L134 198" stroke="#000000" strokeWidth="1.5" opacity="0.12" />
      </g>
    );
  }
  return null;
}

export function CharacterArt({
  avatar,
  pose: poseOverride,
  expression: expressionOverride,
  showLegs = true,
}: {
  avatar: AvatarProfile;
  pose?: CharacterPose;
  expression?: AvatarExpression;
  showLegs?: boolean;
}) {
  const skin = AVATAR_SKINS.find((item) => item.id === avatar.skin) ?? AVATAR_SKINS[0];
  const hair = AVATAR_HAIR_COLORS.find((item) => item.id === avatar.hairColor) ?? AVATAR_HAIR_COLORS[0];
  const outfit = AVATAR_OUTFITS.find((item) => item.id === avatar.outfit) ?? AVATAR_OUTFITS[0];
  const shoes = AVATAR_SHOES.find((item) => item.id === avatar.shoes) ?? AVATAR_SHOES[0];
  const pose: CharacterPose =
    poseOverride ?? (avatar.pose === 'desk' ? 'desk' : avatar.pose === 'reading' ? 'reading' : 'relaxing');
  const expression: AvatarExpression =
    expressionOverride ??
    (pose === 'celebrate' ? 'happy' : avatar.expression);
  const outfitLabel =
    AVATAR_OUTFITS.find((item) => item.id === avatar.outfit)?.label ?? 'Outfit';
  const pants = '#3f4b5c';

  const renderLegs = () => (
    <g>
      <path d="M76 226 Q70 250 76 276 L94 276 Q96 250 96 228 Z" fill={pants} />
      <path d="M124 226 Q126 250 128 276 L146 276 Q150 250 144 226 Z" fill={pants} />
      <path d="M76 226 Q94 234 96 228" stroke="#111827" strokeWidth="2" opacity="0.15" fill="none" />
      <path d="M124 226 Q126 234 144 226" stroke="#111827" strokeWidth="2" opacity="0.15" fill="none" />
      <g>
        <path d="M70 274 H98 Q102 286 94 290 H68 Q62 284 70 274 Z" fill={shoes.main} />
        <path d="M64 285 H98 Q98 290 94 291 H66 Q61 289 64 285 Z" fill={shoes.shade} />
        <path d="M120 274 H146 Q154 284 148 290 H122 Q114 286 120 274 Z" fill={shoes.main} />
        <path d="M118 285 H152 Q154 289 150 291 H122 Q116 290 118 285 Z" fill={shoes.shade} />
      </g>
    </g>
  );

  const renderTorso = () => (
    <g>
      <path
        d="M66 166 Q64 148 86 143 L134 143 Q156 148 154 166 L158 226 Q132 238 110 238 Q88 238 62 226 Z"
        fill={outfit.main}
      />
      <path
        d="M66 166 Q64 148 86 143 L92 143 Q78 174 80 230 L62 226 Z"
        fill={outfit.shade}
        opacity="0.55"
      />
      <path
        d="M154 166 Q156 148 134 143 L128 143 Q142 174 140 230 L158 226 Z"
        fill={outfit.shade}
        opacity="0.4"
      />
      <path d="M84 228 Q110 236 136 228" stroke={outfit.shade} strokeWidth="2" fill="none" opacity="0.5" />

      {avatar.outfit === 'knit' && (
        <>
          <path d="M92 146 Q110 158 128 146" stroke={outfit.accent} strokeWidth="5" fill="none" opacity="0.9" />
          {[88, 100, 122, 134].map((x) => (
            <path key={x} d={`M${x} 214 L${x - 2} 230`} stroke={outfit.accent} strokeWidth="2" opacity="0.3" />
          ))}
        </>
      )}

      {avatar.outfit === 'cardigan' && (
        <>
          <path d="M94 146 L110 168 L126 146 L122 238 L110 244 L98 238 Z" fill={outfit.accent} />
          <path d="M94 146 L98 238 M126 146 L122 238" stroke={outfit.shade} strokeWidth="3" />
          {[176, 198, 220].map((y) => (
            <circle key={y} cx="110" cy={y} r="2.6" fill={outfit.shade} />
          ))}
          <rect x="74" y="206" width="18" height="14" rx="3" fill={outfit.shade} opacity="0.35" />
          <rect x="128" y="206" width="18" height="14" rx="3" fill={outfit.shade} opacity="0.35" />
        </>
      )}

      {avatar.outfit === 'studio' && (
        <>
          <path d="M94 145 L110 162 L126 145 L134 151 L110 170 L86 151 Z" fill={outfit.accent} />
          <path d="M110 168 V234" stroke={outfit.shade} strokeWidth="2.2" opacity="0.6" />
          {[182, 202, 222].map((y) => (
            <circle key={y} cx="110" cy={y} r="2.3" fill={outfit.accent} opacity="0.85" />
          ))}
          <path d="M84 146 L70 166 L82 172" fill={outfit.accent} opacity="0.85" />
          <path d="M136 146 L146 166 L136 172" fill={outfit.accent} opacity="0.85" />
        </>
      )}

      {avatar.outfit === 'hoodie' && (
        <>
          <path d="M86 145 Q110 170 134 145 Q132 178 110 182 Q88 178 86 145 Z" fill={outfit.shade} />
          <path d="M104 148 L100 178 M116 148 L120 178" stroke={outfit.accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M82 206 Q110 200 138 206 L138 226 Q110 234 82 226 Z" fill={outfit.shade} opacity="0.65" />
        </>
      )}

      {avatar.outfit === 'shirt' && (
        <>
          <path d="M94 145 L110 164 L126 145 L131 152 L110 171 L89 152 Z" fill={outfit.accent} />
          <path d="M110 166 V234" stroke={outfit.shade} strokeWidth="2.2" opacity="0.55" />
          {[186, 208, 228].map((y) => (
            <circle key={y} cx="110" cy={y} r="2.2" fill={outfit.shade} opacity="0.75" />
          ))}
        </>
      )}
    </g>
  );

  const renderArms = () => {
    if (pose === 'celebrate') {
      return (
        <g>
          <path d="M74 162 Q48 140 44 102" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M146 162 Q172 140 176 102" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M48 124 Q46 110 44 102" stroke={outfit.shade} strokeWidth="6" opacity="0.4" fill="none" />
          <path d="M172 124 Q174 110 176 102" stroke={outfit.shade} strokeWidth="6" opacity="0.4" fill="none" />
          <circle cx="42" cy="94" r="12" fill={skin.skin} />
          <circle cx="178" cy="94" r="12" fill={skin.skin} />
          <path d="M34 92 Q36 85 43 86 M185 92 Q183 85 176 86" stroke={skin.shade} strokeWidth="2" fill="none" opacity="0.65" />
          <g fill="#fde68a">
            <path d="M22 52 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z" />
            <path d="M198 46 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 Z" />
            <circle cx="60" cy="42" r="3" />
            <circle cx="160" cy="38" r="3.5" />
          </g>
        </g>
      );
    }

    if (pose === 'reading') {
      return (
        <g>
          <path d="M74 164 Q64 186 80 204" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M146 164 Q158 186 142 204" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M74 164 Q64 186 80 204" stroke={outfit.shade} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.35" />
          <circle cx="88" cy="208" r="10" fill={skin.skin} />
          <circle cx="134" cy="208" r="10" fill={skin.skin} />
          <g>
            <path d="M76 186 Q95 180 110 190 Q125 180 144 186 L142 220 Q124 216 110 224 Q96 216 78 220 Z" fill="#7c3f45" />
            <path d="M80 188 Q96 184 109 192 Q122 184 140 188 L138 216 Q122 212 109 220 Q96 212 82 216 Z" fill="#f8f4ea" />
            <path d="M110 190 V222" stroke="#d6cbb8" strokeWidth="2" />
            {[196, 204, 212].map((y) => (
              <g key={y} stroke="#b7aa96" strokeWidth="1.4" opacity="0.7">
                <path d={`M86 ${y} H102`} />
                <path d={`M118 ${y} H134`} />
              </g>
            ))}
          </g>
        </g>
      );
    }

    if (pose === 'relaxing') {
      return (
        <g>
          <path d="M74 164 Q64 188 88 206" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M146 164 Q156 188 132 206" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M74 164 Q64 188 88 206" stroke={outfit.shade} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.35" />
          <g>
            <rect x="92" y="194" width="36" height="32" rx="8" fill="#f8fafc" />
            <path d="M128 202 Q140 204 128 216" stroke="#f8fafc" strokeWidth="6" fill="none" />
            <ellipse cx="110" cy="194" rx="18" ry="5" fill="#cbd5e1" />
            <ellipse cx="110" cy="198" rx="14" ry="3.5" fill="#8b5e3c" opacity="0.8" />
            <g stroke="#e2e8f0" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.75" className="world-steam">
              <path d="M104 186 Q99 178 105 170" />
              <path d="M114 186 Q109 177 116 168" />
            </g>
          </g>
          <circle cx="94" cy="210" r="10" fill={skin.skin} />
          <circle cx="126" cy="210" r="10" fill={skin.skin} />
        </g>
      );
    }

    // At the desk: forearms resting forward
    return (
      <g>
        <path d="M74 164 Q58 190 78 210 Q94 222 118 228" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
        <path d="M146 164 Q162 190 142 210 Q128 222 112 228" stroke={outfit.main} strokeWidth="24" strokeLinecap="round" fill="none" />
        <path d="M74 164 Q58 190 78 210" stroke={outfit.shade} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.35" />
        <path d="M146 164 Q162 190 142 210" stroke={outfit.shade} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.35" />
        <circle cx="119" cy="230" r="11" fill={skin.skin} />
        <circle cx="110" cy="230" r="11" fill={skin.skin} />
      </g>
    );
  };

  return (
    <g
      className={`world-character ${
        pose === 'celebrate'
          ? 'world-character-celebrate'
          : pose === 'reading'
            ? 'world-character-reading'
            : 'world-character-breathe'
      }`}
    >
      {showLegs && renderLegs()}
      {renderTorso()}

      <rect x="100" y="126" width="20" height="22" rx="8" fill={skin.shade} />
      <path d="M100 138 Q110 148 120 138 V150 H100 Z" fill={skin.shade} />

      <HairBack style={avatar.hairStyle} color={hair.color} shade={hair.shade} />
      <Face expression={expression} skin={skin.skin} shade={skin.shade} blush={skin.blush} />
      <HairFront style={avatar.hairStyle} color={hair.color} shade={hair.shade} />
      <Accessory accessory={avatar.accessory} outfitAccent={outfit.accent} />

      {renderArms()}

      {/* A tiny subtle earring / detail for warmth */}
      <circle cx="76" cy="108" r="1.7" fill={outfit.accent} opacity="0.8" />
      <circle cx="144" cy="108" r="1.7" fill={outfit.accent} opacity="0.8" />
      <title>{`Character wearing ${outfitLabel.toLowerCase()}`}</title>
    </g>
  );
}

export default function WorldCharacter({
  avatar,
  pose,
  expression,
  className = '',
  label,
}: {
  avatar: AvatarProfile;
  pose?: CharacterPose;
  expression?: AvatarExpression;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 300"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <CharacterArt avatar={avatar} pose={pose} expression={expression} />
    </svg>
  );
}
