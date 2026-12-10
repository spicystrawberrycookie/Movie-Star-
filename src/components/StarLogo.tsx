import React from 'react';

interface StarLogoProps {
  size?: 'hero' | 'medium';
  showWordmark?: boolean;
}

export const StarLogo: React.FC<StarLogoProps> = ({ size = 'hero', showWordmark = true }) => {
  const dimensionClass = size === 'hero' ? 'w-36 h-36 sm:w-44 sm:h-44' : 'w-20 h-20';
  const titleClass =
    size === 'hero'
      ? 'text-3xl sm:text-4xl tracking-[0.28em]'
      : 'text-lg tracking-[0.22em]';

  return (
    <div className="inline-flex flex-col items-center select-none">
      <div className={`relative flex items-center justify-center ${dimensionClass}`}>
        {/* Outer warm golden-white radial illumination */}
        <div
          aria-hidden="true"
          className="star-glow-aura absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(255,244,196,0.42)_0%,rgba(245,197,24,0.22)_42%,rgba(245,197,24,0)_74%)] blur-xl pointer-events-none"
        />
        {/* Crisp inner white-gold halo */}
        <div
          aria-hidden="true"
          className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.35)_0%,rgba(255,216,77,0.12)_55%,transparent_75%)] blur-md pointer-events-none"
        />
        <div
          className="relative z-10 w-full h-full rounded-full overflow-hidden"
          style={{
            maskImage: 'radial-gradient(circle, black 58%, transparent 88%)',
            WebkitMaskImage: 'radial-gradient(circle, black 58%, transparent 88%)',
          }}
        >
          <img
            src="/assets/aistudio/image_1bf97de7.png"
            alt="MOVIE STAR glowing golden star emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[49%_72%] scale-[1.2] mix-blend-screen brightness-110 contrast-125 drop-shadow-[0_0_22px_rgba(255,220,100,0.65)]"
          />
        </div>
      </div>

      {showWordmark && (
        <div className="mt-2 text-center">
          <span
            className={`font-display font-bold uppercase bg-gradient-to-b from-white via-[#FFF3C4] to-[#F5C518] bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(245,197,24,0.45)] ${titleClass}`}
          >
            MOVIE STAR
          </span>
        </div>
      )}
    </div>
  );
};

export const CompactStarMark: React.FC = () => {
  return (
    <span className="relative inline-flex items-center justify-center w-8 h-8 shrink-0">
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[#F5C518]/35 blur-[6px]"
      />
      <span
        className="relative w-8 h-8 rounded-full overflow-hidden inline-flex items-center justify-center"
        style={{
          maskImage: 'radial-gradient(circle, black 58%, transparent 88%)',
          WebkitMaskImage: 'radial-gradient(circle, black 58%, transparent 88%)',
        }}
      >
        <img
          src="/assets/aistudio/image_1bf97de7.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[49%_72%] scale-[1.24] mix-blend-screen brightness-125 contrast-125"
        />
      </span>
    </span>
  );
};
