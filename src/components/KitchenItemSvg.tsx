import React from 'react';
import { KitchenWord } from '../data/kitchenVocab';

interface KitchenItemSvgProps {
  item: KitchenWord;
  className?: string;
}

export const KitchenItemSvg: React.FC<KitchenItemSvgProps> = ({ item, className = 'w-16 h-16' }) => {
  switch (item) {
    case 'bowl':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="bowl">
          {/* Spoon peeking out */}
          <g transform="rotate(24 68 34)">
            <rect x="65" y="14" width="6" height="38" rx="3" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="68" cy="14" rx="7" ry="9" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
          </g>
          {/* Bowl body */}
          <path
            d="M14 44 C14 74, 30 84, 50 84 C70 84, 86 74, 86 44 Z"
            fill="#FF7A59"
            stroke="#2B2118"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Decorative cream stripe */}
          <path
            d="M19 56 Q50 64 81 56 L79 65 Q50 73 21 65 Z"
            fill="#FFF7ED"
          />
          {/* Rim */}
          <ellipse cx="50" cy="44" rx="36" ry="9" fill="#FDE68A" stroke="#2B2118" strokeWidth="3.5" />
          <ellipse cx="50" cy="45" rx="28" ry="5" fill="#F59E0B" opacity="0.35" />
          {/* Base */}
          <path d="M36 83 L64 83 L61 89 L39 89 Z" fill="#E14B32" stroke="#2B2118" strokeWidth="3" strokeLinejoin="round" />
          {/* Cute eyes */}
          <circle cx="40" cy="63" r="3" fill="#2B2118" />
          <circle cx="60" cy="63" r="3" fill="#2B2118" />
          <path d="M46 66 Q50 70 54 66" fill="none" stroke="#2B2118" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'plate':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="plate">
          {/* Outer plate */}
          <circle cx="50" cy="52" r="38" fill="#DBEAFE" stroke="#2B2118" strokeWidth="3.5" />
          {/* Cobalt rim pattern */}
          <circle cx="50" cy="52" r="32" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" strokeDasharray="8 5" />
          {/* Inner dish */}
          <circle cx="50" cy="52" r="24" fill="#F8FAFC" stroke="#93C5FD" strokeWidth="2.5" />
          {/* Highlight */}
          <path d="M32 38 A22 22 0 0 1 48 30" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          {/* Cute eyes */}
          <circle cx="41" cy="49" r="3" fill="#2B2118" />
          <circle cx="59" cy="49" r="3" fill="#2B2118" />
          <circle cx="36" cy="54" r="3" fill="#FCA5A5" opacity="0.7" />
          <circle cx="64" cy="54" r="3" fill="#FCA5A5" opacity="0.7" />
          <path d="M45 55 Q50 60 55 55" fill="none" stroke="#2B2118" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'glass':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="glass">
          {/* Striped straw */}
          <path d="M60 12 L54 46" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
          <path d="M60 12 L54 46" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="5 5" strokeLinecap="round" />
          <path d="M60 12 L72 10" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
          {/* Glass body */}
          <path
            d="M28 24 L72 24 L65 86 L35 86 Z"
            fill="#E0F2FE"
            stroke="#2B2118"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Water inside */}
          <path d="M31 44 Q50 40 69 44 L64 83 L36 83 Z" fill="#38BDF8" opacity="0.75" />
          {/* Ice cube */}
          <rect
            x="40"
            y="47"
            width="13"
            height="13"
            rx="3"
            transform="rotate(-12 46 53)"
            fill="#FFFFFF"
            opacity="0.7"
            stroke="#BAE6FD"
            strokeWidth="1.5"
          />
          {/* Glass shine */}
          <path d="M34 32 L38 78" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          {/* Top rim */}
          <ellipse cx="50" cy="24" rx="22" ry="5" fill="#F0F9FF" stroke="#2B2118" strokeWidth="3" />
          {/* Cute eyes */}
          <circle cx="43" cy="64" r="2.8" fill="#2B2118" />
          <circle cx="57" cy="64" r="2.8" fill="#2B2118" />
          <path d="M47 69 Q50 72 53 69" fill="none" stroke="#2B2118" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'cup':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="cup">
          {/* Steam swirls */}
          <path d="M42 26 Q38 19 43 13" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M55 24 Q51 17 56 11" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          {/* Big clear handle */}
          <path
            d="M66 42 C84 42, 84 68, 65 68"
            fill="none"
            stroke="#2B2118"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M66 42 C84 42, 84 68, 65 68"
            fill="none"
            stroke="#34D399"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M24 35 L68 35 L64 76 C63 83, 56 86, 46 86 C36 86, 29 83, 28 76 Z"
            fill="#34D399"
            stroke="#2B2118"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Cream band */}
          <rect x="27" y="45" width="38" height="10" rx="3" fill="#FEF3C7" opacity="0.9" />
          {/* Top rim */}
          <ellipse cx="46" cy="35" rx="22" ry="6" fill="#A7F3D0" stroke="#2B2118" strokeWidth="3.5" />
          <ellipse cx="46" cy="36" rx="16" ry="3.5" fill="#92400E" opacity="0.7" />
          {/* Cute eyes */}
          <circle cx="39" cy="64" r="2.8" fill="#2B2118" />
          <circle cx="53" cy="64" r="2.8" fill="#2B2118" />
          <path d="M43 69 Q46 72 49 69" fill="none" stroke="#2B2118" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'bottle':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="bottle">
          {/* Cap */}
          <rect x="41" y="10" width="18" height="11" rx="3" fill="#EF4444" stroke="#2B2118" strokeWidth="3" />
          {/* Neck */}
          <path
            d="M42 21 L58 21 L59 33 L68 44 L68 85 C68 88, 65 90, 61 90 L39 90 C35 90, 32 88, 32 85 L32 44 L41 33 Z"
            fill="#FEF3C7"
            stroke="#2B2118"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Label */}
          <rect x="34" y="52" width="32" height="24" rx="4" fill="#F59E0B" stroke="#2B2118" strokeWidth="2.5" />
          {/* Shine */}
          <path d="M38 45 L38 82" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          {/* Cute eyes */}
          <circle cx="44" cy="63" r="2.6" fill="#2B2118" />
          <circle cx="56" cy="63" r="2.6" fill="#2B2118" />
          <path d="M47 68 Q50 71 53 68" fill="none" stroke="#2B2118" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
};
