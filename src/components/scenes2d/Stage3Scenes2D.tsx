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
import { transit, bench, archive, mobility } from './stage34Data';

function gear(x: number, y: number, r: number, steel = false) {
  const metal = steel ? 'url(#chrome)' : 'url(#brass)';
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 60})`} filter="url(#lift)">
      <g className={steel ? 'reverse' : 'rotate'}>
        {repeat(18, (i) => (
          <path transform={`rotate(${20 * i})`} d="M-6 -49L-4 -60H4L6 -49Z" fill={metal} />
        ))}
        <circle r="46" stroke={metal} strokeWidth="12" fill="#14222a" />
        {repeat(6, (i) => (
          <g transform={`rotate(${60 * i})`}>{R(-5, -42, 10, 42, 3, metal)}</g>
        ))}
        <circle r="20" fill={metal} stroke="#ffffff99" />
        <circle r="12" fill="#24343d" />
        {bolt(0, 0)}
      </g>
    </g>
  );
}
export function Ch10RailStation2D(p: Props) {
  const d = transit(p),
    bad = fault(p),
    accent = bad ? red : mint,
    night = p.themeMode === 'night';
  return (
    <Canvas p={p} title="城轨站" bg={night ? ['#12222c', '#081118'] : ['#c3d5d5', '#739097']}>
      <defs>{gradient('titan', ['#455660', '#24333d', '#17242d', '#44555d'])}</defs>
      {repeat(3, (i) => (
        <path
          d={`M-240 ${120 + 17 * i}H45Q85 ${120 + 17 * i} 85 210V558Q85 620 155 620H660`}
          fill="none"
          stroke={['#007773', '#fff2d2', '#f7a029'][i]}
          strokeWidth="9"
        />
      ))}
      <g filter="url(#lift)">
        {R(46, 42, 448, 609, 35, 'url(#chrome)')}
        {R(50, 39, 440, 600, 32, 'url(#titan)', '#e0eef7')}
      </g>
      {R(76, 66, 69, 41, 21, gold)}
      <g className="display">
        {label(110, 97, '10', 31, '#182630', 'middle')}
        {label(159, 97, 'METRO', 34)}
      </g>
      {label(453, 92, bad ? 'JAM' : 'LINE 10', 14, bad ? red : '#d2e3e6', 'end', 2)}
      {led(429, 116, accent)}
      {R(94, 166, 352, 17, 8, '#091116', '#53636d')}
      {R(106, 175, 328, 2, 1, accent)}
      <g className="feed">
        {repeat(Math.min(3, d.pins.length), (i) => {
          const w = 330 / Math.min(3, d.pins.length),
            x = 270 + w * (i - (Math.min(3, d.pins.length) - 1) / 2);
          return (
            <g>
              {R(x - w / 2 + 4, 128, w - 8, 37, 18, i ? '#b9f2de' : '#f9ce79')}
              {T(x, 152, d.pins[i], Math.floor((w - 34) / 10), 15, '#142833')}
            </g>
          );
        })}
      </g>
      {R(76, 201, 388, 254, 21, '#101a21', '#788994')}
      {R(89, 213, 362, 47, 9, '#050f15')}
      <g className="ignite">
        {T(270, 243, bad ? '!   TICKET JAM' : d.display, 31, 16, bad ? red : gold)}
      </g>
      <path d="M106 280V404H433V278M127 299H412V387H127Z" fill="none" stroke="#588087" strokeWidth="3" />
      {p.episodeId === 49 && label(100, 278, 'GLOBAL', 11, ice)}
      {R(141, 281, 258, 112, 48, '#1e414888', '#65a099')}
      {gear(201, 339, 62)}
      {gear(289, 331, 39, true)}
      {gear(362, 350, 44)}
      {label(270, 429, 'LOCAL', 11, accent, 'middle', 2)}
      {R(78, 202, 384, 251, 20, 'url(#glass)')}
      {bolt(96, 435)}
      {bolt(444, 435)}
      {T(270, 488, 'def ' + d.name + '(…)', 29, 19, '#f1fcff')}
      {R(85, 510, 370, 32, 11, '#071219', '#8b9ea7')}
      {R(99, 522, 342, 4, 2, accent)}
      {repeat(2, (i) => (
        <g transform={`translate(${74 + 392 * i} 567)`}>
          {repeat(6, (j) => R(-6, j * 8, 12, 3, 1, '#0a161d'))}
        </g>
      ))}
      <g filter="url(#lift)">
        <g className="issue" opacity={d.ghost ? 0.66 : 1}>
          {R(122, 529, 296, 164, 6, d.ghost ? '#e3f4ffaf' : '#fff2cf', '#fff8dd')}
          {R(122, 542, 296, 19, 0, '#273338')}
          <g className="display">{T(145, 608, bad ? 'HOLD' : d.value, 9, 27, '#182e34', 'start')}</g>
          <g transform="rotate(-7 356 592)">
            {R(314, 576, 85, 32, 4, 'none', bad ? '#a72b18' : '#007467')}
            {T(356, 598, bad ? 'JAM' : d.ghost ? 'VOID' : 'RETURN', 7, 16, bad ? '#a72b18' : '#006657')}
          </g>
          <path d="M123 629H417" stroke="#705c43" strokeDasharray="5 4" />
          {barcode(145, 644, 130, 31)}
          {label(393, 666, 'M / 10', 16, '#273338', 'end', 2)}
        </g>
      </g>
    </Canvas>
  );
}

function die(value: string) {
  const n = +value;
  const face = (count: number) =>
    repeat(7, (i) => {
      const [x, y] = [
        [0, 0],
        [-26, -26],
        [26, 26],
        [26, -26],
        [-26, 26],
        [-26, 0],
        [26, 0],
      ][i];
      if (i === 0 ? count % 2 === 0 : i > count - (count % 2)) return null;
      return <circle cx={x} cy={y} r="10" fill="#20252a" />;
    });
  const [top, side] = [
    [2, 3],
    [3, 1],
    [1, 2],
    [2, 1],
    [1, 3],
    [3, 2],
  ][n - 1] ?? [1, 3];
  return (
    <g transform="translate(27 27) scale(.9)">
      <g className="roll">
        <path
          d="M163 326L270 271L377 326V444L270 501L163 444Z"
          fill="#dbded7"
          stroke="#11191d"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M163 326L270 381V501L163 444Z" fill="#ff7239" />
        <path d="M270 381L377 326V444L270 501Z" fill="#afb9b7" />
        <g transform="matrix(1 .51 -1 .51 270 326)">{face(top)}</g>
        <g transform="matrix(1 0.51 0 1 216 414)">
          {Number.isInteger(n) && n >= 1 && n <= 6 ? face(n) : T(0, 7, value, 6, 21, '#1d2731')}
        </g>
        <g transform="matrix(1 -.51 0 1 323 414)">{face(side)}</g>
      </g>
    </g>
  );
}
export function Ch11MakerWorkshop2D(p: Props) {
  const d = bench(p),
    bad = fault(p),
    c = bad ? red : mint,
    orange = '#ff7639',
    night = p.themeMode === 'night';
  const [h, m, sec] = d.value.split(':').map(Number);
  const capsule =
    ['venv', '__main__'].includes(d.active) || !['math', 'random', 'datetime', 'os'].includes(d.active);
  return (
    <Canvas p={p} title="创客工坊" bg={night ? ['#13161a', '#090e14'] : ['#474a48', '#232526']}>
      <defs>
        <pattern id="peg" width="19" height="19" patternUnits="userSpaceOnUse">
          <circle cx="9" cy="10" r="3" fill="#ffffff22" />
          <circle cx="9" cy="9" r="3" fill="#101419" />
        </pattern>
        {gradient('deck', ['#46494a', '#242729'])}
      </defs>
      {R(-500, -500, 1540, 1740, 0, 'url(#peg)')}
      {R(27, 32, 468, 46, 8, '#202325')}
      {R(37, 44, 13, 23, 2, orange)}
      {label(63, 63, 'IMPORT RACK', 18, 'white', 'start', 2)}
      {label(478, 63, 'MK–11', 16, '#ff9359', 'end', 2)}
      {R(0, 114, 540, 53, 3, '#101416')}
      {R(0, 120, 540, 8, 2, '#818381')}
      {repeat(3, (i) => (
        <g transform={`translate(${38 + 157 * i} 87)`} filter="url(#lift)">
          {R(0, 0, 148, 109, 11, '#16191c', '#606464')}
          {d.mods[i] ? (
            <g className="feed">
              {R(4, 3, 140, 99, 9, i ? '#42474a' : '#e4e3da')}
              {R(16, 15, 38, 7, 2, i ? '#9caaa9' : orange)}
              {led(121, 19, c)}
              {T(74, 55, d.mods[i][0], 10, 17, i ? 'white' : '#1a2228')}
              {T(74, 80, d.mods[i][1], 14, 13, i ? mint : '#394146')}
              {repeat(8, (j) => R(36 + j * 10, 97, 6, 10, 1, 'url(#brass)'))}
            </g>
          ) : (
            repeat(9, (j) => R(29 + j * 11, 22, 4, 64, 2, '#303639'))
          )}
        </g>
      ))}
      <g filter="url(#lift)">
        {R(35, 220, 470, 340, 22, 'url(#deck)', '#767a79')}
        {R(55, 240, 430, 300, 15, '#121819', '#53595a')}
      </g>
      {repeat(4, (i) => bolt(i % 2 ? 490 : 50, i < 2 ? 234 : 545))}
      {repeat(36, (i) => (
        <path
          transform={`rotate(${10 * i} 270 389)`}
          d={i % 3 ? 'M270 252v5' : 'M270 252v11'}
          stroke={i % 3 ? '#778589' : orange}
          strokeWidth="2"
        />
      ))}
      {d.active === 'random' ? (
        die(d.value)
      ) : capsule ? (
        <g>
          <path
            d="M166 454V376a104 104 0 0 1 208 0V454Z"
            fill="url(#glass)"
            stroke="#8fddd6"
            strokeWidth="3"
          />
          {R(153, 450, 234, 18, 9, 'url(#chrome)')}
          {T(270, 343, d.active, 12, 20, c)}
          {d.active === 'venv' ? (
            repeat(2, (i) => (
              <g>
                {R(185, 361 + i * 39, 170, 32, 6, '#274644')}
                {T(270, 383 + i * 39, d.chips[i] ?? ['requirements.txt', 'pip'][i], 17, 14, mint)}
              </g>
            ))
          ) : (
            <g>
              {R(216, 366, 108, 47, 24, '#051315')}
              {R(bad ? 220 : 277, 370, 41, 39, 20, c)}
            </g>
          )}
        </g>
      ) : d.active === 'os' ? (
        <g>
          <path d="M176 320H253L278 345H364V447H176Z" fill="#ee752f" />
          <path d="M166 366H374L358 450H182Z" fill="#ffc477" />
          {T(270, 413, 'os.path', 12, 19, '#252422')}
        </g>
      ) : (
        <g>
          <circle cx="270" cy="389" r="95" fill="#e4e4d8" />
          {d.active === 'datetime' ? (
            <g stroke="#202329" strokeWidth="9" strokeLinecap="round">
              <path d="M270 389V330" transform={`rotate(${(h || 0) * 30 + (m || 0) / 2} 270 389)`} />
              <path d="M270 389V307" transform={`rotate(${(m || 0) * 6} 270 389)`} />
              <path
                d="M270 406V300"
                stroke={orange}
                strokeWidth="3"
                transform={`rotate(${(sec || 0) * 6} 270 389)`}
              />
            </g>
          ) : (
            <g>
              <path
                d="M206 453L270 321L334 453M211 415H329"
                stroke="#343838"
                strokeWidth="10"
                fill="none"
              />
              <circle cx="270" cy="323" r="17" fill={orange} />
              <path
                d="M270 389V299"
                stroke={orange}
                strokeWidth="4"
                transform={`rotate(${(+d.value || 0) * 15} 270 389)`}
              />
            </g>
          )}
          {bolt(270, 389)}
        </g>
      )}
      {R(155, 486, 230, 45, 9, '#090e10', '#4f5957')}
      {T(270, 516, bad ? 'MODULE ERR' : d.value, 15, 20, c)}
      {R(36, 583, 468, 116, 15, '#171b1c', '#717575')}
      {R(51, 597, 359, 87, 9, '#081a17', '#354e44')}
      {repeat(19, (i) => R(60 + i * 18, 604, 1, 72, 0, '#75ffb815'))}
      {d.logs.map((s, i) => (
        <g key={i}>{T(68, 632 + i * 29, s, 30, 16, c, 'start')}</g>
      ))}
      <circle cx="456" cy="642" r="33" fill="#070c0f" />
      <circle cx="456" cy="642" r="27" fill={orange} />
      <path d="M456 619V634" stroke="#202325" strokeWidth="4" transform="rotate(41 456 642)" />
    </Canvas>
  );
}
export function Ch13Library2D(p: Props) {
  const d = archive(p),
    bad = fault(p),
    green = '#15483c',
    paper = '#fff8e5',
    ink = '#393128',
    night = p.themeMode === 'night',
    c = bad ? red : d.safe ? gold : mint;
  return (
    <Canvas p={p} title="图书馆" bg={night ? ['#253f40', '#112723'] : ['#ebdec2', '#cdb495']}>
      <defs>
        {gradient('walnut', ['#a06641', '#58321e', '#8d5536'], true)}
        {gradient('ram', night ? ['#376168', '#28474b'] : ['#f5ffff', '#b6dfe1'])}
      </defs>
      {repeat(11, (i) => R(24 + 48 * i, -200, 2, 950, 1, '#70553017'))}
      <path d="M-36 742V277A306 306 0 0 1 576 277V742" fill="none" stroke="#f5ead651" strokeWidth="86" />
      <g filter="url(#lift)">
        {R(65, 54, 410, 139, 28, 'url(#ram)', '#fffdf6')}
        {repeat(13, (i) => R(88 + i * 29, 155, 15, 19, 3, night ? '#82d4d6' : '#66a4a9'))}
      </g>
      <g fill={night ? paper : green}>
        <text x="94" y="122" fontFamily="Georgia,serif" fontSize="47">
          RAM
        </text>
      </g>
      {label(236, 116, 'VOLATILE', 14, night ? paper : green, 'start', 2)}
      {R(381, 92, 65, 33, 17, green)}
      {R(bad ? 385 : 417, 96, 25, 25, 13, c)}
      {R(249, 193, 42, 102, 0, green)}
      <g transform={d.mode === 'r' ? 'rotate(180 270 241)' : undefined}>
        <path d="M270 204V270" stroke={c} strokeWidth="4" className="signal" />
        <path d="M258 256L270 269L282 256" fill="none" stroke={c} strokeWidth="4" />
      </g>
      {R(89, 222, 130, 38, 19, 'url(#brass)', '#ae8139')}
      {T(154, 247, 'MODE: ' + d.mode, 10, 17, ink)}
      {label(323, 247, 'UTF-8', 16, night ? paper : green, 'start', 3)}
      <g filter="url(#lift)">
        {R(37, 284, 466, 412, 21, 'url(#walnut)')}
        {repeat(60, (i) => (
          <path
            d={`M44 ${296 + i * 6.5}q110 ${noise(i) * 10} 198 0t251 0`}
            stroke="#34190b24"
            fill="none"
          />
        ))}
        {R(52, 299, 436, 379, 12, green, '#d0b37a')}
      </g>
      {repeat(3, (i) => (
        <g transform={`translate(${79 + i * 11} 320)`}>
          <path d="M0 0H9V27H0Z" fill={i ? '#e1bc72' : '#f2e4b0'} />
          <path d="M1 6H8M1 22H8" stroke={green} />
        </g>
      ))}
      {T(131, 339, d.path, 29, 16, paper, 'start')}
      {R(89, 365, 362, 271, 9, '#c59858')}
      {R(80, 374, 380, 272, 9, '#d4c9ac')}
      <g className="feed">
        {R(72, 382, 396, 272, 8, paper)}
        <text x="96" y="427" fontFamily="Georgia,serif" fontSize="30" fill={green}>
          {d.csv ? 'Catalogue' : d.json ? 'Collection' : 'Journal'}
        </text>
        {T(
          439,
          423,
          bad ? 'I/O ERR' : d.csv ? 'CSV' : d.json ? 'JSON' : 'TXT',
          9,
          17,
          bad ? '#a02912' : green,
          'end',
        )}
        {R(96, 444, 348, 2, 0, green)}
        {repeat(4, (i) => R(96, 486 + 42 * i, 348, 1, 0, '#dacfb7'))}
        {d.csv
          ? d.table.slice(0, 4).map((row, i) => (
              <g key={i}>
                {row.slice(0, 4).map((v, j) => (
                  <g key={j}>
                    {T(
                      [98, 186, 292, 377][j],
                      473 + i * 42,
                      v,
                      [8, 10, 7, 6][j],
                      i ? 15 : 13,
                      i ? ink : '#815127',
                      'start',
                    )}
                  </g>
                ))}
              </g>
            ))
          : d.json && d.tree.length
            ? d.tree.slice(0, 4).map(([k, v], i) => (
                <g key={k}>
                  {R(
                    99,
                    463 + 42 * i,
                    9,
                    9,
                    5,
                    /True|False/.test(v) ? '#d67333' : isFinite(+v) ? '#4278ac' : green,
                  )}
                  {T(122, 473 + 42 * i, k, 15, 14, green, 'start')}
                  {T(439, 473 + 42 * i, v, 15, 14, ink, 'end')}
                </g>
              ))
            : d.text
                .slice(-4)
                .map((s, i) => <g key={i}>{T(102, 473 + i * 42, s, 32, 15, ink, 'start')}</g>)}
      </g>
      {p.episodeId === 65 && (
        <g>
          {R(158, 633, 224, 43, 20, green, '#caa35b')}
          <path d="M178 646L188 642L198 646V655Q198 663 188 667Q178 663 178 655Z" fill={c} />
          {T(284, 660, d.safe ? 'SAFE DEFAULT' : 'PRIMARY', 14, 15, c)}
        </g>
      )}
    </Canvas>
  );
}

function bike(blueprint = false, night = false) {
  const metal = blueprint ? '#94e8ff' : night ? '#589dff' : '#2462ef',
    dark = blueprint ? '#cdf6ff' : night ? '#b4cfe0' : '#16273a';
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {repeat(2, (i) => (
        <g transform={`translate(${45 + 124 * i} 84)`}>
          <circle r="39" stroke={dark} strokeWidth={blueprint ? 2 : 8} />
          <circle r="33" stroke={blueprint ? metal : '#91a2b5'} strokeWidth="2" />
          {repeat(8, (j) => (
            <path d="M0 0V-32" stroke={dark} opacity=".35" transform={`rotate(${45 * j})`} />
          ))}
          <circle r="7" fill={dark} />
        </g>
      ))}
      <path
        d="M45 84L79 35L95 84H45L79 35H147L95 84M142 19L169 84"
        stroke={metal}
        strokeWidth={blueprint ? 3 : 8}
      />
      <path d="M79 35L74 17M141 22L137 8H155M60 16H86" stroke={dark} strokeWidth="6" />
      <path d="M106 74L137 44" stroke={dark} strokeWidth="12" />
      <path d="M114 65L129 51" stroke="#bdff61" strokeWidth="3" />
      <circle cx="95" cy="84" r="11" fill={dark} />
      <path d="M95 84L105 96H113" stroke={blueprint ? metal : '#93a3af'} strokeWidth="4" />
    </g>
  );
}
export function Ch14BikeStation2D(p: Props) {
  const d = mobility(p),
    night = p.themeMode === 'night',
    bad = fault(p),
    ink = '#122942',
    cobalt = '#154ebc';
  const count = Math.max(2, d.bikes.length),
    compact = count === 3;
  return (
    <Canvas p={p} title="共享单车驿站" bg={night ? ['#0b2846', '#152131'] : ['#e2eff7', '#aabdc9']}>
      <defs>
        <pattern id="plans" width="17" height="17" patternUnits="userSpaceOnUse">
          <path d="M17 0H0V17" stroke="#97e0ff44" fill="none" />
        </pattern>
      </defs>
      {R(32, 41, 476, 235, 18, cobalt)}
      {R(32, 41, 476, 235, 18, 'url(#plans)')}
      {label(58, 77, 'CLASS BLUEPRINT', 14, ice, 'start', 2)}
      <g className="display">{T(58, 118, 'class ' + d.name, 22, 25, 'white', 'start')}</g>
      {T(58, 157, '__init__', 12, 16, ice, 'start')}
      {d.pins
        .split(',')
        .slice(0, 3)
        .map((s, i) => (
          <g key={i}>
            {R(59, 177 + i * 24, 7, 7, 4, '#c7ff6c')}
            {T(78, 186 + i * 24, s.trim(), 15, 15, 'white', 'start')}
          </g>
        ))}
      <g transform="translate(258 119) scale(.98)" className="ignite">
        {bike(true)}
      </g>
      <path d="M256 246V257M256 251H471M471 246V257" stroke={ice} />
      {T(
        480,
        77,
        d.base ? d.name + ' → ' + d.base : 'total_bikes  ' + d.bikes.length,
        27,
        12,
        ice,
        'end',
      )}
      {repeat(12, (i) => (
        <path d={`M${i * 70 - 130} 300l-150 490`} stroke="#7191a433" />
      ))}
      {repeat(count, (i) => {
        const b = d.bikes[i],
          y = 302 + i * (310 / count),
          charge = Number.isFinite(b?.charge) ? Math.max(0, Math.min(100, b.charge)) : 0;
        const lock = bad ? red : !b ? '#78909e' : b.locked ? gold : mint;
        return (
          <g transform={`translate(0 ${y})`}>
            <g transform={compact ? 'scale(1 .67)' : undefined}>
              <ellipse cx="162" cy="132" rx="125" ry="9" fill="#0316382b" />
              {R(52, 119, 433, 16, 7, 'url(#chrome)')}
              {R(270, 6, 214, 129, 14, 'url(#chrome)')}
              {R(278, 12, 198, 115, 10, ink)}
            </g>
            {b && (
              <g className="feed">
                <g transform={count === 3 ? 'translate(85 0) scale(.67)' : 'translate(43 0)'}>
                  {bike(false, night)}
                  {R(79, 24, 68, 23, 4, cobalt)}
                  {T(113, 40, b.id, 8, 13)}
                </g>
              </g>
            )}
            {T(298, compact ? 29 : 43, '#0' + (i + 1), 4, 17, ice, 'start')}
            <circle
              cx="451"
              cy={compact ? 24 : 37}
              r={compact ? 8 : 11}
              stroke={lock}
              strokeWidth="4"
              fill="none"
              className="pulse"
            />
            {T(
              388,
              compact ? 29 : 42,
              bad ? 'FAULT' : !b ? 'EMPTY' : b.locked ? 'LOCKED' : 'OPEN',
              7,
              14,
              lock,
            )}
            {repeat(10, (j) => {
              const level = (pct: number) => Math.max(0, Math.min(1, pct / 10 - j));
              const old = level(b?.from ?? 0),
                current = level(charge);
              return (
                <g transform={`translate(${298 + j * 16} ${compact ? 38 : 58})`}>
                  {R(0, 0, 12, compact ? 14 : 23, 2, '#425772')}
                  <rect
                    width="12"
                    height={compact ? 14 : 23}
                    rx="2"
                    fill={charge < 20 ? red : '#bbfa59'}
                    opacity={current}
                  >
                    <animate
                      attributeName="opacity"
                      values={old + ';' + old + ';' + current}
                      keyTimes={`0;${0.15 + (charge > (b?.from ?? 0) ? j : 9 - j) * 0.07};1`}
                      dur=".85s"
                    />
                  </rect>
                </g>
              );
            })}
            {T(298, compact ? 74 : 109, b ? 'self.' + b.id : '—', 12, 14, '#a8c8e0', 'start')}
            {T(
              457,
              compact ? 74 : 109,
              Number.isFinite(b?.charge) ? charge + '%' : '—',
              5,
              18,
              'white',
              'end',
            )}
          </g>
        );
      })}
      {R(36, 625, 468, 82, 15, ink)}
      {led(62, 650, bad ? red : mint)}
      {label(82, 655, '__str__   /   TELEMETRY', 13, ice, 'start', 1)}
      {T(59, 686, bad ? 'LOCK  /  ERROR' : d.status, 38, 16, bad ? red : 'white', 'start')}
    </Canvas>
  );
}
