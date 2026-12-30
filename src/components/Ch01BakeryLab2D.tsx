import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import React from 'react';
import { Panel, gradient, halo, label, fit, repeat, box, delay, noise } from './scenes2d/ShowcaseScenes2D';
import { data, unquote } from './scenes2d/stage12Data';
import { extractVarHistory } from './scenes2d/SceneStageShell2D';

export interface Ch01BakeryLab2DProps {
  episodeId: number; // 1..5
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  themeMode: WorldThemeMode;
  onClearLiveRun: () => void;
}

type PastryKind = 'pineapple' | 'croissant' | 'tart' | 'toast';

function detectPastryKind(text: string): PastryKind {
  if (/可颂|牛角/.test(text)) return 'croissant';
  if (/蛋挞/.test(text)) return 'tart';
  if (/吐司|切片/.test(text)) return 'toast';
  return 'pineapple';
}
const cream = '#fff1ca',
  brown = '#492923';
function Bread({ kind }: { kind: PastryKind }) {
  return (
    <g stroke="#9b4921" strokeWidth="1.2" fill="url(#crust)">
      <ellipse cy="3" rx="44" ry="7" fill="#68290955" stroke="none" />
      {kind === 'croissant' ? (
        repeat(7, (i) => (
          <path
            transform={`translate(${(i - 3) * 12} ${(i - 3) ** 2 * 2 - 21}) rotate(${(i - 3) * 17}) scale(${1 - Math.abs(i - 3) * 0.15})`}
            d="M-14-17Q-4-30 16-16L6 15Q0 22-6 15Z"
          />
        ))
      ) : kind === 'toast' ? (
        repeat(3, (i) => (
          <path
            transform={`translate(${i * 9 - 10} ${-i * 4})`}
            d="M-24 0V-30C-48-65 46-65 24-30V0Z"
            strokeWidth="5"
            stroke="#b65c25"
            fill="#ffe1a0"
          />
        ))
      ) : kind === 'tart' ? (
        <>
          <path d="M-40-23L-30 0H30L40-23Z" />
          <ellipse rx="40" ry="18" cy="-23" />
          <ellipse rx="32" ry="13" cy="-24" fill="#ffc83f" />
          {repeat(8, (i) => (
            <ellipse cx={noise(i) * 47 - 23} cy={noise(i + 2) * 13 - 31} rx="3" ry="2" fill="#b85e1b" />
          ))}
        </>
      ) : (
        <>
          <path d="M-42-12C-42-68 42-68 42-12Q40 8 0 5Q-40 8-42-12" />
          <path
            d="M-38-21L-14-43M-33-9L7-47M-14-7L23-40M7-8L35-30M26-10L39-21M38-21L14-43M33-9L-7-47M14-7L-23-40M-7-8L-35-30M-26-10L-39-21"
            stroke="#9c441f99"
            strokeWidth="3"
          />
          {repeat(24, (i) => (
            <circle cx={noise(i) * 57 - 29} cy={noise(i + 9) * 22 - 36} r="1.3" fill={cream} stroke="none" />
          ))}
        </>
      )}
    </g>
  );
}
export function Ch01BakeryLab2D(props: Ch01BakeryLab2DProps) {
  const [key, replay] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => replay(), [props.liveRun, props.episodeId, props.guideStepIdx]);
  const p = { ...props, chapterId: 1, animKey: key, onReplay: replay };
  const { night, run, get, lines, vars } = data(p),
    ep = p.episodeId,
    history = extractVarHistory(run);
  const name = unquote(get('name')?.value ?? vars.find((v) => v.pyType === 'str')?.value ?? '');
  const kind = detectPastryKind(name || p.ranCode),
    scanner = ep === 2 || /\btype\s*\(/.test(p.ranCode);
  const scanned = Array.from(
    p.ranCode.matchAll(/\btype\(\s*([^()]+?)\s*\)/g),
    (m) => get(m[1])?.value ?? m[1],
  );
  const int = scanned.find((s) => /^-?\d+$/.test(s)) ?? vars.find((v) => v.pyType === 'int')?.value;
  const decimal =
    scanned.find((s) => /^-?\d*\.\d+$/.test(s)) ?? vars.find((v) => v.pyType === 'float')?.value;
  const word = scanned.find((s) => /^['"]/.test(s));
  const stock = get('stock')?.numericValue ?? (run ? undefined : 6),
    price = get('price')?.numericValue ?? (run ? undefined : 10),
    total = get('total')?.numericValue ?? (run ? undefined : 60);
  const alarm =
    ep === 5 &&
    get('total') != null &&
    total != null &&
    stock != null &&
    price != null &&
    Math.abs(price * stock - total) > 1e-7;
  const keys = get('total') ? ['name', 'price', 'stock', 'total'] : ['name', 'old_price', 'price', 'stock'],
    stockSteps = history.get('stock')?.map(Number) ?? [];
  const count = stock ?? 6,
    prev = stockSteps.at(-2) ?? count;
  const headline = run ? (lines[0] ?? '—') : scanner ? '数据类型扫描' : '欢迎光临面包店';
  return (
    <Panel p={p} title="面包店">
      <defs>
        {gradient('sun', night ? ['#182444', '#845475'] : ['#fca85e', '#ffefbc'])}
        {gradient('walnut', ['#a95631', '#5b3026', '#311e20'])}
        {gradient('crust', ['#fff0a4', '#ffbe48', '#d86b20', '#a5411a'])}
        {gradient('brass', ['#aa6538', '#ffde89', '#bf7435'], true)}
        {gradient('glass', ['#fff8d42e', '#ffb05747', '#53201947'])}
      </defs>
      {box(-400, -400, 1400, 1600, 'url(#walnut)')}
      {box(-300, -150, 1200, 510, 'url(#sun)')}
      <circle cx="433" cy="99" r="54" fill={cream} />
      {repeat(18, (i) => box(i * 40 - 55, 165 - noise(i) * 68, 43, 176, night ? '#312742' : '#db8053'))}
      {repeat(6, (i) => box(i * 128 - 50, -100, 12, 423, brown))}
      {box(-100, 181, 750, 10, brown)}
      {repeat(2, (i) => (
        <g transform={`translate(${i ? 481 : 56} 0)`}>
          {box(-2, -100, 4, 173, brown)}
          {halo(0, 116, 110, '#ffdc74')}
          <circle cy="99" r="16" fill="#fff8bc" filter="url(#glow)" />
          <path d="M-41 98Q-35 82-12 72V61H12V72Q35 82 41 98Z" fill="url(#brass)" />
        </g>
      ))}
      {repeat(2, (i) => box(146 + i * 240, -60, 5, 137, brown))}
      {box(96, 62, 348, 114, 'url(#brass)', 14, 'url(#shadow)')}
      {box(101, 67, 338, 104, '#21272a', 10)}
      {label(270, 95, 'BAKEHOUSE   /   01', 12, '#dbb581', 'middle', 3)}
      <g className="ignite">{fit(270, 141, headline, 304, 30, '#ffe19a', 'middle')}</g>
      {box(-100, 256, 750, 354, 'url(#walnut)')}
      {box(24, 231, 492, 292, brown, 21, 'url(#shadow)')}
      {box(35, 242, 470, 270, 'url(#glass)', 14)}
      {repeat(2, (j) => (
        <g transform={`translate(0 ${j * 129})`}>
          {box(42, 249, 456, 4, '#ffe09f', 2, 'url(#glow)')}
          {box(52, 345, 436, 16, 'url(#brass)', 7)}
          {repeat(3, (i) => {
            const n = j * 3 + i;
            return (
              <g transform={`translate(${121 + 149 * i} 337)`}>
                <ellipse rx="61" ry="11" fill="#f3cea1" />
                {n < count && (
                  <g className="s12-seat" style={delay(n)}>
                    <Bread
                      kind={
                        run || ep > 1
                          ? kind
                          : (['pineapple', 'croissant', 'tart', 'toast', 'pineapple', 'croissant'] as const)[
                              n
                            ]
                      }
                    />
                    <path
                      className="s12-steam"
                      style={{ animationDelay: -n * 0.68 + 's' }}
                      d="M-6-49q-8-10 0-18t0-16m12 31q8-8 0-18"
                    />
                  </g>
                )}
                {n >= Math.min(count, prev) && n < Math.max(count, prev) && (
                  <g className="s12-seat">
                    {box(-26, -18, 52, 22, count > prev ? '#18654c' : brown, 11)}
                    {fit(0, -2, count > prev ? '补货' : '售出', 49, 13, cream, 'middle')}
                  </g>
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path d="M42 248H154L49 507H42ZM175 248H195L90 507H70Z" fill="#fff8dc20" />
      {scanner && (
        <g>
          {box(37, 239, 466, 130, '#232933', 10)}
          {repeat(3, (i) => (
            <g transform={`translate(${115 + i * 155} 316)`}>
              {i === 0 ? (
                <>
                  {box(-55, -42, 110, 46, 'url(#walnut)', 5)}
                  {fit(0, -13, (word ? unquote(word) : name) || '菠萝包', 96, 16, cream, 'middle')}
                </>
              ) : i === 1 ? (
                repeat(3, (j) =>
                  box(-26 + j * 3, -j * 17 - 13, 53, 16, j === 1 ? 'url(#brass)' : '#d27046', 3),
                )
              ) : (
                <>
                  {box(-49, -33, 98, 37, 'url(#steel)', 7)}
                  {box(-35, -25, 70, 23, brown, 4)}
                  {box(-42, -43, 84, 8, '#c6d3dc', 4)}
                </>
              )}
              {i > 0 &&
                fit(
                  0,
                  i === 1 ? -19 : -8,
                  (i === 1 ? int : decimal) ?? (run ? '—' : i === 1 ? '6' : '85.5'),
                  43,
                  14,
                  i === 1 ? brown : cream,
                  'middle',
                )}
              {label(0, 32, ['str', 'int', 'float'][i], 17, '#80faff', 'middle')}
            </g>
          ))}
          <g className="s12-laser" color="cyan">
            {box(59, 248, 3, 112, 'cyan')}
          </g>
        </g>
      )}
      {((!run && ep === 1) || /^\s*#|\s+#/m.test(p.ranCode)) && (
        <g transform="translate(387 176) rotate(7)">
          <g className="s12-float">
            {box(0, 0, 121, 48, '#ffdf59', 2, 'url(#shadow)')}
            {label(60, 30, '# 跳过注释', 15, brown, 'middle')}
          </g>
        </g>
      )}
      {box(-100, 526, 740, 290, '#d39864')}
      {repeat(4, (i) => {
        const v = get(keys[i]),
          old = history.get(keys[i])?.at(-2),
          val = v
            ? unquote(v.value)
            : run
              ? '—'
              : keys[i] === 'total'
                ? '60'
                : ['菠萝包', '10', '8', '4'][i];
        return (
          <g transform={`translate(${21 + i * 126} 539)`}>
            {box(0, 0, 118, 58, cream, 21)}
            {label(59, 20, keys[i], 12, '#9a5635', 'middle')}
            {old && (
              <g style={{ textDecoration: 'line-through' }}>
                {fit(22, 43, unquote(old), 31, 14, '#a35742', 'middle')}
              </g>
            )}
            {fit(old ? 75 : 59, 43, (old ? '→ ' : '') + val, old ? 71 : 100, 16, brown, 'middle')}
          </g>
        );
      })}
      {box(23, 614, 195, 103, brown, 14, 'url(#shadow)')}
      {fit(
        121,
        644,
        name || { pineapple: '菠萝包', toast: '吐司', croissant: '可颂', tart: '蛋挞' }[kind],
        165,
        16,
        cream,
        'middle',
      )}
      {fit(121, 691, '¥ ' + (price ?? '—'), 164, 34, '#ffcc72', 'middle')}
      {box(229, 614, 289, 19, alarm ? '#ff3623' : brown, 7, alarm ? 'url(#glow)' : undefined)}
      <g className="s12-slip">
        {box(238, 622, 271, 112, alarm ? '#ffd5bd' : '#fff5db', 2)}
        {fit(
          374,
          645,
          alarm ? '核对总额  ≠  price × stock' : 'BAKERY  /  ' + String(ep).padStart(3, '0'),
          249,
          14,
          alarm ? '#bd251b' : brown,
          'middle',
        )}
        {(run ? lines : ['菠萝包  原价 ¥10', '下午特价       ¥8']).slice(-3).map((s, i) => (
          <React.Fragment key={i}>{fit(251, 670 + i * 23, s, 243, 14, brown)}</React.Fragment>
        ))}
      </g>
    </Panel>
  );
}
