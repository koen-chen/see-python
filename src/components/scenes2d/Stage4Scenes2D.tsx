import {
  Canvas,
  type Props,
  R,
  T,
  bolt,
  led,
  gradient,
  repeat,
  label,
  barcode,
  mint,
  gold,
  red,
  ice,
  fault,
  noise,
} from './Instruments';
import { dispatch, weather, tower } from './stage34Data';

function box(s: string, pass: boolean) {
  return (
    <g className="slide">
      <path d="M-55 -39L0 -67L55 -39L0 -11Z" fill="#ffda98" />
      <path d="M-55 -39L0 -11V48L-55 20Z" fill="#d99650" />
      <path d="M55 -39L0 -11V48L55 20Z" fill="#ac602e" />
      <path d="M-36 -49L-20 -57L35 -29V-8L19 0V-21Z" fill={pass ? '#1ec8c2' : '#b78145'} />
      <g transform="matrix(1 .5 0 1 -48 -28)">
        {R(0, 0, 39, 26, 1, '#fff7dd')}
        {barcode(5, 5, 29, 16)}
      </g>
      <path d="M9 34L44 16" stroke="#f6b568" strokeWidth="3" />
      {s && (
        <g>
          {R(-58, -107, 116, 28, 6, pass ? '#a0fff8' : '#384550')}
          {T(0, -88, s, 12, 13, pass ? '#0a313b' : '#fff')}
          <path d="M0 -79V-67" stroke={ice} />
        </g>
      )}
    </g>
  );
}
export function Ch15ParcelHub2D(p: Props) {
  const d = dispatch(p),
    bad = fault(p),
    laser = bad ? red : '#5efffb',
    night = p.themeMode === 'night';
  return (
    <Canvas p={p} title="智能快递分拣站" bg={night ? ['#121a25', '#070c11'] : ['#34404a', '#18212a']}>
      <defs>
        {gradient('belt', ['#657481', '#1b242f', '#455462'])}
        {gradient('safety', ['#ffdc7a', '#f6ac2d', '#c77b14'])}
        <pattern id="factory" width="80" height="40" patternUnits="userSpaceOnUse">
          <path d="M0 0L80 40M0 40L80 0" stroke="#95c1cb18" />
        </pattern>
        <pattern
          id="caution"
          width="22"
          height="18"
          patternUnits="userSpaceOnUse"
          patternTransform="skewX(-32)"
        >
          <rect width="11" height="18" fill="#1a232a" />
        </pattern>
      </defs>
      {R(-500, -440, 1540, 1700, 0, 'url(#factory)')}
      {R(38, 49, 16, 26, 2, gold)}
      {R(59, 49, 7, 26, 1, gold)}
      <g className="display">{label(81, 72, d.mode, 27)}</g>
      {led(463, 62, laser)}
      {R(37, 96, 466, 47, 8, '#0a141e', '#536575')}
      {T(56, 126, bad ? 'SCAN JAM' : d.rule, 36, 17, laser, 'start')}
      {d.rejected && (
        <g>
          <path d="M-95 587L256 412" stroke="#0e1419" strokeWidth="121" />
          <path d="M-95 587L256 412" stroke="#455059" strokeWidth="97" strokeDasharray="15 4" />
          <g opacity=".76" transform="translate(92 480) scale(.73)">
            {box(d.rejected, false)}
          </g>
        </g>
      )}
      <path d="M363 316V215L333 201V318" stroke="#11191f" strokeWidth="48" fill="none" />
      <path d="M363 316V215" stroke={gold} strokeWidth="24" />
      <g transform="translate(270 363)">
        <path d="M-550 -189L545 358V400L-550 -147Z" fill="#111921" />
        <path d="M-550 -350L550 200V360L-550 -190Z" fill="url(#belt)" />
        <g className="belt">
          {repeat(34, (i) => (
            <g transform={`translate(${(i - 17) * 32} ${(i - 17) * 16})`}>
              <path d="M76 -41L-76 35" stroke="#0f1a23" strokeWidth="5" />
              <path d="M79 -40L-73 36" stroke="#98acb7" />
            </g>
          ))}
        </g>
        <path d="M-550 -350L550 200M-550 -190L550 360" stroke="#81929e" strokeWidth="7" />
        {repeat(21, (i) => (
          <g transform={`translate(${(i - 10) * 48} ${(i - 10) * 24 + 101})`}>{bolt(0, 0)}</g>
        ))}
      </g>
      <g transform="translate(93 247)">{box('', false)}</g>
      <g transform="translate(266 332)">{box('', false)}</g>
      <path d="M182 270L351 185V326L182 412Z" fill={laser} opacity=".15" />
      <g className="beam">
        <path d="M182 274L351 189" stroke={laser} strokeWidth="4" filter="url(#bloom)" />
      </g>
      <g filter="url(#lift)">
        <path d="M145 421V269Q145 243 170 230L327 152L389 181L198 289V447Z" fill="url(#safety)" />
        <path d="M198 447V289L389 181V217L230 309V430Z" fill="#212d36" />
        <path d="M225 426V304L380 215" fill="none" stroke={laser} strokeWidth="4" filter="url(#bloom)" />
        <path d="M145 343L198 370V394L145 367Z" fill="url(#caution)" />
        {bolt(165, 270)}
        {bolt(165, 408)}
        <g transform="matrix(1 -.5 1 .5 185 235)">
          {R(0, 0, 114, 28, 4, '#15202a')}
          {repeat(6, (i) => R(8 + i * 17, 6, 12, 16, 2, laser))}
        </g>
      </g>
      <g transform="translate(431 415)">{box(bad ? 'JAM' : (d.data[0] ?? ''), !bad && d.count > 0)}</g>
      <g filter="url(#lift)">
        {R(32, 556, 476, 147, 18, '#44535e', '#8b9ca7')}
        {R(43, 565, 454, 126, 12, '#101b24')}
      </g>
      {label(65, 599, 'OUTPUT', 16, gold, 'start', 2)}
      {T(473, 599, 'len  ' + d.count, 13, 17, laser, 'end')}
      {repeat(Math.min(4, d.data.length), (i) => {
        const n = Math.min(4, d.data.length),
          w = 420 / n,
          x = 60 + w * i;
        return (
          <g className="feed" style={{ animationDelay: 0.24 + i * 0.11 + 's' }}>
            {R(x + 4, 616, w - 8, 55, 6, '#243644', '#506571')}
            {T(x + w / 2, 641, d.data[i], Math.floor((w - 18) / 7.8), n === 4 ? 12 : 14, '#e3ffff')}
            {barcode(x + 25, 650, w - 50, 10, laser)}
          </g>
        );
      })}
      {!d.count && T(270, 654, bad ? 'HOLD' : '[ ]', 10, 20, laser)}
    </Canvas>
  );
}

