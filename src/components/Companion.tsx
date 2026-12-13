import React from 'react';

export type CompanionState = 'idle' | 'focusing' | 'break' | 'celebrating';

export const COMPANION_NAME = 'Momo';

export const COMPANION_LINES: Record<CompanionState, string> = {
  idle: 'Momo is waiting for the next session.',
  focusing: 'Momo is focused with you.',
  break: 'Momo is on a break with you.',
  celebrating: 'Momo says nice work.',
};

export const getCompanionLine = (state: CompanionState, taskTitles: string[] = []) => {
  if (state !== 'focusing' || taskTitles.length === 0) {
    return COMPANION_LINES[state];
  }

  if (taskTitles.length === 1) {
    return `Momo is focused on ${taskTitles[0]} with you.`;
  }

  return `Momo is focused on ${taskTitles[0]} and ${taskTitles.length - 1} more with you.`;
};

export default function CompanionAvatar({
  state,
  className = '',
  decorative = false,
}: {
  state: CompanionState;
  className?: string;
  decorative?: boolean;
}) {
  const focusing = state === 'focusing';
  const celebrating = state === 'celebrating';
  const happy = state === 'break' || state === 'celebrating';

  return (
    <svg
      viewBox="0 0 96 96"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : COMPANION_LINES[state]}
    >
      <g className="companion-bob">
        <path
          d="M30 56 Q30 50 36 50 H60 Q66 50 66 56 V88 Q66 94 60 94 H36 Q30 94 30 88 Z"
          fill="#3b82f6"
        />
        <path d="M35 54 Q48 61 61 54 L59 63 Q48 68 37 63 Z" fill="#ef4444" />
        <path d="M57 60 L64 72 L58 73 L53 62 Z" fill="#dc2626" />

        <g transform={focusing ? 'rotate(6 48 50)' : undefined}>
          <circle cx="48" cy="34" r="22" fill="#f2c9a0" />
          <path
            d="M26 34 C26 13 70 13 70 34 C70 27 61 21 48 21 C35 21 26 27 26 34 Z"
            fill="#3b2a20"
          />
          <path
            d="M52 13 Q60 10 65 16"
            stroke="#3b2a20"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="26" cy="36" r="4" fill="#eab38b" />
          <circle cx="70" cy="36" r="4" fill="#eab38b" />

          {happy ? (
            <>
              <path
                d="M36 34 q4 4 8 0"
                stroke="#3b2a20"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M52 34 q4 4 8 0"
                stroke="#3b2a20"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="40" cy={focusing ? 37 : 34} r="2.2" fill="#3b2a20" />
              <circle cx="56" cy={focusing ? 37 : 34} r="2.2" fill="#3b2a20" />
            </>
          )}

          <circle cx="34" cy="42" r="3" fill="#f4a7a7" opacity="0.5" />
          <circle cx="62" cy="42" r="3" fill="#f4a7a7" opacity="0.5" />

          {celebrating ? (
            <path d="M42 42 Q48 50 54 42 Z" fill="#7f1d1d" />
          ) : (
            <path
              d="M45 43 q3 2 6 0"
              stroke="#7f1d1d"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
          )}
        </g>

        {focusing ? (
          <>
            <path d="M32 62 Q28 74 34 80" stroke="#2563eb" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M64 62 Q68 74 62 80" stroke="#2563eb" strokeWidth="7" fill="none" strokeLinecap="round" />
            <circle cx="34" cy="80" r="3" fill="#f2c9a0" />
            <circle cx="62" cy="80" r="3" fill="#f2c9a0" />
            <path d="M28 78 Q40 74 48 78 V90 Q40 86 28 90 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M68 78 Q56 74 48 78 V90 Q56 86 68 90 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M28 80 Q40 76 48 80" stroke="#e2e8f0" strokeWidth="1.2" fill="none" />
            <path d="M68 80 Q56 76 48 80" stroke="#e2e8f0" strokeWidth="1.2" fill="none" />
          </>
        ) : celebrating ? (
          <>
            <path d="M32 60 Q20 48 16 35" stroke="#2563eb" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M64 60 Q76 48 80 35" stroke="#2563eb" strokeWidth="8" fill="none" strokeLinecap="round" />
            <circle cx="16" cy="33" r="4" fill="#f2c9a0" />
            <circle cx="80" cy="33" r="4" fill="#f2c9a0" />
            <path d="M12 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fbbf24" />
            <path d="M84 18 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#fbbf24" />
          </>
        ) : state === 'break' ? (
          <>
            <path d="M32 62 Q24 70 27 80" stroke="#2563eb" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M64 62 Q74 66 76 74" stroke="#2563eb" strokeWidth="7" fill="none" strokeLinecap="round" />
            <rect x="70" y="68" width="14" height="16" rx="3" fill="#f8fafc" />
            <path d="M84 72 q8 3 0 8" stroke="#f8fafc" strokeWidth="3" fill="none" />
            <path d="M75 64 q3 -4 0 -8" stroke="#94a3b8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M32 62 Q23 72 26 82" stroke="#2563eb" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M64 62 Q73 72 70 82" stroke="#2563eb" strokeWidth="7" fill="none" strokeLinecap="round" />
            <circle cx="26" cy="83" r="3" fill="#f2c9a0" />
            <circle cx="70" cy="83" r="3" fill="#f2c9a0" />
          </>
        )}
      </g>
    </svg>
  );
}
