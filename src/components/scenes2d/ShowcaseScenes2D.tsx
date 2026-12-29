import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { ChapterSceneProps as Props } from './Stage1Scenes2D';
import { extractVarHistory, findNumericVar, splitOutLines } from './SceneStageShell2D';

const repeat = (count: number, draw: (i: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, i) => <React.Fragment key={i}>{draw(i)}</React.Fragment>);
const noise = (i: number) => Math.abs(Math.sin(i * 71.37 + 11) * 4321) % 1;
function gradient(id: string, colors: string[], horizontal = false) {
  return (
    <linearGradient id={id} x2={horizontal ? 1 : 0} y2={horizontal ? 0 : 1}>
      {colors.map((c, i) => (
        <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
      ))}
    </linearGradient>
  );
}
function halo(x: number, y: number, r: number, color: string, sy = 1) {
  return (
    <circle
      transform={'translate(' + x + ' ' + y + ') scale(1 ' + sy + ')'}
      r={r}
      fill={color}
      mask="url(#falloff)"
    />
  );
}
function label(
  x: number,
  y: number,
  value: React.ReactNode,
  size = 13,
  fill = '#fff',
  anchor: 'start' | 'middle' | 'end' = 'start',
  tracking = 0,
) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      xmlSpace="preserve"
      fontSize={size}
      fill={fill}
      letterSpacing={tracking}
    >
      {value}
    </text>
  );
}
function short(value: string, width: number) {
  let out = '',
    n = 0;
  for (const c of value.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')) {
    n += c.charCodeAt(0) > 255 ? 2 : 1;
    if (n > width) return out + '…';
    out += c;
  }
  return out;
}
function output(run: Props['liveRun']) {
  return splitOutLines(run?.ok ? run.stdout : (run?.stderr ?? '')).map((s) => s.trim());
}
function Panel({ p, title, children }: { p: Props; title: string; children: React.ReactNode }) {
  const [replay, restart] = React.useReducer((n) => n + 1, 0);
  return (
    <div className="showcase" data-theme={p.themeMode}>
      <svg key={p.animKey + '-' + replay} viewBox="0 0 540 740" role="img" aria-label={title}>
        <defs>
          <radialGradient id="fade">
            <stop stopColor="white" />
            <stop offset=".4" stopColor="white" stopOpacity=".36" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="falloff" maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill="url(#fade)" />
          </mask>
          <filter id="shadow" x="-40%" y="-60%" width="180%" height="240%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#070e1a" floodOpacity=".42" />
          </filter>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="grain" width="129" height="129" patternUnits="userSpaceOnUse">
            <filter id="texture">
              <feTurbulence baseFrequency=".74" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="129" height="129" filter="url(#texture)" opacity=".095" />
          </pattern>
        </defs>
        {children}
        <rect x="-500" y="-500" width="1540" height="1740" fill="url(#grain)" pointerEvents="none" />
      </svg>
      <button
        aria-label="重播动画"
        onClick={() => {
          if (!p.liveRun) restart();
          p.onReplay();
        }}
      >
        <RotateCcw size={14} />
      </button>
    </div>
  );
}

