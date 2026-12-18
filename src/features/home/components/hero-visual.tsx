interface HeroVisualProps {
  eyebrow: string;
  caption: string;
  ariaLabel: string;
}

/** Lightweight vector identity study, not a project screenshot or external asset. */
export function HeroVisual({ eyebrow, caption, ariaLabel }: HeroVisualProps) {
  return (
    <figure className="home-hero-visual">
      <div className="home-art-registration" aria-hidden="true">
        <span>{eyebrow}</span>
        <span>+&nbsp;&nbsp;&nbsp; +</span>
      </div>
      <svg viewBox="0 0 600 580" role="img" aria-label={ariaLabel} className="home-layer-art">
        <defs>
          <linearGradient id="home-ribbon-lime" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e5ffb7" />
            <stop offset="0.42" stopColor="#c6f56a" />
            <stop offset="1" stopColor="#536834" />
          </linearGradient>
          <linearGradient id="home-ribbon-violet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cbc2ff" />
            <stop offset="0.5" stopColor="#9c8bff" />
            <stop offset="1" stopColor="#493d7c" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="#252b38" strokeWidth="1">
          <circle cx="305" cy="285" r="235" strokeDasharray="3 9" />
          <circle cx="305" cy="285" r="175" />
          <path d="M40 285h525M305 20v530" opacity="0.5" />
          <path d="M44 66h20M54 56v20M532 510h20M542 500v20" stroke="#9aa3b2" />
        </g>
        <g className="home-ribbon-back">
          <path
            d="M151 303C66 169 254 61 391 114C532 170 499 317 361 383C238 442 174 389 151 303Z"
            fill="none"
            stroke="url(#home-ribbon-violet)"
            strokeWidth="68"
          />
          {Array.from({ length: 11 }, (_, index) => (
            <path
              key={index}
              d="M151 303C66 169 254 61 391 114C532 170 499 317 361 383C238 442 174 389 151 303Z"
              fill="none"
              stroke="#0b0d12"
              strokeWidth="0.7"
              opacity="0.22"
              transform={`translate(0 ${index * 4 - 20})`}
            />
          ))}
        </g>
        <g className="home-ribbon-front">
          <path
            d="M183 205C299 112 473 210 446 349C424 464 217 509 137 406C71 321 97 275 183 205Z"
            fill="none"
            stroke="url(#home-ribbon-lime)"
            strokeWidth="78"
          />
          {Array.from({ length: 13 }, (_, index) => (
            <path
              key={index}
              d="M183 205C299 112 473 210 446 349C424 464 217 509 137 406C71 321 97 275 183 205Z"
              fill="none"
              stroke="#0b0d12"
              strokeWidth="0.8"
              opacity="0.26"
              transform={`translate(${index * 3 - 18} ${index * 2 - 12})`}
            />
          ))}
        </g>
        <g fill="#f4f4f0">
          <circle cx="496" cy="139" r="4" />
          <circle cx="98" cy="451" r="3" />
        </g>
        <path d="M450 68h44M472 46v44" stroke="#c6f56a" strokeWidth="1.5" fill="none" />
      </svg>
      <figcaption className="home-art-caption">
        <span>{caption}</span>
        <span aria-hidden="true">N / L</span>
      </figcaption>
    </figure>
  );
}