function dome() {
  return (
    <g transform="translate(130 208)">
      <ellipse cy="3" rx="96" ry="13" fill="#16304f55" />
      <path d="M-78 0V-14H78V0Z" fill="url(#chrome)" />
      <path d="M-73 -14A73 73 0 0 1 73 -14Z" fill="url(#snow)" stroke="#efffff" strokeWidth="2" />
      <path
        d="M-72 -14L-34 -45L0 -14L35 -45L72 -14M-68 -42L-34 -45L-22 -81L0 -53L22 -81L35 -45L66 -42M-34 -45L0 -53L35 -45M-34 -45L-48 -14M35 -45L48 -14M-55 -62L-34 -45M55 -62L35 -45"
        stroke="#f7ffff"
        strokeWidth="2"
        fill="none"
      />
      <path d="M0 -87V-121" stroke="white" strokeWidth="5" />
      <g transform="translate(0 -119)">
        <g className="wind">
          {repeat(3, (i) => (
            <g transform={`rotate(${i * 120})`}>
              <path d="M0 0H28" stroke="#f3ffff" strokeWidth="3" />
              <path d="M19 0a11 11 0 0 1 22 0Z" fill={gold} />
            </g>
          ))}
        </g>
        <circle r="6" fill="#fff" />
      </g>
    </g>
  );
}
const fmt = (x: number) => (Number.isFinite(x) ? String(+x.toFixed(2)) : '—');
export function Ch17WeatherStation2D(p: Props) {
  const d = weather(p),
    night = p.themeMode === 'night',
    bad = fault(p),
    n = d.values.length;
  const min = Math.min(0, ...d.values),
    max = Math.max(0, ...d.values);
  const raw = (max - min || 1) / 4,
    magnitude = 10 ** Math.floor(Math.log10(raw)),
    tick = ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((k) => k * magnitude >= raw) ?? 10) * magnitude;
  const low = Math.floor(min / tick),
    high = Math.ceil(max / tick) || (low ? 0 : 1);
  const y = (v: number) => 552 - (216 * (v / tick - low)) / (high - low);
  // Keep numeric labels clear of both dashed reference lines.
  const valueY = (v: number) => {
    let pos = Math.min(y(v), y(0)) - 12;
    for (const ref of [d.mean, d.median].map(y).sort((a, b) => b - a)) {
      if (ref > pos - 16 && ref < pos + 5) pos = ref - 10;
    }
    return Math.max(318, pos);
  };
  const w = 398 / Math.max(1, n),
    top = d.names[d.values.indexOf(d.max)];
  return (
    <Canvas
      p={p}
      title="气象观测站"
      bg={night ? ['#101d40', '#31587b', '#08172e'] : ['#37699a', '#a3d5e5', '#385978']}
    >
      <defs>
        {gradient('snow', ['#fff', '#9bd8f2', '#588ec7'])}
        {gradient('bluebar', ['#a4faff', '#42afee'])}
        {gradient('peak', ['#ffd680', '#ff8061'])}
      </defs>
      {repeat(45, (i) => (
        <circle
          cx={noise(i) * 540}
          cy={noise(i + 47) * 215}
          r={noise(2 * i) * 1.4}
          fill="white"
          opacity=".6"
        />
      ))}
      <circle cx="407" cy="155" r="48" fill={night ? '#d9f8ff' : '#ffda9b'} />
      <path d="M-220 230L3 99L130 197L256 112L336 178L396 136L482 201L600 76V745H-220Z" fill="#7295bb" />
      <path
        d="M174 168L256 112L312 158L258 137L230 157L236 139ZM342 174L396 136L443 172L396 152L386 165L384 153Z"
        fill="#d3effb"
      />
      <path d="M-100 118L81 210L200 176L349 236L565 130V744H-100Z" fill="#36587c" />
      <path d="M-140 197L135 193L349 257L727 129V740H-140Z" fill="#1c3759" />
      {dome()}
      {label(238, 69, 'OBSERVATORY', 20, 'white', 'start', 2)}
      {led(466, 62, bad ? red : mint)}
      {repeat(3, (i) => (
        <g>
          {R(236, 84 + i * 42, 242, 36, 18, '#122b49dc', '#c4eaff77')}
          {label(255, 108 + i * 42, ['TEMP', 'RH', 'WIND'][i], 14, ice)}
          {T(458, 109 + i * 42, d.metrics[i] + [' °C', ' %', ' km/h'][i], 14, 17, 'white', 'end')}
        </g>
      ))}
      {R(28, 238, 484, 469, 25, '#102745dc', '#bbecff87')}
      {R(29, 239, 482, 467, 24, 'url(#glass)')}
      {T(55, 282, bad ? 'SENSOR ERR' : d.unit, 11, 18, bad ? red : 'white', 'start')}
      {repeat(2, (i) => (
        <g>
          <path
            d={`M${205 + i * 127} 276h28`}
            stroke={i ? mint : gold}
            strokeDasharray="5 3"
            strokeWidth="3"
          />
          {label(242 + i * 127, 282, i ? '中位数' : '均值', 16, i ? mint : gold)}
        </g>
      ))}
      {repeat(high - low + 1, (i) => (
        <g>
          {T(75, y((low + i) * tick) + 5, fmt((low + i) * tick), 6, 13, '#d8edff', 'end')}
          <path
            d={`M85 ${y((low + i) * tick)}H483`}
            stroke={i === -low ? 'white' : '#d7ecff3b'}
            strokeWidth={i === -low ? 2 : 1}
          />
        </g>
      ))}
      {d.values.map((v, i) => {
        const x = 85 + (i + 0.5) * w;
        return (
          <g key={i}>
            <g transform={`translate(${x} ${y(0)}) scale(1 ${v < 0 ? 1 : -1})`}>
              <g className="issue" style={{ animationDelay: i * 0.035 + 's' }}>
                {R(
                  -Math.min(24, w * 0.34),
                  0,
                  Math.min(48, w * 0.68),
                  Math.abs(y(v) - y(0)),
                  Math.min(6, w * 0.14),
                  v === d.max ? 'url(#peak)' : 'url(#bluebar)',
                )}
              </g>
            </g>
            {w >= 39 &&
              T(
                x,
                581,
                d.names[i] ?? String(i + 1).padStart(2, '0'),
                Math.floor(w / 10) - 1,
                13,
                '#d6ebff',
              )}
            {w >= 39 && T(x, valueY(v), fmt(v), Math.floor(w / 10), 14)}
          </g>
        );
      })}
      {n > 0 &&
        [d.mean, d.median].map((v, i) => (
          <path
            key={i}
            d={`M85 ${y(v)}H483`}
            stroke={i ? mint : gold}
            strokeWidth="2.5"
            strokeDasharray="7 7"
            strokeDashoffset={7 * i}
          />
        ))}
      {R(48, 608, 444, 1, 0, '#b1d2f244')}
      {repeat(3, (i) => (
        <g>
          {label(
            124 + 146 * i,
            640,
            ['MEAN', 'MEDIAN', p.episodeId === 85 ? 'TOP' : 'MAX'][i],
            13,
            [gold, mint, ice][i],
            'middle',
            2,
          )}
          <g className="display">
            {T(
              124 + 146 * i,
              681,
              i === 2 && p.episodeId === 85 && top ? top : fmt([d.mean, d.median, d.max][i]),
              7,
              26,
            )}
          </g>
        </g>
      ))}
    </Canvas>
  );
}