// The store is built in depth order, from the tiled back wall to the printer.
function ShopStock() {
  return (
    <defs>
      {gradient('milk', ['#b4d4cd', '#fffef0', '#fffde9', '#91b4b7'], true)}
      {gradient('rice', ['#fffef1', '#f9edcb', '#cbb48f'])}
      {gradient('foil', ['#243f40', '#102829', '#395453', '#102526'], true)}
      {gradient('gold', ['#865030', '#ffc575', '#fff3b0', '#db9042', '#bc6c2d', '#ffda83', '#874226'], true)}
      {gradient('paper', ['#ffe5a8', '#e3a457'])}
      <g id="bottle">
        <path d="M-7 -42v8Q-14 -30 -14 -24V-4Q-14 2 0 2T14 -4V-24Q14 -30 7 -34V-42Z" fill="url(#milk)" />
        <rect x="-9" y="-44" width="18" height="6" rx="2" fill="currentColor" />
        <path d="M-14 -23Q0 -20 14 -23V-6Q0 -3 -14 -6Z" fill="currentColor" />
        <path d="M-10 -27v19M-6 -42h6" stroke="#fff9" strokeWidth="3" strokeLinecap="round" />
        {label(0, -10, '乳', 11, 'white', 'middle')}
      </g>
      <g id="riceball">
        <path
          d="M-23 -9L-6 -36Q0 -43 7 -35L23 -9Q27 0 16 0H-16Q-27 0 -23 -9"
          fill="url(#rice)"
          stroke="#ae8961"
        />
        {repeat(29, (i) => (
          <ellipse
            cx={(noise(i) - 0.5) * 30}
            cy={-22 + noise(i + 31) * 14}
            rx="1.7"
            ry="1"
            fill="#ac82423d"
          />
        ))}
        <rect x="-10" y="-22" width="20" height="22" rx="2" fill="url(#foil)" />
        <circle cy="-24" r="6" fill="#f45831" stroke="#fff8dd" strokeWidth="2" />
      </g>
      <g id="bento">
        <path d="M-41 -15H41L36 0H-36Z" fill="#722e21" />
        <rect x="-41" y="-26" width="82" height="16" rx="6" fill="#ffeed6" stroke="#fffa" />
        {repeat(6, (i) => (
          <circle
            cx={-32 + i * 13}
            cy="-18"
            r="6"
            fill={['#eca335', '#86a95d', '#ec633f', '#fff', '#fff', '#ffb839'][i]}
          />
        ))}
        <path d="M-41 -14H41" stroke="#ef6042" strokeWidth="4" />
        <rect x="-9" y="-28" width="18" height="28" fill="#173f40" />
        {label(0, -10, '弁', 12, '#fff8dc', 'middle')}
      </g>
      <g id="bag">
        <path d="M-21 -75V-87a18 18 0 0 1 36 0V-75" fill="none" stroke="#8f552e" strokeWidth="5" />
        <path d="M-42 -78L-24 -88H40L29 -76Z" fill="#995328" />
        <path d="M29 -76L40 -88L44 -12L31 0Z" fill="#b16c33" />
        <path d="M35 -80L36 -19L43 -13L36 -15L31 -2" fill="#834921" />
        <path d="M-42 -78H29L31 0H-45Z" fill="url(#paper)" stroke="#bc7435" />
        <path d="M-42 -77H29M-44 -6H30" stroke="#fff1bb" strokeWidth="2" />
        <path
          d="M-24 -67V-84a17 17 0 0 1 34 0V-67"
          fill="none"
          stroke="#ffe2a1"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="-7" cy="-38" r="18" fill="#147466" />
        <path d="M-18 -33q1 -16 22 -15q-2 19 -22 15L-3 -43" fill="#ffdf9c" stroke="#147466" />
      </g>
    </defs>
  );
}
export function Ch02KonbiniShowcase2D(p: Props) {
  const { liveRun: run, episodeId: ep, ranCode } = p;
  const night = p.themeMode === 'night',
    vars = run?.vars ?? [],
    lines = output(run);
  const packing = run ? /\/\/|%/.test(ranCode.replace(/#.*/g, '')) : [7, 10].includes(ep);
  const printedCounts = lines.flatMap((line) => line.match(/-?\d+/g) ?? []);
  const amount = (names: string[], op: string, index: number) =>
    findNumericVar(vars, [...names, ranCode.match(new RegExp('^(\\w+)\\s*=.*' + op, 'm'))?.[1] ?? '']) ??
    (packing && run?.ok && ranCode.includes(op)
      ? Number(printedCounts[index] ?? (index && !ranCode.includes('//') ? printedCounts[0] : 0) ?? 0)
      : 0);
  const bags = run ? amount(['full_bags', 'bags', 'boxes'], '//', 0) : 3;
  const rest = run ? amount(['leftover', 'remain', 'rem'], '%', 1) : 2;
  const displayStock = run && (!packing || (!bags && !rest));
  const items = findNumericVar(vars, ['items', 'item_count', 'total_items'], run ? null : 17);
  const divisor = ranCode.match(/(?:\/\/|%)\s*(\w+)/)?.[1];
  const capacity = findNumericVar(
    vars,
    [divisor ?? '', 'bag_capacity', 'bag_size', 'capacity'],
    run ? Number(divisor) : 5,
  );
  const money = findNumericVar(
    vars,
    ['total_pay', 'bill', 'right_total', 'subtotal', 'pay', 'total', 'unit_price', 'avg_price'],
    run ? null : ({ 6: 26, 8: 14, 9: 16, 10: 62 } as Record<number, number>)[ep],
  );
  const result =
    run && !run.ok
      ? 'ERR'
      : money != null
        ? '¥' + money
        : packing && items != null
          ? String(items)
          : (lines.at(-1)?.match(/-?\d+(?:\.\d+)?$/)?.[0] ?? lines.at(-1) ?? vars.at(-1)?.value ?? '—');
  const history = extractVarHistory(run);
  const compound = ranCode.match(/^\s*(\w+)\s*[-+*/]=/m)?.[1];
  const evolution = compound ? history.get(compound) : Array.from(history.values()).find((v) => v.length > 1);
  const formula =
    evolution?.join(' → ') ??
    (packing && items != null && capacity && (!run || (ranCode.includes('//') && ranCode.includes('%')))
      ? items + ' // ' + capacity + ' = ' + bags + '  |  ' + items + ' % ' + capacity + ' = ' + rest
      : (ranCode.split('\n').find((l) => /[+*/-]/.test(l) && !l.startsWith('#')) ??
        (ep === 8 ? '0 → 5 → 17 → 14 → 28 → 14' : 'KONBINI   /   CHECKOUT')));
  const receipt = run
    ? (lines.length ? lines : vars.map((v) => v.name + ' = ' + v.value)).slice(-3)
    : ['整袋   //       3', '余件   %        2', money != null ? '合计       ¥' + money : '合计          17'];
  return (
    <Panel p={p} title="24 小时便利店">
      <ShopStock />
      <defs>
        {gradient('wall', night ? ['#162339', '#324049', '#90634c'] : ['#cc9766', '#ffedbc', '#eeb878'])}
        {gradient('ice', ['#639996', '#f9fff0', '#b4ddd0'])}
        {gradient('wood', ['#fff0bd', '#edb979', '#c77c46'])}
        {gradient('pos', ['#475552', '#1b2a2b', '#101e22'])}
        {gradient('roll', ['#b5b4a1', '#fffdee', '#fffef5'])}
        <pattern id="tiles" width="31" height="31" patternUnits="userSpaceOnUse">
          <rect width="31" height="31" stroke="#935b3842" fill="none" />
        </pattern>
      </defs>
      <rect x="-500" y="-500" width="1540" height="1740" fill={night ? '#142d37' : '#276359'} />
      <rect x="-220" y="0" width="980" height="390" fill="url(#wall)" />
      <rect width="540" height="380" fill="url(#tiles)" />
      <path d="M0 72L37 119V345L0 390M540 72L503 119V345L540 390" fill="#573b28" opacity=".52" />
      <path d="M-50 60H590L502 118H38Z" fill="#935531" />
      {repeat(25, (i) => (
        <path d={'M' + (i * 24 - 18) + ' 75L' + (i * 19 + 42) + ' 118'} stroke="#ffc873" strokeWidth="8" />
      ))}
      {[97, 267, 437].map((x) => (
        <g key={x}>
          {halo(x, 101, 80, '#fff6a3', 0.5)}
          <ellipse cx={x} cy="101" rx="25" ry="5" fill="#fffce4" />
        </g>
      ))}
      <g filter="url(#shadow)">
        <path d="M-90 -20H630V80H-90Z" fill={night ? '#133e46' : '#fff8df'} />
        <path d="M-90 66H630" stroke="#007663" strokeWidth="13" />
        <path d="M-90 78H630" stroke="#ff6234" strokeWidth="5" />
        <circle cx="57" cy="29" r="23" fill="#f6512b" />
        <path d="M38 34H76M41 40H73" stroke="#fff6db" strokeWidth="3" />
        <g className="display">
          {label(94, 41, '日和便利店', 30, night ? '#fff6d1' : '#005e50', 'start', 3)}
          {label(443, 41, '24h', 33, '#f65028', 'middle')}
        </g>
        {label(281, 37, 'HIYORI MART', 14, night ? '#79ffce' : '#087462', 'start', 2)}
      </g>
      <g filter="url(#shadow)">
        <rect x="34" y="126" width="319" height="221" rx="7" fill="#275054" />
        {repeat(3, (i) => (
          <g transform={'translate(42 ' + (134 + i * 68) + ')'}>
            <rect width="303" height="63" fill="url(#ice)" />
            <path d="M0 2H303" stroke="#ffffd9" strokeWidth="5" />
            {i === 0
              ? repeat(8, (j) => (
                  <use
                    href="#bottle"
                    x={21 + j * 37}
                    y="53"
                    color={['#1b859a', '#22957e', '#f68135', '#ea583e'][Math.floor(j / 2)]}
                  />
                ))
              : i === 1
                ? repeat(3, (j) => <use href="#bento" x={49 + j * 102} y="51" />)
                : repeat(6, (j) => <use href="#riceball" x={25 + j * 50} y="52" />)}
            <path d="M0 56H303" stroke="#fffeda" strokeWidth="5" />
            {repeat(3, (j) => (
              <rect x={34 + j * 102} y="55" width="28" height="7" fill="#f5b330" />
            ))}
          </g>
        ))}
        <path
          d="M53 234L123 134H167L53 301ZM218 209L270 134H329L218 295ZM218 314L345 151V168L218 331Z"
          fill="#ffffff42"
        />
        <path d="M193 129V338" stroke="#356165" strokeWidth="10" />
        <path d="M189 132V333" stroke="#f2fff9" strokeWidth="2" />
        {[180, 206].map((x) => (
          <rect key={x} x={x} y="213" width="6" height="45" rx="3" fill="#f4ffff" stroke="#7d9a91" />
        ))}
      </g>
      <path d="M431 116V153" stroke="#372521" strokeWidth="4" />
      {halo(431, 201, 123, '#ffda75')}
      <path d="M384 191Q431 106 478 191" fill="#de4622" />
      <ellipse cx="431" cy="191" rx="47" ry="7" fill="#fffaaf" />
      {repeat(3, (i) => (
        <path
          d={'M' + (408 + i * 23) + ' 267q-13 -14 0 -31t0 -29'}
          stroke="#fffde4"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        >
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 4;4 -12;0 -26"
            dur="2.7s"
            begin={-i * 0.8 + 's'}
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0;.85;0"
            dur="2.7s"
            begin={-i * 0.8 + 's'}
            repeatCount="indefinite"
          />
        </path>
      ))}
      <rect x="362" y="284" width="141" height="15" rx="6" fill="#332c26" />
      <path d="M376 272H490V329Q433 351 376 329Z" fill="url(#gold)" />
      <ellipse cx="433" cy="272" rx="58" ry="15" fill="#853824" stroke="#ffde92" strokeWidth="5" />
      {repeat(4, (i) => (
        <ellipse cx={393 + i * 26} cy={270 - (i % 2) * 6} rx="13" ry="12" fill="url(#wood)" />
      ))}
      <rect x="401" y="294" width="64" height="28" rx="3" fill="#a6321e" />
      {label(433, 314, 'おでん', 15, '#fff6da', 'middle')}
      <path d="M-100 343H640V557H-100Z" fill="url(#wood)" />
      {repeat(8, (i) => (
        <path d={'M-10 ' + (352 + i * 26) + 'h560'} stroke="#9a511b30" />
      ))}
      {displayStock ? (
        <g>
          <ellipse cx="267" cy="460" rx="221" ry="25" fill="#72381233" />
          <path d="M61 370H479L504 460L483 477H55L34 460Z" fill="#0c5149" />
          <path d="M61 370H479L504 460H34Z" fill="#158277" stroke="#fff3bc" strokeWidth="5" />
          <path d="M79 383H461L479 448H60Z" fill="#0c5d56" />
          {['riceball', 'bento', 'bottle', 'bottle', 'riceball'].map((id, i) => (
            <g key={i} transform={'translate(' + [110, 221, 314, 365, 428][i] + ' 435) scale(1.35)'}>
              <g className="drop" style={{ animationDelay: i * 0.1 + 's' }}>
                <use href={'#' + id} color={i === 2 ? '#fe6929' : '#4391bf'} />
              </g>
            </g>
          ))}
          {label(
            270,
            508,
            packing ? '整袋  //  0     零散  %  0' : short(lines.at(-1) ?? result, 38),
            16,
            '#61371c',
            'middle',
          )}
        </g>
      ) : (
        <>
          <path d="M324 359L371 517" stroke="#b27a48" strokeDasharray="5 5" />
          {repeat(Math.max(0, Math.min(4, bags)), (i) => (
            <g
              transform={
                'translate(' + (182 + (i - (Math.min(4, bags) - 1) / 2) * (bags > 3 ? 76 : 95)) + ' 472)'
              }
            >
              <ellipse rx="55" ry="9" fill="#8639174d" />
              <g className="drop" style={{ animationDelay: i * 0.1 + 's' }}>
                <use href="#bag" />
                <g transform="translate(15 -58) rotate(-18)">
                  <path d="M0 0L-5 -12" stroke="#754322" />
                  <rect x="-10" y="-3" width="20" height="16" rx="3" fill="#fff1bf" />
                  {label(0, 9, '0' + (i + 1), 10, '#753f1f', 'middle')}
                </g>
              </g>
            </g>
          ))}
          {repeat(Math.max(0, Math.min(6, rest)), (i) => (
            <g
              transform={
                'translate(' +
                (433 + ((i % 3) - (Math.min(rest, 3) - 1) / 2) * 51) +
                ' ' +
                (rest > 3 ? 420 + Math.floor(i / 3) * 52 : 456) +
                ')'
              }
            >
              <ellipse rx="27" ry="6" fill="#86391755" />
              <g className="drop" style={{ animationDelay: 0.3 + i * 0.12 + 's' }}>
                <use href="#riceball" />
              </g>
            </g>
          ))}
          {label(177, 511, '整袋  //  ' + short(String(bags), 12), 17, '#623219', 'middle')}
          {label(437, 511, '零散  %  ' + short(String(rest), 7), 17, '#623219', 'middle')}
        </>
      )}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 147;0 0"
          dur="4s"
          repeatCount="indefinite"
        />
        <rect x="28" y="327" width="484" height="4" rx="2" fill="#ff003c" filter="url(#glow)" />
        <path d="M28 329H512" stroke="#fff0dc" strokeWidth="1" />
        {[28, 512].map((x) => (
          <g key={x}>
            {halo(x, 329, 23, '#ff002a')}
            <circle cx={x} cy="329" r="3" fill="white" />
          </g>
        ))}
      </g>
      <rect x="-80" y="536" width="700" height="245" fill={night ? '#0c3033' : '#086455'} />
      {repeat(56, (i) => (
        <path d={'M' + i * 10 + ' 548v200'} stroke="#00292555" strokeWidth="4" />
      ))}
      <g filter="url(#shadow)">
        <rect
          x="22"
          y="525"
          width="496"
          height="189"
          rx="22"
          fill="url(#pos)"
          stroke="#87908a"
          strokeWidth="2"
        />
        <rect x="39" y="543" width="267" height="129" rx="11" fill="#081b1c" stroke="#626c63" />
        {label(
          57,
          571,
          money != null ? 'TOTAL  /  CNY' : 'RESULT  /  ' + (packing ? 'PCS' : 'OUT'),
          12,
          '#92dfbd',
          'start',
          2,
        )}
        {label(
          288,
          620,
          short(result, 11),
          result.length > 7 ? 23 : result.length > 5 ? 33 : 47,
          '#afffd6',
          'end',
        )}
        <rect x="50" y="632" width="245" height="29" rx="14" fill="#21443f" />
        {label(172, 651, short(formula, 28), 12, '#bdffdf', 'middle')}
        {repeat(22, (i) => (
          <rect x={48 + i * 9} y="685" width="4" height="13" rx="2" fill="#080e10" />
        ))}
        <circle cx="287" cy="691" r="5" fill={run && !run.ok ? 'red' : '#69ffba'} filter="url(#glow)" />
        <rect x="320" y="549" width="182" height="17" rx="7" fill="#030909" stroke="#63726e" />
        <g>
          <animateTransform attributeName="transform" type="translate" from="0 -9" to="0 0" dur=".5s" />
          <path d={'M331 557H491V708' + 'l-5 -4 -5 4'.repeat(16) + 'Z'} fill="url(#roll)" />
          {label(411, 587, 'HIYORI  /  ' + String(ep).padStart(3, '0'), 13, '#253434', 'middle')}
          <path d="M343 597H479" stroke="#887969" strokeDasharray="4 3" />
          {receipt.map((s, i) => (
            <g key={i}>{label(343, 615 + i * 19, short(s, 17), 12, '#3f4035')}</g>
          ))}
          {repeat(36, (i) => (
            <rect x={346 + i * 3.6} y="666" width={noise(i) * 2.7 + 0.5} height="23" fill="#202929" />
          ))}
        </g>
      </g>
    </Panel>
  );
}

type Lamp = { value: string; group: string };
function lampSequence({ liveRun: run, ranCode, episodeId }: Props): Lamp[] {
  if (!run)
    return (episodeId === 23 ? [9, 7, 5, 3, 1] : [0, 1, 2, 3, 4, 5, 6]).map((value) => ({
      value: String(value),
      group: '',
    }));
  const source = ranCode.split('\n');
  const loops = source.flatMap((line, i) => {
    const m = line.match(/^(\s*)for\s+(\w+)\s+in\s+(.+):/);
    return m ? [{ line: i + 1, depth: m[1].length, name: m[2], expr: m[3] }] : [];
  });
  const inner = loops.at(-1),
    outer = loops[0];
  const nested = inner && outer && inner.depth > outer.depth;
  // Output is authoritative for transformed indices and filtered loops. Ignore
  // the chapter's banners and summaries, which aren't visits to a lamp.
  const printed = splitOutLines(run.stdout).flatMap((s) => {
    if (/最终|完毕|全部|休眠|合计|巡检完成|总功率|彩灯数量|^---|^===|^【/.test(s.trim())) return [];
    const nums = s.replace(/(\d)-(?=\d)/g, '$1 ').match(/-?\d+/g);
    if (!nested && nums && /^[-\d,\s[\]]+$/.test(s)) return nums.map((value) => ({ value, group: '' }));
    return [
      {
        value:
          nums?.[nested && nums.length > 1 ? 1 : 0] ??
          s
            .trim()
            .split(/[：: ]/)
            .at(-1) ??
          s,
        group: nested ? (nums?.[0] ?? '') : '',
      },
    ];
  });
  if (!inner || !run.ok) return printed;
  const traced =
    run.trace?.flatMap((t, i) => {
      const read = (name: string) => t.vars.find((v) => v.name === name)?.value;
      const value = read(inner.name);
      const next = source[(run.trace?.[i + 1]?.line ?? 0) - 1];
      return value && t.line === inner.line && next && next.search(/\S/) > inner.depth
        ? [{ value, group: nested ? (read(outer.name) ?? '') : '' }]
        : [];
    }) ?? [];
  if (printed.length)
    return printed.map((l, i) =>
      nested && traced.length === printed.length ? { ...l, group: traced[i].group } : l,
    );
  // Module tracing stops at 40 steps. Complete plain silent ranges analytically.
  function range(expr: string) {
    const args = expr
      .match(/^range\(([^)]+)\)$/)?.[1]
      .split(',')
      .map((x) => Number(x.trim()));
    if (!args?.every(Number.isSafeInteger)) return [];
    const [start, end, step = 1] = args.length === 1 ? [0, args[0]] : args;
    return step
      ? Array.from({ length: Math.min(10000, Math.max(0, Math.ceil((end - start) / step))) }, (_, i) =>
          String(start + i * step),
        )
      : [];
  }
  if (!/\bbreak\b/.test(ranCode) && loops.length === (nested ? 2 : 1)) {
    const values = range(inner.expr);
    const groups = nested ? range(outer.expr) : [''];
    if (values.length && groups.length && values.length * groups.length <= 10000)
      return groups.flatMap((group) => values.map((value) => ({ value, group })));
  }
  return traced;
}
const coastPoint = (t: number) => {
  const a = t < 0.45 ? t / 0.45 : (t - 0.45) / 0.55;
  return t < 0.45
    ? [128 + 297 * Math.sin((a * Math.PI) / 2), 338 + 71 * a]
    : [425 - (355 * (1 - Math.cos(a * Math.PI))) / 2, 409 + 205 * a];
};
const Coast = React.memo(function Coast() {
  return (
    <>
      <defs>
        {gradient('sky', ['#080e38', '#243984', '#7767b4', '#f38798', '#ffd29c'])}
        {gradient('bay', ['#ec8297', '#785da4', '#35438b', '#182c62', '#101639'])}
        {gradient('asphalt', ['#4d4984', '#383765', '#1e214a', '#10162e'])}
        {gradient('tower', ['#9691bb', '#faf1de', '#ffd6b4', '#74537d'], true)}
        {gradient('stripe', ['#952d52', '#ff6549', '#ed3e39', '#802641'], true)}
        {gradient('beam', ['#fff7bcdb', '#ffecac55', '#fff9d500'], true)}
        {gradient('cone', ['#fffcbfc9', '#ffb04469', '#ff9c3024'])}
      </defs>
      <rect x="-500" y="-500" width="1540" height="1740" fill="#090f30" />
      <rect x="-300" y="-20" width="1140" height="310" fill="url(#sky)" />
      {repeat(100, (i) => (
        <circle
          cx={noise(i) * 540}
          cy={noise(i + 122) * 194}
          r={noise(i + 400) * 1.25}
          fill="#fff8ea"
          className="pulse"
          style={{ animationDelay: -i * 0.1 + 's' }}
        />
      ))}
      {halo(405, 100, 109, '#ffccbb')}
      <circle cx="405" cy="100" r="34" fill="#fff4d7" />
      {repeat(17, (i) => (
        <path
          d={
            'M' +
            (noise(i + 200) * 700 - 180) +
            ' ' +
            (114 + noise(i + 40) * 115) +
            'l124 -7 36 2 74 -1 -35 4 -115 2Z'
          }
          fill={i % 2 ? '#feadb276' : '#ffc3af5c'}
        />
      ))}
      <path
        d="M-80 181L54 225L132 210L254 253L322 238L380 219L407 224L510 179L620 154V300H-80"
        fill="#9f639a"
      />
      <path
        d="M-80 169L52 211L89 234L140 242L206 267L328 258L463 226L500 227L620 165V290H-80"
        fill="#604988"
      />
      <rect x="-300" y="275" width="1140" height="421" fill="url(#bay)" />
      {repeat(70, (i) => {
        const h = 8 + noise(i) * 47 * (0.6 + Math.cos(i / 9) * 0.45);
        return (
          <g transform={'translate(' + i * 8 + ' 278)'}>
            <rect y={-h} width="10" height={h} fill={i % 3 ? '#493c77' : '#342e65'} />
            {repeat(Math.floor(h / 7), (j) => (
              <rect
                y={-h + 4 + j * 6}
                x={(j % 2) * 4}
                width="3"
                height="2"
                fill={noise(i + j) > 0.4 ? '#ffcf8b' : '#8277bd'}
              />
            ))}
            <circle
              r={1 + noise(i)}
              fill="#ffde9a"
              className="pulse"
              style={{ animationDelay: -i * 0.26 + 's' }}
            />
            {repeat(7, (j) => (
              <rect
                x={noise(j + i) * 7}
                y={5 + j * noise(i) * 12}
                width={noise(i * j) * 10}
                height="1.4"
                fill={i % 3 ? '#ffb98f99' : '#b295ff99'}
              />
            ))}
          </g>
        );
      })}
      {repeat(195, (i) => (
        <path
          d={'M' + noise(i) * 540 + ' ' + (283 + noise(i + 202) * 320) + 'h' + (4 + noise(i + 54) * 31)}
          stroke="#ffcfeb"
          opacity={noise(i + 91) * 0.38}
        />
      ))}
      <g transform="translate(323 314)">
        <path d="M-20 0H22L13 6H-12Z" fill="#231b4a" />
        <path d="M0 -34V-3H-16ZM3 -25V-3H16Z" fill="#ffe7c6" />
        <path d="M-10 9h22m-17 3h12" stroke="#fbb99e" />
        <animateTransform
          attributeName="transform"
          type="translate"
          values="323 314;375 315;323 314"
          dur="39s"
          repeatCount="indefinite"
        />
      </g>
      <g transform="translate(112 141)">
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1 1;.17 1;-1 1;.17 1;1 1"
            dur="19s"
            repeatCount="indefinite"
          />
          <path d="M0 0L440 -94V-10Z" fill="url(#beam)" />
        </g>
        <path d="M-48 192L-34 34H34L48 192Z" fill="url(#tower)" />
        {repeat(3, (i) => (
          <path
            d={
              'M-' +
              (35 + i * 4) +
              ' ' +
              (49 + i * 48) +
              'q' +
              (35 + i * 4) +
              ' 10 ' +
              (70 + i * 8) +
              ' 0l2 24q-' +
              (37 + i * 4) +
              ' 10 -' +
              (74 + i * 8) +
              ' 0Z'
            }
            fill="url(#stripe)"
          />
        ))}
        {repeat(3, (i) => (
          <rect
            x="-6"
            y={81 + i * 46}
            width="12"
            height="19"
            rx="6"
            fill="#322751"
            stroke="#fff2dc"
            strokeWidth="2"
          />
        ))}
        <path d="M-33 40L-48 26H48L33 40Z" fill="#292349" />
        <rect x="-26" y="-20" width="52" height="44" fill="#ffda6c" stroke="#271f42" strokeWidth="4" />
        <path d="M-36 -20Q-26 -40 0 -42Q23 -40 36 -20Z" fill="url(#stripe)" />
        <path
          d="M0 -64V-41M-35 -20H35M-12 -19V20M12 -19V20M-49 11H49M-50 25H50"
          stroke="#211f41"
          strokeWidth="3"
        />
        {repeat(13, (i) => (
          <path d={'M' + (i * 8 - 48) + ' 9v17'} stroke="#211f41" strokeWidth="2" />
        ))}
        <circle cy="-64" r="4" fill="#ff6358" filter="url(#glow)" />
        {repeat(3, (i) => (
          <circle
            r={46 + i * 10}
            fill="none"
            stroke="#ffdc8a"
            strokeOpacity={0.6 - i * 0.17}
            strokeDasharray={i === 1 ? '3 5' : undefined}
          />
        ))}
        {halo(0, 0, 78, '#ffb542')}
        {halo(0, 0, 29, '#fffcdc')}
        <circle r="8" fill="white" />
      </g>
      <path
        d="M-30 286L20 292L43 316L82 322L156 319L207 348L248 364L165 388L54 403L-30 395Z"
        fill="#23204d"
      />
      <path d="M0 315L88 345L146 332L199 352L101 361L0 392Z" fill="#42316a" />
      {repeat(11, (i) => (
        <path d={'M' + (i * 7 - 12) + ' 348l11 -' + (35 + noise(i) * 54) + ' 14 68Z'} fill="#111637" />
      ))}
    </>
  );
});
export function Ch05NightAvenueShowcase2D(p: Props) {
  const run = p.liveRun;
  const lamps = React.useMemo(() => lampSequence(p), [run, p.ranCode, p.episodeId]);
  const acc = findNumericVar(run?.vars ?? [], [
    'total_watt',
    'total_lamps',
    'total',
    'count',
    'sum_val',
    'lit',
    'acc',
    's',
    'power',
    'sum',
  ]);
  const reverse = Number(lamps[0]?.value) > Number(lamps[1]?.value);
  const count = Math.min(12, lamps.length);
  const [active, setActive] = React.useState(0);
  const [cycle, replay] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    setActive(0);
    let i = 0,
      timer: number;
    function next() {
      if (i >= lamps.length) return;
      const group = lamps[i].group;
      const pause =
        i && group && group !== lamps[i - 1].group ? 460 : Math.min(group ? 130 : 240, 4800 / lamps.length);
      timer = window.setTimeout(
        () => {
          setActive(++i);
          next();
        },
        Math.max(20, pause),
      );
    }
    next();
    return () => clearTimeout(timer);
  }, [p.animKey, cycle, lamps]);
  const start = Math.max(0, active - 8);
  const current = lamps[Math.min(active, lamps.length) - 1];
  const path =
    'M128 338' + Array.from({ length: 100 }, (_, i) => 'L' + coastPoint((i + 1) / 100).join(' ')).join('');
  return (
    <Panel
      p={{
        ...p,
        liveRun: run,
        onReplay: () => {
          if (!run) replay();
          p.onReplay();
        },
      }}
      title="城市照明控制塔"
    >
      <Coast />
      <g className="display">{label(29, 46, '河畔大道', 23, '#fff6ee', 'start', 3)}</g>
      {label(30, 68, 'BAY LIGHTS   /   05', 11, '#c6c6ff', 'start', 2)}
      <path d={path + 'L-80 686H720L630 475Q650 333 128 338'} fill="url(#asphalt)" />
      {[2, 9, 22, 76].map((x, i) => (
        <path
          key={x}
          d={path}
          transform={'translate(' + x + ' 0)'}
          fill="none"
          stroke={['#ffc59e', '#100f30', '#ffa983', '#d1acdc'][i]}
          strokeWidth={i === 1 ? 9 : 2}
          opacity={i === 3 ? 0.5 : 0.9}
          strokeDasharray={i === 3 ? '19 16' : undefined}
        />
      ))}
      {repeat(36, (i) => {
        const t = i / 36,
          [x, y] = coastPoint(t),
          [nx, ny] = coastPoint((i + 1) / 36),
          h = 6 + t * t * 30;
        return (
          <path
            d={'M' + x + ' ' + y + 'v-' + h + 'L' + nx + ' ' + (ny - h - 1)}
            stroke="#121537"
            fill="none"
            strokeWidth={1 + 3 * t}
          />
        );
      })}
      {repeat(count, (i) => {
        const index = reverse ? count - i - 1 : i;
        // Spread the poles around the hairpin instead of stacking them at its apex.
        const fraction = count === 1 ? 0.83 : i / (count - 1);
        const t = fraction < 0.5 ? 0.05 + fraction * 0.68 : 0.52 + (fraction - 0.5) * 0.92;
        const [x, y] = coastPoint(t),
          scale = 0.26 + t * t * 0.88;
        const last = index + Math.floor((active - 1 - index) / count) * count;
        return (
          <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}>
            <path d="M-12 0H12L7 -20L4 -24V-111H-4V-24L-8 -19Z" fill="#12132d" />
            <path
              d="M0 -96V-150C0 -185 57 -185 57 -151M0 -110Q10 -150 56 -151"
              stroke="#10102c"
              strokeWidth="5"
              fill="none"
            />
            <path d="M-3 -32V-145M-8 -20H8M-6 -102H6" stroke="#bc8291" strokeWidth="2" />
            <path d="M39 -139L55 -155H60L75 -139Z" fill="#131434" />
            {last >= 0 && (
              <g key={last} className="ignite">
                <ellipse cx="57" cy="-64" rx="45" ry="78" fill="#ffb641" opacity=".13" filter="url(#glow)" />
                <path d="M43 -139L-6 1Q49 18 122 1L71 -139Z" fill="url(#cone)" />
                {halo(57, -138, 66, '#ffae32')}
                {halo(57, -138, 35, '#ffe579')}
                {halo(58, 0, 84, '#ffab47', 0.23)}
                <ellipse cx="57" cy="-138" rx="14" ry="6" fill="#ffffd3" />
                {repeat(12, (j) => (
                  <rect
                    x={30 + noise(j) * 35}
                    y={-2 + j * 2.3}
                    width={noise(j + 5) * 38}
                    height="1.3"
                    fill="#ffe1a7aa"
                  />
                ))}
              </g>
            )}
          </g>
        );
      })}
      {repeat(45, (i) => (
        <path
          d={
            'M' + (250 + noise(i) * 320) + ' ' + (489 + noise(i + 44) * 129) + 'h' + (8 + noise(i + 17) * 47)
          }
          stroke="#efbbde"
          opacity={noise(i) * 0.12}
        />
      ))}
      <path d="M548 501Q435 580 202 640" stroke="#c99396" opacity=".6" strokeWidth="3" fill="none" />
      <path d="M548 507Q435 590 211 640L560 645Z" fill="#0a112e" />
      <rect x="-100" y="615" width="740" height="170" fill="#0a102bf2" />
      <path d="M0 615H540" stroke="#ae9ad8" opacity=".52" />
      {label(
        29,
        652,
        run && !run.ok
          ? 'FAULT'
          : current?.group
            ? '点亮序列   /   ZONE ' + short(current.group, 6)
            : '点亮序列   /   SEQUENCE',
        13,
        '#ffc89b',
        'start',
        1,
      )}
      {label(
        508,
        652,
        acc != null
          ? 'Σ  ' + short(String(acc), 13) + (run?.vars.some((v) => v.name === 'total_watt') ? ' W' : '')
          : active + ' / ' + lamps.length,
        18,
        '#ffe1b1',
        'end',
      )}
      {lamps.slice(start, start + 8).map((l, i) => (
        <g
          key={i + start}
          transform={'translate(' + (29 + 61 * i) + ' 670)'}
          opacity={i + start < active ? 1 : 0.35}
        >
          <rect
            width="51"
            height="41"
            rx="10"
            fill={i + start === active - 1 ? '#ffb56b' : '#282947'}
            stroke="#ffbd8659"
          />
          {label(25, 27, short(l.value, 4), 14, i + start === active - 1 ? '#151730' : '#ffe2b1', 'middle')}
        </g>
      ))}
      {run && !run.ok && label(30, 730, short(output(run).at(-1) ?? '', 58), 12, '#ff9388')}
    </Panel>
  );
}

