import React from 'react';

export const CityHeroRobotSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 360 172"
    fill="none"
    stroke="#183234"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    role="img"
    aria-label="小机器人与正在建设的城市插画"
    className={className}
  >
    <path
      d="M11 148H349M28 148V94L58 65L88 94V148M84 93V45H119V148M95 59H106M95 72H106M315 147V47H268V148M283 62V72M299 62V72M315 95L329 80L346 95V147"
      stroke="#8cb0a1"
    />
    <path d="M40 148V124H72V148M265 148V102H311V148" fill="#e5eddf" />
    <path d="M34 112H78L73 97H39Z" fill="#f4ad57" />
    <circle cx="213" cy="34" r="8" fill="#fdba61" />
    <path d="M205 60L211 43M152 148V115H224V148" fill="#fdb15b" />
    <rect x="126" y="57" width="126" height="70" rx="26" fill="#fffdf5" />
    <rect x="140" y="72" width="97" height="40" rx="20" fill="#007465" />
    <path d="M168 87V97M208 87V97" stroke="#faf8f1" strokeWidth="8" />
    <path
      d="M155 132Q124 146 114 116M224 134Q251 138 268 111M72 42h16M80 34v16M237 20h10M242 15v10"
      stroke="#c35216"
      strokeWidth="4"
    />
  </svg>
);

export const PineappleBunSvg: React.FC<{ faded?: boolean; size?: number }> = ({
  faded = false,
  size = 34,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    aria-hidden="true"
    style={{ opacity: faded ? 0.22 : 1, transition: 'opacity 220ms ease, transform 220ms ease' }}
  >
    <ellipse cx="20" cy="24" rx="15" ry="11" fill="#f4ad57" stroke="#8a4414" strokeWidth="2.2" />
    <path
      d="M8 21C10 13 30 13 32 21"
      fill="#fdcb7a"
      stroke="#8a4414"
      strokeWidth="2.2"
    />
    <path
      d="M13 17L24 27M19 15L29 24M27 17L16 27M21 15L11 24"
      stroke="#b85d19"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);