export function Ch18TechTower2D(p: Props) {
  const d = tower(p),
    bad = fault(p),
    night = p.themeMode === 'night',
    c = bad || d.guard ? red : d.need ? gold : ice;
  const state = bad
    ? 'FAULT'
    : d.guard
      ? 'STEP LIMIT'
      : d.need
        ? 'NEED SLOT'
        : d.invalid
          ? 'INVALID'
          : 'SCHEMA OK';
  const n = d.tools.length;
  return (
    <Canvas
      p={p}
      title="科技大厦"
      bg={night ? ['#07081c', '#191844', '#03071a'] : ['#191c45', '#363671', '#101730']}
    >
      <defs>
        <radialGradient id="core">
          <stop stopColor="#faffff" />
          <stop offset=".14" stopColor={c} />
          <stop offset=".5" stopColor="#537fff" />
          <stop offset=".84" stopColor="#4429b7" />
          <stop offset="1" stopColor="#a6aeff" />
        </radialGradient>
        {gradient('optic', ['#9690ff66', '#10164299', '#050d2aa1'])}
      </defs>
      {repeat(12, (i) => (
        <ellipse cx="270" cy="198" rx={205 + i * 19} ry={166 + i * 18} stroke="#9295fa17" fill="none" />
      ))}
      {label(41, 57, 'AI  /  18', 15, '#c1caff', 'start', 2)}
      {repeat(n, (i) => {
        const x = 270 + (i - (n - 1) / 2) * (466 / n),
          color = d.tools[i].deny ? red : mint;
        const path = `M270 277V314Q270 354 ${x} 370V402`;
        return (
          <g>
            <path d={path} fill="none" stroke="#8b9dff77" strokeWidth="3" />
            <path d={path} fill="none" stroke={color} strokeWidth="2" className="signal" />
            <g transform={`translate(${x} 440)`}>
              {R(-223 / n, -39, 446 / n, 100, 15, '#101739', color)}
              {led(0, -39, color)}
              <g stroke={color} fill="none" strokeWidth="2">
                {d.tools[i].deny ? (
                  <path d="M-9 -17L9 1M-9 1L9 -17" />
                ) : (
                  <path d="M-11 -15L0 -21L11 -15V-3L0 3L-11 -3ZM-11 -15L0 -9L11 -15M0 -9V3" />
                )}
              </g>
              {T(0, 25, d.tools[i].name, 17, n === 4 ? 10 : 13)}
              {label(0, 46, d.tools[i].deny ? 'DENIED' : 'ALLOW', 12, color, 'middle', 1)}
            </g>
          </g>
        );
      })}
      <g transform="translate(270 180)">
        <circle r="135" fill="#090f31" stroke="#727afe" strokeWidth="2" />
        {repeat(60, (i) => (
          <path
            d={i % 5 ? 'M0 -124v5' : 'M0 -124v10'}
            stroke={i % 5 ? '#7889c4' : ice}
            strokeWidth="2"
            transform={`rotate(${i * 6})`}
          />
        ))}
        <circle
          r="135"
          fill="none"
          stroke={c}
          strokeWidth="7"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={Math.max(0, Math.min(100, (100 * d.step) / Math.max(1, d.limit))) + ' 101'}
          transform="rotate(-90)"
          filter="url(#bloom)"
        />
        <g className="breathe">
          <circle r="82" fill="url(#core)" />
          <g className="rotate">
            {repeat(9, (i) => (
              <g transform={`rotate(${i * 20})`}>
                <ellipse rx="43" ry="96" fill="none" stroke={i % 2 ? c : '#edeaff'} opacity=".72" />
                <circle cy="-96" r="3.5" fill="white" filter="url(#bloom)" />
                <circle cy="96" r="2.5" fill={c} />
              </g>
            ))}
          </g>
          <path d="M0 -33L29 -16V16L0 33L-29 16V-16Z" stroke="white" strokeWidth="2" fill="#3036a6bb" />
          <path d="M0 -17L14 -8V8L0 17L-14 8V-8Z" fill="white" filter="url(#bloom)" />
        </g>
      </g>
      {R(153, 324, 234, 43, 22, '#0b1130', '#747be1')}
      {T(270, 352, 'STEP ' + d.step + ' / MAX ' + d.limit, 19, 18, c)}
      {R(39, 532, 462, 172, 23, 'url(#optic)', '#929df48a')}
      {label(63, 567, 'MEMORY', 14, '#ced3ff', 'start', 2)}
      {T(473, 567, state, 12, 15, bad || d.invalid || d.guard ? red : d.need ? gold : mint, 'end')}
      {repeat(2, (i) => (
        <g>
          {label(64, 600 + i * 27, i ? 'slots' : 'intent', 15, '#b0b6fd')}
          {T(158, 600 + i * 27, i ? d.slots : d.intent, 29, 15, 'white', 'start')}
        </g>
      ))}
      {R(61, 646, 416, 1, 0, '#bbc9ff44')}
      {led(71, 673, c)}
      {T(93, 679, bad ? 'SYSTEM HALT' : d.response, 34, 16, c, 'start')}
    </Canvas>
  );
}
