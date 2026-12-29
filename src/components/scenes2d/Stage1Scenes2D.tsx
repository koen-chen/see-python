import React from 'react';
import type { PyRunResult } from '../../lib/pyodideRunner';
import type { WorldThemeMode } from '../../lib/threeHelpers';
import { Panel, gradient, halo, label, fit, repeat, box, delay, noise } from './ShowcaseScenes2D';
import { data, unquote } from './stage12Data';

export interface ChapterSceneProps {
  chapterId: number;
  episodeId: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  themeMode: WorldThemeMode;
  animKey: number;
  onReplay: () => void;
}

export function Ch03Cafe2D(p: ChapterSceneProps) {
  const { night, run, vars, lines, stdout } = data(p),
    ink = '#352420',
    copper = '#cc794a',
    cream = '#fff0cf';
  const match = p.ranCode.match(/(\w+)\[(-?\d*)(:?)(-?\d*)(?::(-?\d+))?\]/);
  const source = vars.find((v) => v.name === match?.[1]) ?? vars.find((v) => v.pyType === 'str');
  const s = source ? unquote(source.value) : run ? (stdout[0] ?? '') : 'A08-冰美式';
  const chars = Array.from(s),
    len = chars.length;
  const index = (n: string) => (Number(n) < 0 ? len + Number(n) : Number(n));
  const stride = Number(match?.[5] ?? 1);
  const start = match
    ? match[2]
      ? index(match[2])
      : stride < 0
        ? len - 1
        : 0
    : run
      ? Array.from(s).length - Array.from(s.trimStart()).length
      : 4;
  const stop = match
    ? match[3]
      ? match[4]
        ? index(match[4])
        : stride < 0
          ? -1
          : len
      : start + 1
    : run
      ? Array.from(s.trimEnd()).length
      : len;
  const offset = Math.min(Math.max(0, len - 12), Math.max(0, start - 3)),
    visible = chars.slice(offset, offset + 12),
    w = Math.min(65, 468 / visible.length);
  return (
    <Panel p={p} title="咖啡厅">
      <defs>
        {gradient('walnut', night ? ['#171725', '#522e29'] : ['#83482c', '#d19557'])}
        {gradient('china', ['#bd9987', '#fffdf2', '#eed6b8', '#ad826f'], true)}
        {gradient('marble', ['#f5e3cd', '#ceb4a4'])}
      </defs>
      {box(-500, -400, 1600, 1600, 'url(#walnut)')}
      {repeat(26, (i) => box(i * 25 - 30, -90, 3, 380, '#27162340'))}
      {halo(250, 95, 344, '#ffcf88', 0.7)}
      {box(-150, 250, 840, 142, 'url(#marble)')}
      {repeat(9, (i) => (
        <path d={`M${i * 95 - 200} 250l139 75 60 11 70 46`} stroke="#8e79682b" fill="none" />
      ))}
      <g filter="url(#shadow)">
        {repeat(4, (i) => (
          <g transform={`translate(${83 + 56 * i} 84)`}>
            <path d="M16-11Q40-34 17-35" stroke={cream} strokeWidth="5" fill="none" />
            {box(-19, -43, 39, 43, 'url(#china)', 10)}
          </g>
        ))}
        {box(34, 75, 298, 212, 'url(#steel)', 24)}
        {box(51, 137, 264, 133, ink, 11)}
        {box(66, 145, 235, 108, 'url(#walnut)', 5)}
        {box(45, 86, 276, 47, '#213233', 12)}
        {label(63, 115, 'B A R   /   03', 15, cream)}
        {repeat(4, (i) => (
          <circle cx={201 + i * 22} cy="109" r="6" fill={i === 1 ? '#9afee4' : copper} />
        ))}
        <circle cx="290" cy="109" r="19" fill={cream} stroke={copper} strokeWidth="3" />
        <path d="M290 113l7-14" stroke={ink} strokeWidth="3" />
        {repeat(2, (i) => (
          <g transform={`translate(${114 + 130 * i} 137)`}>
            {box(-28, 0, 56, 25, 'url(#steel)', 6)}
            {box(-19, 21, 38, 14, 'url(#steel)', 5)}
            {box(-84, 10, 78, 12, '#161a1c', 6)}
            {repeat(2, (j) => box(-7 + 12 * j, 35, 3, 42, '#dd823c'))}
            <path d="M-28 70h56l-6 42h-44Z" fill="url(#china)" />
            <ellipse cy="70" rx="28" ry="6" fill="#973f19" stroke={cream} strokeWidth="3" />
          </g>
        ))}
        {repeat(22, (i) => box(63 + i * 11, 259, 7, 6, '#7c7268', 2))}
      </g>
      <path d="M395 66h96l-17 85h-62z" fill="#fff3db59" stroke="#fcdebd" strokeWidth="2" />
      {repeat(44, (i) => (
        <ellipse
          cx={414 + noise(i) * 58}
          cy={98 + noise(i + 8) * 45}
          rx="8"
          ry="6"
          fill={i % 2 ? ink : '#713223'}
        />
      ))}
      {box(390, 60, 106, 11, ink, 5)}
      {box(406, 148, 75, 114, 'url(#steel)', 8)}
      <g filter="url(#shadow)">
        <ellipse cx="374" cy="315" rx="126" ry="31" fill="url(#china)" />
        <ellipse cx="467" cy="265" rx="36" ry="29" fill="none" stroke="#ffeed2" strokeWidth="15" />
        <path d="M281 236Q289 326 372 318Q450 320 462 236" fill="url(#china)" />
        <ellipse cx="371" cy="236" rx="87" ry="32" stroke="#fffae8" strokeWidth="9" fill="#a95425" />
        <ellipse cx="371" cy="236" rx="75" ry="26" fill="#d68d49" />
        {repeat(5, (i) => (
          <path
            transform={`translate(371 ${225 + i * 7}) scale(${1 - i * 0.15} .4)`}
            d="M0 26Q-89-12-42-20Q-18-25 0-5Q18-25 42-20Q89-12 0 26"
            fill="#fff4cf"
            stroke="#c67d3e"
            strokeWidth="3"
          />
        ))}
        <path d="M371 213l5 46h-8z" fill="white" />
      </g>
      <path className="s12-steam" d="M366 197q-18-13 0-34t1-34m20 58q16-10 0-25" />
      {box(-150, 368, 840, 164, '#261f20')}
      {fit(
        37,
        397,
        (source?.name ?? 'ticket') + (match ? match[0].slice(match[1].length) : run ? '' : '[4:]'),
        320,
        16,
        cream,
      )}
      {label(502, 397, 'len  ' + len, 14, '#eac095', 'end')}
      {repeat(visible.length, (i) => {
        const n = i + offset,
          hot = (stride < 0 ? n <= start && n > stop : n >= start && n < stop) && (n - start) % stride === 0;
        return (
          <g transform={`translate(${270 + (i - visible.length / 2 + 0.5) * w} 461)`}>
            <g className="s12-seat" style={delay(i)}>
              {label(0, -34, n, 14, cream, 'middle')}
              {box(-w / 2 + 2, -25, w - 4, 49, hot ? '#ffb264' : '#f7e5cf', 7)}
              {fit(0, 9, visible[i] === ' ' ? '␣' : visible[i], w - 8, 26, ink, 'middle')}
              {label(0, 46, n - len, 14, '#eaac78', 'middle')}
            </g>
          </g>
        );
      })}
      {box(51, 548, 438, 15, ink, 7)}
      <g className="s12-slip">
        <path d={'M65 555h410v173' + 'l-5 -5 -5 5'.repeat(41) + 'Z'} fill="#fff9e9" />
        {label(89, 588, 'SPECIALTY COFFEE', 15, ink, 'start', 2)}
        {label(450, 588, '订单  /  03', 13, copper, 'end')}
        <path d="M88 602H451" stroke={ink} strokeDasharray="3 5" />
        {(run ? lines : ['取餐号    A08', '冰美式                  ¥18.00']).slice(-4).map((l, i) => (
          <React.Fragment key={i}>{fit(90, 629 + i * 26, l, 358, 18, ink)}</React.Fragment>
        ))}
      </g>
    </Panel>
  );
}