function packet(path: string, color: string, dur: number, delay = 0) {
  return (
    <g>
      <animateMotion path={path} dur={dur + 's'} begin={delay + 's'} repeatCount="indefinite" />
      {halo(0, 0, 18, color)}
      <circle r="5" fill={color} />
      <circle r="2.7" fill="#fff" />
    </g>
  );
}
function VoltageDial({ color, value }: { color: string; value: number }) {
  const angle = (i: number) => (i / 300) * 124 - 62;
  return (
    <g transform="translate(167 227)">
      <path d="M-102 -54A115 115 0 0 1 102 -54" fill="none" stroke="#324055" strokeWidth="9" />
      <path
        d="M-102 -54A115 115 0 0 1 102 -54"
        fill="none"
        stroke={color}
        strokeWidth="6"
        pathLength="300"
        strokeDasharray={value + ' 301'}
      />
      {repeat(31, (i) => (
        <g transform={'rotate(' + angle(i * 10) + ')'}>
          <path d={i % 5 ? 'M0 -105v6' : 'M0 -106v13'} stroke="#d7e7eb" strokeWidth={i % 5 ? 1 : 2} />
          {!(i % 5) && (
            <g transform={'translate(0 -78) rotate(' + -angle(i * 10) + ')'}>
              {label(0, 4, i * 10, 12, '#cddde0', 'middle')}
            </g>
          )}
        </g>
      ))}
      <g transform={'rotate(' + angle(value) + ')'}>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="-62"
          to={angle(value).toString()}
          dur=".9s"
          calcMode="spline"
          keySplines=".22 .85 .27 1"
        />
        <path d="M-4 0L0 -105L4 0" fill="#ff6b30" />
      </g>
      <circle r="14" fill="url(#rim)" stroke="#050c18" strokeWidth="3" />
      <circle r="8" fill="#152238" />
    </g>
  );
}
function Lever({
  x,
  name,
  on,
  down,
  color,
}: {
  x: number;
  name: string;
  on: boolean;
  down: boolean;
  color: string;
}) {
  return (
    <g transform={'translate(' + x + ' 503)'}>
      <rect
        x="-68"
        y="-46"
        width="136"
        height="93"
        rx="12"
        fill="url(#rim)"
        stroke="#101419"
        strokeWidth="2"
      />
      <rect x="-65" y="-43" width="130" height="87" rx="10" fill="url(#metal)" />
      <rect x="-55" y="-35" width="52" height="70" rx="9" fill="#090d13" stroke="#8e9399" />
      <g transform={'translate(-29 0) scale(1 ' + (down ? -1 : 1) + ')'}>
        <g className={down ? 'lever' : ''}>
          <rect x="-21" y="-29" width="42" height="60" rx="7" fill="#171c24" />
          <rect x="-21" y="-30" width="42" height="48" rx="6" fill={on ? 'url(#switch)' : 'url(#rim)'} />
          <rect
            x="-21"
            y="-30"
            width="42"
            height="31"
            rx="5"
            fill={on ? '#ff793a' : '#b6bdc3'}
            stroke="#fffb"
          />
          {repeat(4, (i) => (
            <path d={'M-15 ' + (-24 + i * 6) + 'h30'} stroke="#15171e80" strokeWidth="2" />
          ))}
        </g>
      </g>
      <circle cx="30" cy="-15" r="9" fill="#111823" stroke="#777d84" />
      <circle cx="30" cy="-15" r="5" fill={on ? color : '#47525a'} filter={on ? 'url(#glow)' : undefined} />
      {label(30, 17, name, 13, '#f0f3ef', 'middle')}
    </g>
  );
}
export function Ch12BreakerBoxShowcase2D(p: Props) {
  const run = p.liveRun,
    lines = output(run);
  const trip = run && !run.ok;
  const caught =
    !trip &&
    (run
      ? !!run.exceptions?.length || (!run.exceptions && /\[except\]|警告|捕获/.test(run.stdout))
      : [57, 59].includes(p.episodeId));
  const color = trip ? '#ff4d46' : caught ? '#ffb235' : '#53f8b4';
  const value = trip
    ? 0
    : Math.min(
        300,
        Math.max(
          0,
          findNumericVar(run?.vars ?? [], ['voltage', 'volts', 'avg_v', 'v']) ??
            Number(run?.stdout.match(/(\d+)\s*V\b/)?.[1] ?? 220),
        ),
      );
  const normal = 'M66 339H139L179 299H349L389 339H472';
  const bypass = 'M66 339H139L191 391H337L389 339H472';
  const active = trip ? 'M66 339H139' : caught ? bypass : normal;
  const diagnosis = trip
    ? lines.at(-1)?.split(':')[0]
    : (run?.exceptions?.at(-1) ?? (caught ? 'ValueError' : 'NOMINAL'));
  const text = run
    ? (lines.length ? lines : run.vars.map((v) => v.name + ' = ' + v.value)).slice(-2)
    : [
        caught ? 'ValueError  /  安全旁路已接通' : '电压检测正常',
        caught ? '备用电压  220 V' : '线路自检完成',
      ];
  return (
    <Panel p={p} title="应急维修站">
      <defs>
        {gradient('metal', ['#69747d', '#46525f', '#34414d', '#28303a'])}
        {gradient('rim', ['#10151b', '#3f4652', '#dce3e5'])}
        {gradient('switch', ['#ff6a29', '#fe5c19', '#872810'])}
        {gradient('board', ['#071322', '#132944', '#0a192b', '#081625'])}
        <pattern id="brushed" width="130" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 1h130M5 4h105" stroke="#ffffff10" strokeWidth=".65" />
        </pattern>
        <pattern id="pcb" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r=".9" fill="#5481a380" />
        </pattern>
        <pattern id="crt" width="5" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 1h5" stroke="#0005" />
        </pattern>
      </defs>
      <rect x="-500" y="-500" width="1540" height="1740" fill="#181e28" />
      <rect
        x="2"
        y="2"
        width="536"
        height="736"
        rx="21"
        fill="url(#metal)"
        stroke="#909aa2"
        strokeWidth="3"
      />
      <rect x="3" y="3" width="534" height="734" rx="20" fill="url(#brushed)" />
      {[19, 521].map((x) =>
        [66, 717].map((y) => (
          <g key={x + y} transform={'translate(' + x + ' ' + y + ') rotate(' + ((x * y) % 90) + ')'}>
            <circle r="10" fill="#0c131c" stroke="#7a828d" />
            <circle r="7" fill="url(#rim)" />
            <path d="M-5 0H5M0 -5V5" stroke="#171d23" strokeWidth="2.5" />
          </g>
        )),
      )}
      {repeat(4, (i) => (
        <path d={'M' + (36 + i * 11) + ' 43l10 -22h7l-10 22Z'} fill="#ff783a" />
      ))}
      <g className="display">{label(102, 44, '应急维修站', 23, '#f5f4eb', 'start', 2)}</g>
      {label(464, 40, 'M–12   /   PROTECTION', 12, '#e5eaee', 'end', 1)}
      <rect x="32" y="67" width="476" height="375" rx="21" fill="url(#rim)" filter="url(#shadow)" />
      <rect
        x="38"
        y="73"
        width="464"
        height="362"
        rx="16"
        fill="url(#board)"
        stroke="#070d15"
        strokeWidth="6"
      />
      <rect x="43" y="81" width="454" height="348" rx="12" fill="url(#pcb)" />
      <VoltageDial color={color} value={value} />
      <path d="M307 106V242M58 261H482" stroke="#50647c" />
      {halo(402, 159, 85, color, 0.68)}
      <circle cx="402" cy="153" r="45" fill="#071622" stroke={color} strokeWidth="3" filter="url(#glow)" />
      <circle cx="402" cy="153" r="37" fill="none" stroke={color} strokeDasharray="1 4" />
      <g className="display">{label(402, 163, value.toFixed(0) + ' V', 26, color, 'middle')}</g>
      {label(402, 229, trip ? 'TRIP' : caught ? 'BYPASS' : 'ONLINE', 17, color, 'middle', 2)}
      {[normal, bypass].map((d) => (
        <path key={d} d={d} stroke="#436079" strokeWidth="4" fill="none" />
      ))}
      {repeat(3, (i) => (
        <path
          d={
            'M63 ' +
            (287 + i * 10) +
            'h43l19 19M474 ' +
            (287 + i * 10) +
            'h-43l-19 19M63 ' +
            (399 - i * 10) +
            'h44l16 -16M474 ' +
            (399 - i * 10) +
            'h-44l-16 -16'
          }
          fill="none"
          stroke="#b088617a"
          strokeWidth="2"
        />
      ))}
      <path d={active} fill="none" stroke={color} strokeWidth="4" filter={trip ? undefined : 'url(#glow)'} />
      {[66, 139, 389, 472].map((x) => (
        <g key={x}>
          <circle cx={x} cy="339" r="11" fill="#e7a75b" />
          <circle cx={x} cy="339" r="7" fill="#10233b" stroke="#ffe4ac" />
        </g>
      ))}
      {!trip && packet(active, color, 2.1)}
      {!trip && packet(active, color, 2.1, -1.05)}
      {caught && packet('M389 339V397', color, 1.05)}
      {[63, 474].map((x) => (
        <g key={x}>
          {repeat(3, (i) => (
            <g>
              {[287 + i * 10, 399 - i * 10].map((y) => (
                <circle key={y} cx={x} cy={y} r="2.7" fill="#aa805e" />
              ))}
            </g>
          ))}
        </g>
      ))}
      {label(265, 283, 'ELSE', 12, !caught && !trip ? color : '#8ca4be', 'middle', 2)}
      {label(265, 365, 'EXCEPT', 12, caught ? color : '#8ca4be', 'middle', 2)}
      {label(93, 366, 'TRY', 12, '#d9e6ee', 'middle')}
      {label(442, 366, 'FINALLY', 12, '#d9e6ee', 'middle')}
      <path
        d="M224 299h14l5 -8 10 16 10 -16 10 16 10 -16 6 8h14"
        stroke={!caught && !trip ? color : '#8ca4be'}
        strokeWidth="3"
        fill="#0c1a2d"
      />
      <rect x="220" y="381" width="90" height="20" rx="5" stroke="#b1cadb" fill="#97bed42b" />
      {[217, 298].map((x) => (
        <rect key={x} x={x} y="379" width="15" height="24" rx="3" fill="url(#rim)" />
      ))}
      <path
        d="M389 341v56m-13 0h26m-21 6h16m-12 6h8"
        stroke={caught ? color : '#668299'}
        strokeWidth="2"
        fill="none"
      />
      {(caught || trip) && (
        <g filter="url(#glow)">
          <path d="M140 311l-10 19 14 -3 -13 25 14 -8 -7 20" stroke="white" strokeWidth="4" fill="none" />
          <animate
            attributeName="opacity"
            values="0;1;.4;1;0"
            dur=".62s"
            fill="freeze"
            repeatCount={trip ? 'indefinite' : 1}
          />
        </g>
      )}
      <path d="M53 82H435L64 199H43V95Z" fill="#fff" opacity=".035" />
      <Lever x={111} name="try" on={!trip} down={!!trip} color={color} />
      <Lever x={270} name="except" on={caught} down={caught} color={color} />
      <Lever
        x={429}
        name="finally"
        on={!!(!run || /\bfinally\s*:/.test(p.ranCode))}
        down={false}
        color={color}
      />
      <rect x="31" y="565" width="478" height="139" rx="17" fill="url(#rim)" />
      <rect
        x="37"
        y="571"
        width="466"
        height="127"
        rx="13"
        fill={trip ? '#230c12' : caught ? '#201909' : '#071719'}
        stroke="#11181b"
        strokeWidth="5"
      />
      {halo(240, 632, 236, color + '24', 0.4)}
      {label(58, 606, short(diagnosis ?? '', 24), 16, color)}
      {repeat(6, (i) => (
        <path d={'M' + (317 + i * 31) + ' 580v41'} stroke="#baffef26" />
      ))}
      <path
        d={
          'M316 602' +
          Array.from(
            { length: 155 },
            (_, i) => 'L' + (317 + i) + ' ' + (602 + (trip ? noise(i) * 36 - 18 : Math.sin(i * 0.16) * 12)),
          ).join(' ')
        }
        fill="none"
        stroke={color}
        strokeWidth="2"
        filter="url(#glow)"
      />
      <path d="M58 624H480" stroke={color} opacity=".4" />
      {text.map((v, i) => (
        <g key={i}>{label(58, 650 + i * 26, short(v, 53), 13, color)}</g>
      ))}
      <rect x="42" y="577" width="456" height="117" rx="12" fill="url(#crt)" />
    </Panel>
  );
}

