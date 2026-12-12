interface OlympusLogoProps {
  className?: string;
  size?: number | string;
}

export function OlympusLogo({ className = 'w-10 h-10', size }: OlympusLogoProps) {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 500 500"
      className={className}
      style={style}
      aria-label="Olympus Fitness Gym Logo"
    >
      {/* Barbell behind Kettlebell */}
      {/* Barbell Shaft */}
      <path d="M 60 236 L 440 236 L 440 248 L 60 248 Z" fill="#000000" />
      <path d="M 60 240 L 440 240 L 440 244 L 60 244 Z" fill="#ffffff" opacity="0.6" />

      {/* Left Barbell Weight Plates */}
      <rect x="25" y="215" width="16" height="54" rx="4" fill="#000000" />
      <rect x="27" y="222" width="4" height="40" rx="2" fill="#ffffff" opacity="0.8" />

      <rect x="45" y="170" width="28" height="144" rx="8" fill="#000000" stroke="#000000" strokeWidth="2" />
      <path d="M 50 182 L 56 182 L 56 302 L 50 302 Z" fill="#ffffff" opacity="0.9" />
      <path d="M 64 190 L 68 190 L 68 294 L 64 294 Z" fill="#ffffff" opacity="0.4" />

      <rect x="78" y="140" width="34" height="204" rx="10" fill="#000000" />
      <path d="M 85 155 L 93 155 L 93 329 L 85 329 Z" fill="#ffffff" opacity="0.9" />
      <path d="M 103 168 L 107 168 L 107 316 L 103 316 Z" fill="#ffffff" opacity="0.4" />

      <rect x="116" y="220" width="14" height="44" rx="3" fill="#000000" />

      {/* Right Barbell Weight Plates */}
      <rect x="370" y="220" width="14" height="44" rx="3" fill="#000000" />

      <rect x="388" y="140" width="34" height="204" rx="10" fill="#000000" />
      <path d="M 407 155 L 415 155 L 415 329 L 407 329 Z" fill="#ffffff" opacity="0.9" />
      <path d="M 393 168 L 397 168 L 397 316 L 393 316 Z" fill="#ffffff" opacity="0.4" />

      <rect x="427" y="170" width="28" height="144" rx="8" fill="#000000" />
      <path d="M 444 182 L 450 182 L 450 302 L 444 302 Z" fill="#ffffff" opacity="0.9" />
      <path d="M 432 190 L 436 190 L 436 294 L 432 294 Z" fill="#ffffff" opacity="0.4" />

      <rect x="459" y="215" width="16" height="54" rx="4" fill="#000000" />
      <rect x="469" y="222" width="4" height="40" rx="2" fill="#ffffff" opacity="0.8" />

      {/* Kettlebell Handle (Black Outer Stroke + Gold Fill) */}
      <path
        d="M 175 190 L 175 160 C 175 110, 325 110, 325 160 L 325 190 Z"
        fill="#FFC700"
        stroke="#000000"
        strokeWidth="22"
        strokeLinejoin="round"
      />
      {/* Inner cutout of handle */}
      <path
        d="M 215 185 L 215 165 C 215 140, 285 140, 285 165 L 285 185 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="18"
        strokeLinejoin="round"
      />
      {/* Handle Highlight */}
      <path
        d="M 195 138 C 225 124, 275 124, 305 138"
        fill="none"
        stroke="#FFE766"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Kettlebell Main Body: Solid Gold Circle with Thick Black Border */}
      <circle cx="250" cy="270" r="128" fill="#FFC700" stroke="#000000" strokeWidth="16" />

      {/* Subtle Top Curved Highlight inside Kettlebell */}
      <path
        d="M 160 240 C 195 185, 305 185, 340 240"
        fill="none"
        stroke="#FFE766"
        strokeWidth="10"
        strokeLinecap="round"
        opacity="0.8"
      />

      {/* Top Line with 5 Stars */}
      <line x1="168" y1="216" x2="202" y2="216" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
      <line x1="298" y1="216" x2="332" y2="216" stroke="#000000" strokeWidth="3" strokeLinecap="round" />

      {/* 5 Stars */}
      <polygon points="212,212 214,217 219,217 215,220 216,225 212,222 208,225 209,220 205,217 210,217" fill="#000000" />
      <polygon points="231,212 233,217 238,217 234,220 235,225 231,222 227,225 228,220 224,217 229,217" fill="#000000" />
      <polygon points="250,211 252,216 258,216 253,220 255,225 250,222 245,225 247,220 242,216 248,216" fill="#000000" />
      <polygon points="269,212 271,217 276,217 272,220 273,225 269,222 265,225 266,220 262,217 267,217" fill="#000000" />
      <polygon points="288,212 290,217 295,217 291,220 292,225 288,222 284,225 285,220 281,217 286,217" fill="#000000" />

      {/* Center Banner: OLYMPUS */}
      <rect x="122" y="232" width="256" height="74" rx="4" fill="#FFC700" stroke="#000000" strokeWidth="12" />
      <text
        x="250"
        y="291"
        fontFamily="'Barlow Condensed', 'Arial Black', Impact, sans-serif"
        fontSize="62"
        fontWeight="900"
        letterSpacing="5"
        fill="#000000"
        textAnchor="middle"
      >
        OLYMPUS
      </text>

      {/* Lower Text: FITNESS */}
      <text
        x="250"
        y="342"
        fontFamily="'Barlow Condensed', 'Arial Black', sans-serif"
        fontSize="34"
        fontWeight="900"
        letterSpacing="6"
        fill="#000000"
        textAnchor="middle"
      >
        FITNESS
      </text>

      {/* Athletic Chevrons / Wings below FITNESS */}
      <path d="M 210 354 L 250 367 L 290 354 L 250 362 Z" fill="#000000" />
      <path d="M 226 368 L 250 376 L 274 368 L 250 373 Z" fill="#000000" />

      {/* Bottom Inner Kettlebell Shadow Accent */}
      <path
        d="M 175 330 C 195 385, 305 385, 325 330"
        fill="none"
        stroke="#E5A800"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}