export function Ch04DessertDelivery2D(p: ChapterSceneProps) {
  const { night, code, run, vars, trace, lines, stdout } = data(p);
  // Use the first executed statement in the suite, not the test line (which also runs on False).
  const branches = code.flatMap((line, i) => (/^\s*(if\s|elif\s|else\s*:)/.test(line) ? [i] : []));
  const active = branches.findIndex((i) => {
    const first = code.findIndex((line, j) => j > i && /^\s*[^#\s]/.test(line));
    return (
      first >= 0 && code[first].search(/\S/) > code[i].search(/\S/) && trace.some((t) => t.line === first + 1)
    );
  });
  const bool = stdout.find((v) => /^(True|False)$/.test(v)) ?? vars.find((v) => v.pyType === 'bool')?.value;
  const chosen = run ? (active >= 0 ? active : bool === 'False' ? 3 : bool === 'True' ? 0 : -1) : 1;
  const priority = (key: string) => (/amount|temp|member|price|vip/.test(key) ? 0 : 1);
  const telemetry = [...vars].sort((a, b) => priority(a.name) - priority(b.name)).slice(0, 3);
  const ink = '#182941',
    rose = '#fe526e',
    green = '#00bd96',
    paper = night ? '#273951' : '#ffe9d8',
    road = night ? '#526683' : '#fffaf1';
  const paths = [
    'M68 275H132Q159 275 159 248V160Q159 130 190 130H397',
    'M68 275H233L288 220H397',
    'M68 275H233L288 330H397',
    'M68 275H132Q159 275 159 302V390Q159 420 190 420H397',
  ];
  const route = Math.min(chosen, 3);
  return (
    <Panel p={p} title="甜品外送屋">
      {box(-400, -400, 1400, 1600, paper)}
      <g transform="rotate(-24 270 280)">
        {repeat(64, (i) =>
          box(
            (i % 8) * 122 - 195,
            Math.floor(i / 8) * 93 - 100,
            112,
            83,
            night ? '#344862' : ['#f9d5bc', '#f7c8b9', '#d5e6bd', '#f7dbcd'][i % 4],
            12,
          ),
        )}
        {repeat(11, (i) => box(-500, i * 93 - 107, 1600, 5, road))}
        {repeat(10, (i) => box(i * 122 - 202, -300, 5, 1300, road))}
      </g>
      <path
        d="M-70 523C172 271 232 684 612 251"
        fill="none"
        stroke={night ? '#247396' : '#91d8e5'}
        strokeWidth="54"
      />
      {repeat(27, (i) => (
        <g transform={`translate(${noise(i) * 560} ${noise(3 + i) * 480})`}>
          <circle cy="4" r="10" fill="#21565144" />
          <circle r="10" fill="#6ec7a2" />
          <circle cx="-2" cy="-3" r="6" fill="#ace3ad" />
        </g>
      ))}
      {box(25, 24, 272, 53, ink, 27)}
      {label(51, 57, '甜品外送  /  DISPATCH', 16, '#fff', 'start', 1)}
      {repeat(4, (i) => (
        <path d={paths[i]} fill="none" stroke={road} strokeWidth="24" strokeLinejoin="round" />
      ))}
      {[0, 1, 2, 3]
        .sort((a, b) => Number(a === route) - Number(b === route))
        .map((i) => {
          const y = [130, 220, 330, 420][i],
            hot = i === route,
            color = hot ? green : rose;
          return (
            <g key={i}>
              <path
                d={paths[i]}
                fill="none"
                stroke={hot ? green : '#a78a99'}
                strokeWidth={hot ? 13 : 6}
                strokeLinejoin="round"
              />
              {hot && (
                <path className="s12-route" d={paths[i]} stroke="#dcffea" strokeWidth="3" fill="none" />
              )}
              {box(434, y - 53, 84, 32, ink, 16)}
              <circle cx="450" cy={y - 37} r="6" fill={color} filter="url(#glow)" className="pulse" />
              {fit(
                464,
                y - 32,
                branches[i] != null
                  ? code[branches[i]].trim().split(' ')[0].replace(':', '')
                  : run && branches.length
                    ? '—'
                    : ['if', 'elif', 'elif', 'else'][i],
                62,
                14,
                'white',
              )}
              <path
                transform={`translate(397 ${y})`}
                d="M0 0Q-25-26-25-40a25 25 0 1 1 50 0Q25-26 0 0"
                fill={hot ? ink : road}
                stroke={color}
                strokeWidth="3"
              />
              <circle cx="397" cy={y - 40} r="9" fill={color} />
            </g>
          );
        })}
      <g transform="translate(67 275)">
        <circle r="37" fill={ink} />
        <path d="M-20 14v-25h40v25z" fill="#ffc292" />
        <path d="M-22-6q8-17 15-7q8 7 14 0q10-9 15 7v5h-44z" fill="white" />
        <circle cy="-18" r="6" fill={rose} />
      </g>
      {route >= 0 && (
        <g>
          <animateMotion
            path={paths[route]}
            dur="2.7s"
            keyPoints={route === 0 || route === 3 ? '0;0.84' : '0;0.79'}
            keyTimes="0;1"
            calcMode="linear"
            fill="freeze"
          />
          <g transform="translate(0 -14) scale(.87)" filter="url(#shadow)">
            {repeat(2, (i) => (
              <circle cx={i * 65 - 32} r="12" fill="#d4ebe3" stroke={ink} strokeWidth="6" />
            ))}
            <path
              d="M-49-6Q-45-38-12-26L-6-9H11L23-44H11V-50H30L41-12L19-1H-47Z"
              fill={rose}
              stroke={ink}
              strokeWidth="3"
            />
            {box(-52, -57, 36, 29, '#ffbd41', 5)}
            {box(-41, -50, 13, 13, ink, 3)}
            {box(-24, -33, 25, 8, ink, 4)}
            <circle cx="34" cy="-43" r="6" fill="#fff7b2" />
          </g>
        </g>
      )}
      {box(23, 485, 494, 232, ink, 25, 'url(#shadow)')}
      {fit(
        49,
        531,
        run ? (active >= 0 ? code[branches[active]].trim() : 'BOOL  /  04') : 'elif amount >= 60:',
        315,
        21,
        'white',
      )}
      {fit(
        489,
        531,
        route < 0
          ? branches.length
            ? 'False'
            : '—'
          : active >= 0 && code[branches[active]].trim().startsWith('else')
            ? '匹配'
            : active < 0 && route === 3
              ? 'False'
              : 'True',
        90,
        20,
        route === 3 && active < 0 ? rose : '#56efc0',
        'end',
      )}
      {(run ? telemetry.map((v) => v.name + ' ' + v.value) : ['amount 75', 'temp 26', 'is_member True']).map(
        (v, i) => (
          <g key={i}>
            {box(46 + i * 152, 555, 143, 37, '#32445d', 10)}
            {fit(117 + i * 152, 578, v, 128, 14, '#ffdbab', 'middle')}
          </g>
        ),
      )}
      <path d="M47 611H494" stroke="#fff4" />
      {(run ? lines : ['订单 ¥75，享受权益：送手工黄油曲奇']).slice(-3).map((l, i) => (
        <React.Fragment key={i}>{fit(48, 643 + i * 26, l, 441, 17, 'white')}</React.Fragment>
      ))}
    </Panel>
  );
}