function NodeIcon({
  x,
  y,
  name,
  color,
  children,
}: {
  x: number;
  y: number;
  name: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {halo(0, 0, 72, color + '8c')}
      <circle r="33" fill="#08172c" stroke={color} strokeWidth="1.6" />
      <circle r="38" fill="none" stroke={color} strokeOpacity=".43" strokeDasharray="2 4" />
      <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4">
        {children}
      </g>
      <rect x="-47" y="41" width="94" height="21" rx="6" fill="#061429" />
      {label(0, 56, name, 13, color, 'middle', 1)}
    </g>
  );
}
function RadarDial() {
  return (
    <g transform="translate(270 322)">
      {halo(0, 0, 277, '#164281')}
      {repeat(5, (i) => (
        <circle
          r={42 * (i + 1)}
          fill="none"
          stroke="#528bc1"
          opacity={i === 4 ? 0.75 : 0.36}
          strokeDasharray={i % 2 ? '3 4' : undefined}
        />
      ))}
      {repeat(180, (i) => (
        <g transform={'rotate(' + i * 2 + ')'}>
          <path
            d={i % 15 ? (i % 5 ? 'M0 -212v5' : 'M0 -214v10') : 'M0 -217v17'}
            stroke={i % 15 ? '#6381a9' : '#b0defe'}
            strokeWidth={i % 15 ? 1 : 2}
          />
          {!(i % 15) && <path d="M0 -200V0" stroke="#5685ba" strokeOpacity=".34" />}
        </g>
      ))}
      {repeat(12, (i) => {
        const a = (i * Math.PI) / 6;
        return (
          <g>
            {label(
              Math.sin(a) * 235,
              -Math.cos(a) * 229 + 4,
              String(i * 30).padStart(3, '0') + '°',
              11,
              '#97b5d4',
              'middle',
            )}
          </g>
        );
      })}
      <g>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="-50"
          to="310"
          dur="8s"
          repeatCount="indefinite"
        />
        {repeat(60, (i) => (
          <path
            d="M0 0L0 -205L4 -205Z"
            fill="#27ffdf"
            opacity={0.37 * (i / 60) ** 2}
            transform={'rotate(' + (i - 60) + ')'}
          />
        ))}
        <path d="M0 0V-205" stroke="#73ffe9" strokeWidth="2" filter="url(#glow)" />
      </g>
      {repeat(24, (i) => (
        <circle
          transform={'rotate(' + noise(i) * 360 + ')'}
          cy={-50 - noise(i + 111) * 148}
          r={1 + noise(i + 38) * 2}
          fill="#58fae0"
          className="pulse"
          style={{ animationDelay: -i * 0.23 + 's' }}
        />
      ))}
      <g transform="translate(0 -27)" stroke="#bbe5fe" strokeWidth="2" fill="none">
        <ellipse cy="102" rx="50" ry="10" fill="#1c507f" stroke="#59c4ed" />
        <ellipse cy="102" rx="70" ry="17" opacity=".3" />
        <path
          d="M-32 102L0 -25L32 102M-23 102L17 45L-10 18L5 -5M23 102L-17 45L10 18L-5 -5M-18 44H18M-25 73H25M0 102V-35"
          fill="#0d224450"
        />
        {repeat(3, (i) => (
          <g
            transform={'translate(0 -34) scale(' + (1 + i * 0.57) + ') translate(0 34)'}
            stroke="#6bfff7"
            strokeWidth={2 / (1 + i * 0.57)}
            strokeLinecap="round"
          >
            <path d="M-14 -45Q-25 -34 -14 -23M14 -45Q25 -34 14 -23" />
          </g>
        ))}
        {halo(0, -34, 26, '#31ffe1')}
        <circle cy="-34" r="6" fill="#91fff8" filter="url(#glow)" />
      </g>
    </g>
  );
}
function payloadRows(raw: string) {
  try {
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      body = JSON.parse(
        raw
          .replace(/'([^']*)'/g, '"$1"')
          .replace(/\b(True|False|None)\b/g, (v) => (v === 'None' ? 'null' : v.toLowerCase())),
      );
    }
    const rows: string[] = [];
    function visit(obj: unknown, indent: string) {
      if (!obj || typeof obj !== 'object') return;
      for (const [k, v] of Object.entries(obj)) {
        const nested = v !== null && typeof v === 'object';
        rows.push(
          indent +
            k +
            ' : ' +
            (nested ? (Array.isArray(v) ? '[' + v.length + ']' : '{ }') : JSON.stringify(v)),
        );
        if (nested) visit(v, indent + '  ');
      }
    }
    visit(body, '');
    if (rows.length) return rows;
  } catch {
    /* Plain stdout is also a valid response. */
  }
  return raw.split('\n');
}
export function Ch16RadarShowcase2D(p: Props) {
  const run = p.liveRun,
    lines = output(run),
    vars = run?.vars ?? [];
  const statusValue =
    findNumericVar(vars, ['status_code', 'status', 'http_code', 'code']) ??
    Number(vars.find((v) => /^(status_code|status|http_code|code)$/.test(v.name))?.value.match(/\d{3}/)?.[0]);
  const status = statusValue != null && statusValue >= 100 && statusValue < 600 ? statusValue : null;
  const codes = lines.flatMap((line) => line.match(/(?:HTTP\s*|状态码[：:]?\s*|^)([2-5]\d\d)\b/i)?.[1] ?? []);
  const code = run && !run.ok ? 0 : (status ?? Number(codes.at(-1) ?? 200));
  const cache = run
    ? /缓存|cache hit|fallback|timeout|超时/i.test(lines.join(' ')) ||
      run.exceptions?.includes('TimeoutError') ||
      vars.some((v) => /^(use_cache|from_cache|fallback|timeout)$/.test(v.name) && v.value === 'True')
    : p.episodeId === 79;
  const color = cache ? '#c296ff' : code >= 500 || !code ? '#ff758c' : code >= 400 ? '#ffb359' : '#48f5d0';
  const body =
    [...lines].reverse().find((s) => s.startsWith('{') || /^\[\s*[\[{"'\d\]]/.test(s)) ??
    vars.find((v) => /^(payload|body|data|response|resp|result)$/.test(v.name))?.value ??
    (lines.length ? undefined : vars.find((v) => v.pyType === 'dict')?.value);
  const payload = body?.replace(/^['"]([\[{].*[\]}])['"]$/, '$1');
  const rows = run
    ? payloadRows(payload?.match(/^[\[{]/) ? payload : lines.join('\n') || payload || '—')
    : ['station : { }', '  name : "南门站"', '  online : true', 'notices : [2]'];
  const request = 'M116 337C103 121 437 121 424 337',
    response = 'M424 337C429 489 111 489 116 337',
    detour = 'M424 337Q420 472 270 470Q120 472 116 337';
  const latency = findNumericVar(vars, ['latency_ms', 'response_ms', 'latency']);
  return (
    <Panel p={p} title="通讯信号塔">
      <defs>
        {gradient('deck', ['#0b2038', '#041026', '#030914'])}
        {gradient('frost', ['#1b334ce8', '#0e1b31d9'])}
        <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M0 30V0H30" stroke="#5484a725" fill="none" />
        </pattern>
      </defs>
      <rect x="-500" y="-500" width="1540" height="1740" fill="#030914" />
      <rect x="-300" width="1140" height="740" fill="url(#deck)" />
      <rect width="540" height="740" fill="url(#grid)" />
      {label(26, 31, 'HTTP   /   通讯信号塔', 12, '#b1cbe0', 'start', 2)}
      <g className="display">
        {label(
          25,
          71,
          cache
            ? 'LOCAL CACHE'
            : !code
              ? 'ERROR'
              : code +
                ' ' +
                (({ 200: 'OK', 404: 'NOT FOUND', 500: 'SERVER ERROR' } as Record<number, string>)[code] ??
                  'HTTP'),
          cache || code >= 400 ? 27 : 38,
          color,
        )}
      </g>
      {repeat(5, (i) => (
        <rect
          x={322 + i * 9}
          y={67 - 6 * i}
          width="5"
          height={7 + 6 * i}
          rx="1"
          fill={i < (cache ? 1 : code === 200 ? 5 : 2) ? color : '#31506b'}
        />
      ))}
      <rect x="379" y="44" width="131" height="33" rx="16" stroke="#8aabc54f" fill="#a2caff12" />
      {label(
        444,
        65,
        latency != null
          ? short(String(latency), 9) + ' ms'
          : run
            ? 'RUN ' + run.durationMs + ' ms'
            : 'DEMO  24 ms',
        13,
        '#d7ebff',
        'middle',
      )}
      <RadarDial />
      {[request, cache ? detour : response].map((path, i) => (
        <g key={path}>
          <path
            d={path}
            fill="none"
            stroke={i ? color : '#69b8ff'}
            strokeWidth="6"
            opacity=".26"
            filter="url(#glow)"
          />
          <path
            d={path}
            fill="none"
            stroke={i ? color : '#79beff'}
            strokeWidth="2"
            strokeDasharray={i ? '6 5' : undefined}
          />
          {packet(path, i ? color : '#89cfff', 3, -i * 1.5)}
        </g>
      ))}
      {label(270, 165, 'GET  →', 14, '#92cfff', 'middle', 2)}
      <NodeIcon x={116} y={337} name="CLIENT" color="#8acaff">
        <rect x="-16" y="-12" width="32" height="22" rx="3" />
        <path d="M-20 15H20M-8 -6L-3 -1L-8 4M1 4H9" />
      </NodeIcon>
      <NodeIcon x={424} y={337} name="CLOUD API" color={color}>
        <path d="M-10 10A9 9 0 0 1 -11 -8A12 12 0 0 1 12 -6A8 8 0 0 1 12 10Z" />
      </NodeIcon>
      {cache ? (
        <NodeIcon x={270} y={470} name="CACHE" color={color}>
          <path d="M0 -18L15 -11V0Q14 13 0 19Q-14 13 -15 0V-11ZM-7 0L-2 6L8 -6" />
        </NodeIcon>
      ) : (
        label(270, 481, '←  RESPONSE', 14, color, 'middle', 2)
      )}
      <rect x="23" y="565" width="494" height="154" rx="18" fill="url(#frost)" stroke="#97c4f456" />
      <path d="M24 607H516" stroke="#a0c7fa36" />
      {label(
        44,
        592,
        '{ }   ' + (payload?.match(/^[\[{]/) || !run ? 'JSON PAYLOAD' : 'OUTPUT'),
        14,
        '#d5eaff',
        'start',
        1,
      )}
      {label(495, 592, cache ? 'OFFLINE' : code === 200 ? 'RECEIVED' : 'FAULT', 12, color, 'end', 1)}
      {rows.slice(0, 4).map((row, i) => {
        const [k, ...rest] = row.split(' : ');
        return (
          <g key={i}>
            {label(44, 631 + i * 23, '0' + (i + 1), 12, '#7795b5')}
            <text x={row.startsWith(' ') ? 97 : 77} y={631 + i * 23} fill="#a2cdff" fontSize="15">
              {short(k.trim(), rest.length ? 16 : 40)}
              {rest.length > 0 && <tspan fill={color}>{' : ' + short(rest.join(' : '), 19)}</tspan>}
            </text>
          </g>
        );
      })}
    </Panel>
  );
}
