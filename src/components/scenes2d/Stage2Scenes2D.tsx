import React from 'react';
import type { ChapterSceneProps as Props } from './Stage1Scenes2D';
import { Panel, gradient, halo, label, fit, repeat, box, delay, noise } from './ShowcaseScenes2D';
import { data, parts, unquote } from './stage12Data';

const navy = '#102338',
  amber = '#ffc34c',
  aqua = '#74f8d4',
  steel = 'url(#steel)',
  shadow = 'url(#shadow)';
function skyline(night: boolean, y: number) {
  return (
    <g transform={`translate(0 ${y})`}>
      {repeat(22, (i) => (
        <g transform={`translate(${i * 36 - 90} ${-42 - noise(i) * 125})`}>
          {box(0, 0, 44, 174, night ? '#293b5e' : '#95b8c8')}
          {repeat(20, (j) =>
            box(
              5 + (j % 4) * 8,
              8 + Math.floor(j / 4) * 14,
              5,
              8,
              night && noise(i * 20 + j) > 0.5 ? '#ffd582' : '#51779455',
            ),
          )}
        </g>
      ))}
    </g>
  );
}
export function Ch06BusStation2D(p: Props) {
  const { night, run, trace, code, stdout, lines } = data(p);
  const loop = code.findIndex((l) => /^\s*(while|for)\s/.test(l)),
    body = code.findIndex((l, i) => i > loop && /^\s+[^#\s]/.test(l));
  let rounds = 0,
    stop = false;
  const skips = new Set<number>();
  for (const t of trace) {
    if (t.line === body + 1 && loop >= 0) rounds++;
    const line = code[t.line - 1]?.trim();
    if (/^break\b/.test(line)) stop = true;
    if (/^continue\b/.test(line)) skips.add(rounds - 1);
  }
  if (!run) {
    rounds = p.episodeId === 28 ? 3 : 5;
    stop = p.episodeId === 28;
    if (p.episodeId === 29) skips.add(2);
  } else if (!trace.length || loop < 0 || (trace.length === 40 && stdout.length > rounds))
    rounds = stdout.length;
  const slots = Math.min(12, Math.max(6, rounds)),
    step = 437 / (slots - 1),
    status = stop ? 'BREAK' : skips.size ? 'CONTINUE' : 'BOARDING';
  return (
    <Panel p={p} title="长途汽车站">
      <defs>
        {gradient('bay', night ? ['#0d1b35', '#865874'] : ['#70bee5', '#ffdfae'])}
        {gradient('body', ['#fdffff', '#dfedf3', '#9fb6c4'])}
        {gradient('tarmac', night ? ['#354056', '#141e30'] : ['#bbcbd3', '#59758a'])}
        {gradient('wind', ['#0b2131', '#355672', '#102235'])}
      </defs>
      {box(-400, -300, 1400, 1500, 'url(#bay)')}
      {skyline(night, 380)}
      {box(-300, 377, 1200, 820, 'url(#tarmac)')}
      {repeat(5, (i) => (
        <path d={`M${i * 205 - 150} 0L270 230`} stroke="#33485d" strokeWidth="11" />
      ))}
      {box(-100, -70, 740, 107, navy)}
      {box(-100, 24, 740, 4, '#faffff', 2, 'url(#glow)')}
      {repeat(2, (i) => box(61 + i * 400, 32, 19, 370, steel))}
      {box(26, 55, 488, 149, navy, 16, shadow)}
      {label(49, 87, '出发  /  DEPARTURES', 16, amber, 'start', 2)}
      {label(492, 87, 'GATE  06', 17, 'white', 'end')}
      {repeat(8, (i) => (
        <g transform={`translate(${47 + i * 56} 105)`}>
          {box(0, 0, 49, 72, '#324358', 6)}
          <g className="s12-seat" style={delay(i)}>
            {label(24, 49, status[i], 34, stop ? '#ff8564' : amber, 'middle')}
          </g>
          {box(0, 35, 49, 1, '#15213166')}
        </g>
      ))}
      {box(-100, 421, 740, 9, '#f8ebc8')}
      <g transform="translate(41 254)" filter={shadow}>
        <ellipse cx="223" cy="154" rx="237" ry="13" fill="#14243b88" />
        {box(37, -12, 176, 22, 'url(#body)', 8)}
        {repeat(16, (i) => box(51 + i * 9, -7, 5, 6, '#688599', 2))}
        <path d="M0 135V17Q0 0 27 0H405Q431 0 437 22L452 89V126Q452 141 430 141H10Z" fill="url(#body)" />
        <path d="M8 76V27Q8 11 23 11H405Q423 11 428 28L440 76Z" fill="url(#wind)" />
        {repeat(8, (i) => (
          <g transform={`translate(${i * 46 + 12} 14)`}>
            <path d="M0 58V0H30Z" fill="#fff1" />
            {box(42, 0, 4, 60, navy)}
            {box(5, 44, 20, 14, '#183449', 5)}
          </g>
        ))}
        <path d="M0 82H205Q241 82 275 111H449V127H252L193 98H0Z" fill="#0088ab" />
        {box(362, 15, 53, 123, navy, 6)}
        {repeat(2, (i) => box(366 + i * 24, 23, 21, 103, 'url(#wind)', 3))}
        {box(429, 96, 21, 10, '#fffcab', 4, 'url(#glow)')}
        {box(0, 104, 7, 23, '#fc6547', 3)}
        {label(137, 122, 'EV   /   06', 13, navy)}
        {repeat(2, (i) => (
          <g transform={`translate(${74 + i * 234} 135)`}>
            <circle r="29" fill="#101928" />
            <circle r="17" fill={steel} />
            <circle r="8" fill="#374f63" />
          </g>
        ))}
      </g>
      {box(-100, 449, 760, 320, navy)}
      {label(51, 485, '检票轮次  /  ' + String(rounds).padStart(2, '0'), 16, amber)}
      {box(45, 520, 450, 5, '#45566b', 2)}
      {repeat(slots, (i) => (
        <g transform={`translate(${51 + i * step} 522)`}>
          <circle r="14" fill="#243952" stroke="#516984" strokeWidth="2" />
          {i < rounds && (
            <g className="s12-seat" style={delay(i)}>
              {skips.has(i) ? (
                <path d="M-24 0Q0-55 24 0" fill="none" stroke={amber} strokeWidth="4" />
              ) : (
                <circle r="13" fill={i === rounds - 1 && stop ? '#ff6959' : aqua} filter="url(#glow)" />
              )}
              {label(0, 5, i + 1, 13, skips.has(i) ? amber : navy, 'middle')}
            </g>
          )}
        </g>
      ))}
      {box(25, 565, 490, 155, '#071623', 14)}
      {label(48, 598, 'TERMINAL LOG', 13, aqua, 'start', 2)}
      {(run
        ? lines
        : stop
          ? ['第 3 位乘客已上车', '收到调度通知，提前发车', '发车完毕，本趟实载 3 人']
          : ['第 5 轮检票', skips.size ? '跳过第 3 轮' : '乘客已上车']
      )
        .slice(-4)
        .map((s, i) => (
          <React.Fragment key={i}>{fit(48, 626 + i * 25, s, 439, 15, '#ecf5ff')}</React.Fragment>
        ))}
      <g transform="translate(333 468)">
        <g
          transform={stop ? undefined : 'rotate(-62)'}
          className={stop ? 's12-barrier' : ''}
          style={delay(Math.min(rounds, 12))}
        >
          {box(0, -9, 171, 18, '#fff', 4)}
          {repeat(6, (i) => (
            <path d={`M${10 + i * 27} -9h14l-9 18h-14Z`} fill="#ff4338" />
          ))}
        </g>
        {box(-18, -17, 36, 48, amber, 7)}
        <circle r="11" fill={navy} />
        <circle r="6" fill={stop ? '#ff4539' : aqua} />
      </g>
    </Panel>
  );
}

export function Ch07BusShelter2D(p: Props) {
  const { run, vars, lines, night } = data(p);
  const queues = vars.filter((v) => v.pyType === 'list').slice(0, 2);
  const lists = queues.map((v) => {
    const items = (v.listPreview?.entries ?? parts(v.value)).map(unquote);
    return { name: v.name, items, length: v.listPreview?.length ?? items.length };
  });
  if (!run) lists.push({ name: 'queue', length: 4, items: ['小明', '小红', '阿强', '小林'] });
  const two = lists.length === 2;
  return (
    <Panel p={p} title="公交候车亭">
      <defs>
        {gradient('sky', night ? ['#08162d', '#4e5889', '#171f37'] : ['#60badd', '#fff8ce', '#a4cebf'])}
        {gradient('canopy', ['#d9fcff', '#448596', '#104960'])}
        {gradient('glass', ['#80e3ef88', '#f1ffffcc'])}
      </defs>
      {box(-500, -400, 1600, 1600, 'url(#sky)')}
      <circle cx="109" cy="89" r="49" fill="#fff5cb" />
      {halo(109, 89, 115, '#fffde8')}
      {skyline(night, 380)}
      {box(-100, 380, 740, 700, night ? '#1f394c' : '#85a6a9')}
      {repeat(12, (i) => (
        <path d={`M270 234L${i * 141 - 490} 800`} stroke="#142e4333" strokeWidth="2" />
      ))}
      {repeat(8, (i) => box(-100, 400 + i * i * 9, 740, 2, '#142e4333'))}
      {box(44, 119, 452, 437, 'url(#glass)', 5)}
      <path d="M49 120H210L51 446ZM269 120H305L96 553H60Z" fill="#ffffff38" />
      {repeat(2, (i) => box(35 + i * 452, 112, 18, 468, steel, 4, shadow))}
      <path d="M-12 113L62 56H478L552 113V139H-12Z" fill="url(#canopy)" filter={shadow} />
      {repeat(6, (i) => (
        <path d={`M${83 + i * 74} 61L${30 + i * 96} 111`} stroke="#eaffff77" strokeWidth="4" />
      ))}
      {box(-40, 117, 620, 6, '#dcffff', 2, 'url(#glow)')}
      {box(73, 162, 394, 147, '#12334c', 16, shadow)}
      {label(94, 204, '07', 29, aqua)}
      {label(153, 201, '城市环线', 17, 'white', 'start', 3)}
      {label(447, 202, 'CITY LOOP', 12, 'white', 'end', 2)}
      <path d="M99 257H205L239 228H330L364 257H439" stroke={aqua} strokeWidth="7" fill="none" />
      <path d="M173 232L235 283H302L355 236H441" stroke={amber} strokeWidth="5" fill="none" />
      {[
        [108, 257],
        [160, 257],
        [204, 257],
        [271, 228],
        [330, 228],
        [384, 257],
        [433, 257],
        [265, 283],
        [395, 236],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 3 ? 11 : 6}
          fill={i === 3 ? aqua : 'white'}
          stroke={navy}
          strokeWidth="3"
          className={i === 3 ? 'pulse' : ''}
        />
      ))}
      {repeat(2, (i) => box(93 + 335 * i, 519, 21, 68, steel, 5))}
      {box(26, 512, 488, 25, navy, 8, shadow)}
      {box(22, 502, 496, 16, 'url(#canopy)', 6)}
      {lists.map(({ items, name, length }, j) => {
        const width = two ? 223 : 458,
          x = two ? 43 + 231 * j : 41,
          limit = two ? 4 : 7,
          count = Math.min(limit, items.length),
          step = width / Math.max(1, count);
        return (
          <g key={name} transform={`translate(${x} 0)`}>
            {box(0, 340, width, 44, navy, 22)}
            {fit(17, 368, name, width - 104, 17, 'white')}
            {fit(width - 17, 368, 'len ' + length, 77, 16, aqua, 'end')}
            {repeat(count, (i) => {
              const idx = i === count - 1 ? items.length - 1 : i;
              return (
                <g transform={`translate(${step * (i + 0.5)} 398)`}>
                  <g className="s12-seat" style={delay(i)}>
                    {box(-step / 2 + 3, 0, step - 6, 102, '#fafffd', 10, shadow)}
                    {label(0, 25, '[' + (i === count - 1 ? length - 1 : idx) + ']', 14, '#256286', 'middle')}
                    {fit(0, 58, items[idx], step - 12, 19, navy, 'middle')}
                    {idx === items.length - 1 ? (
                      <>
                        {box(-21, 70, 42, 24, '#146663', 10)}
                        {label(0, 87, '[-1]', 13, 'white', 'middle')}
                      </>
                    ) : (
                      box(-10, 80, 20, 5, '#92bcc9', 3)
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
      {two && (
        <g>
          {box(171, 548, 198, 34, navy, 17)}
          {fit(
            270,
            570,
            queues[1]?.listPreview?.sharedWith
              ? '共享引用'
              : p.ranCode.includes('.copy(')
                ? '.copy()  独立副本'
                : '队列对照',
            180,
            15,
            aqua,
            'middle',
          )}
        </g>
      )}
      {box(19, 599, 502, 121, navy, 14, shadow)}
      {label(43, 628, '到站  /  ARRIVALS', 13, amber, 'start', 2)}
      {(run ? lines : ["['小明', '小红', '阿强', '小林']", 'len(queue)  =  4']).slice(-3).map((s, i) => (
        <React.Fragment key={i}>{fit(43, 657 + i * 24, s, 452, 16, aqua)}</React.Fragment>
      ))}
    </Panel>
  );
}

function Cat({ i }: { i: number }) {
  const fur = ['#e78b3b', '#8795a8', '#232337'][i],
    dark = ['#ac5224', '#56657b', '#111421'][i];
  return (
    <g>
      <path d="M-64 20Q-102-8-77-68" stroke={fur} strokeWidth="21" fill="none" strokeLinecap="round" />
      <path d="M-62 42Q-74-61 0-62Q74-61 62 42Z" fill={fur} />
      <path d="M-42 42Q-40-37 0-30Q40-37 42 42Z" fill="#ffe6c9" />
      <path d="M-65-62L-63-130Q-57-145-25-106Q0-113 25-106Q61-147 63-130L65-62" fill={fur} />
      {repeat(2, (j) => (
        <path transform={j ? 'scale(-1 1)' : undefined} d="M-55-82L-54-120L-30-96Z" fill="#f8ae96" />
      ))}
      <ellipse cy="-55" rx="71" ry="58" fill={fur} />
      {i !== 2 ? (
        repeat(3, (j) => (
          <path transform={`translate(${j * 17 - 17} -108)`} d="M-6 0Q-3 44 7 0" fill={dark} />
        ))
      ) : (
        <path d="M0-80Q6-42 38-27L27-3H-25L-38-27Q-6-42 0-80" fill="#fff3e0" />
      )}
      {repeat(2, (j) => (
        <g transform={j ? 'scale(-1 1)' : undefined}>
          <ellipse cx="-30" cy="-58" rx="13" ry="15" fill={i === 1 ? '#ffd06d' : '#c7df94'} />
          <ellipse cx="-30" cy="-58" rx="9" ry="13" fill="#131422" />
          <circle cx="-33" cy="-64" r="3.7" fill="white" />
          <ellipse cx="-11" cy="-33" rx="17" ry="12" fill="#fff0d9" />
          <path d="M-30-35l-52-8m54 15-51 5" stroke="#fff1d9" strokeWidth="2" />
          <ellipse cx="-39" cy="38" rx="24" ry="13" fill="#fff3da" />
        </g>
      ))}
      <path d="M-9-42Q0-48 9-42L0-33Z" fill="#cc7167" />
      <path d="M-10-28Q-2-26 0-34Q4-26 10-28" fill="none" stroke="#422738" strokeWidth="2" />
      <circle cy="9" r="9" fill="#eeb944" stroke="#ac5929" strokeWidth="2" />
    </g>
  );
}
function lock(x: number, y: number, fill: string) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-6 0v-6a6 6 0 0 1 12 0v6" stroke={fill} strokeWidth="3" fill="none" />
      {box(-10, -2, 20, 15, fill, 4)}
      <circle cy="5" r="2.4" fill="#fff6d6" />
    </g>
  );
}
export function Ch08PetStation2D(p: Props) {
  const { run, vars, lines, night } = data(p);
  const group = vars.find((v) => v.pyType === 'list' && v.value.startsWith('[{'));
  const records = group
    ? (group.listPreview?.entries ?? parts(group.value))
    : vars.filter((v) => v.pyType === 'dict').map((v) => v.value);
  if (!run) records.push("{'名字':'橘座','年龄':3,'爱吃':'小鱼干','体重':5.2}");
  const fields = records.map((r) => parts(r).map((pair) => parts('(' + pair + ')', ':').map(unquote)));
  const cards =
    fields.length > 1
      ? fields.length <= 3
        ? fields.flatMap((f) => f.slice(0, 2))
        : fields.slice(0, 6).map((f, i) => ['[' + i + ']', f[0]?.[1] ?? '—'])
      : (fields[0]?.slice(0, 6) ?? []);
  const safe = /\.get\s*\(|\bin\b/.test(p.ranCode),
    ink = '#4e3027',
    cream = '#fff1ce';
  return (
    <Panel p={p} title="萌宠驿站">
      <defs>
        {gradient('oak', night ? ['#a56740', '#523032'] : ['#ffcb81', '#b56334'])}
        {gradient('den', night ? ['#201d34', '#694336'] : ['#774426', '#dfa155'])}
        {gradient('light', night ? ['#18234e', '#996989'] : ['#ffb566', '#fff5bc'])}
        {gradient('card', ['#fff9df', '#f8d69a'])}
      </defs>
      {box(-300, -400, 1200, 1600, 'url(#oak)')}
      {repeat(18, (i) => box(i * 38 - 60, -200, 2, 1100, '#80331622'))}
      {box(18, -33, 237, 211, 'url(#light)', 118)}
      <circle cx="125" cy="84" r="43" fill="#fff9cf" />
      {halo(125, 84, 125, '#fff7a4')}
      {repeat(2, (i) => box(79 + 109 * i, -20, 7, 190, ink))}
      {box(252, 19, 264, 170, 'url(#den)', 25, shadow)}
      {box(272, 37, 221, 150, '#53332c77', 76)}
      {box(24, 193, 491, 177, 'url(#den)', 21, shadow)}
      {box(248, 188, 22, 187, 'url(#oak)', 5)}
      <g transform="translate(383 137) scale(.92)">
        <Cat i={1} />
      </g>
      {box(-100, 176, 740, 19, 'url(#oak)', 6, shadow)}
      <path d="M17 97L305 376H135L-10 204Z" fill="#fff3a021" />
      {repeat(2, (i) => (
        <g transform={`translate(${142 + i * 248} 327) scale(.93)`}>
          <Cat i={i * 2} />
        </g>
      ))}
      {box(-100, 362, 740, 22, 'url(#oak)', 6, shadow)}
      {box(24, 393, 492, 219, ink, 19, shadow)}
      {fit(47, 426, '萌宠档案  /  ' + (group?.name ?? 'ARCHIVE'), 310, 16, cream)}
      <circle cx="391" cy="420" r="6" fill={safe ? aqua : amber} filter="url(#glow)" />
      {fit(
        493,
        425,
        safe ? (p.ranCode.includes('.get') ? '.get()' : 'in') : 'KEY → VALUE',
        86,
        12,
        safe ? aqua : amber,
        'end',
      )}
      {cards.map(([k, v], i) => {
        const h = cards.length > 4 ? 52 : 77;
        return (
          <g
            key={i}
            transform={`translate(${cards.length === 1 ? 157 : 39 + (i % 2) * 235} ${443 + (cards.length <= 2 ? 36 : 0) + Math.floor(i / 2) * h})`}
          >
            <g className="s12-seat" style={delay(i)}>
              {box(0, 0, 226, h - 8, 'url(#card)', 10)}
              {lock(22, h / 2 - 5, '#bc7c2d')}
              {fit(42, h / 2 + 1, k, 64, 16, ink)}
              {label(107, h / 2 + 1, '→', 17, '#af7223')}
              {fit(211, h / 2 + 1, v ?? '…', 83, 17, ink, 'end')}
            </g>
          </g>
        );
      })}
      {box(25, 630, 490, 92, '#302023', 16, shadow)}
      {(run ? lines : ['橘座    /    3 岁', '小鱼干  ·  5.2 kg']).slice(-3).map((s, i) => (
        <React.Fragment key={i}>{fit(46, 659 + i * 24, s, 447, 15, cream)}</React.Fragment>
      ))}
    </Panel>
  );
}

export function Ch09Cinema2D(p: Props) {
  const { night, vars, run, lines, get } = data(p);
  const tuple =
      vars.find((v) => v.pyType === 'tuple' && /^\(\d+,\s*\d+\)$/.test(v.value)) ??
      vars.find((v) => v.pyType === 'tuple'),
    sets = vars.filter((v) => v.pyType === 'set');
  const venn = sets.length > 0 || (!tuple && !get('row') && p.episodeId >= 43);
  const coords = tuple
    ? parts(tuple.value)
    : [get('row')?.value ?? (run ? '' : '3'), get('col')?.value ?? (run ? '' : '5')];
  const [row, col] = coords.map(Number);
  const [a = [], b = []] = run
    ? sets.map((v) => parts(v.value))
    : [
        ['星际漫游', '夏日猫镇', '云端列车'],
        ['云端列车', '月球来信', '深海奇遇'],
      ];
  const groups = [
    a.filter((v) => !b.includes(v)),
    a.filter((v) => b.includes(v)),
    b.filter((v) => !a.includes(v)),
  ];
  const gold = '#ffd484',
    violet = '#c8a2ff',
    black = '#140e23';
  return (
    <Panel p={p} title="星光小影院">
      <defs>
        {gradient('hall', night ? ['#030817', '#170d29', '#070517'] : ['#341829', '#1b1531', '#260f21'])}
        {gradient('velvet', ['#310d24', '#ad2943', '#6f1534', '#210b21'], true)}
        {gradient('screen', ['#fff2cb', '#fffced', '#ffcc99'])}
        {gradient('seat', ['#dd5460', '#862446', '#55152c'])}
      </defs>
      {box(-400, -400, 1400, 1600, 'url(#hall)')}
      {repeat(90, (i) => (
        <circle
          cx={noise(i) * 580}
          cy={noise(i + 90) * 735}
          r={noise(i + 30) * 1.8}
          fill={gold}
          className="pulse"
          style={delay(i % 9)}
        />
      ))}
      {repeat(2, (i) => (
        <g transform={i ? 'translate(540) scale(-1 1)' : undefined}>
          {repeat(6, (j) => (
            <path
              d={`M${j * 21 - 48} -100Q${j * 22 - 30} 191 ${j * 6 - 15} 290L${j * 21 - 60} 850h-23L${j * 6 - 23} 290Q${j * 22 - 52} 191 ${j * 21 - 71} -100Z`}
              fill="url(#velvet)"
            />
          ))}
          <path d="M-40 260l69 23-6 19-63-18" fill={gold} />
          <path d="M-10 32Q58 151 203 0H-10Z" fill="url(#velvet)" stroke={gold} strokeWidth="3" />
        </g>
      ))}
      {halo(270, 163, 324, '#ffd699', 0.62)}
      <path
        d="M64 72Q270 117 476 72V245Q270 208 64 245Z"
        fill="url(#screen)"
        stroke={gold}
        strokeWidth="4"
        filter="url(#glow)"
      />
      {fit(270, 128, 'STARLIGHT   /   09', 353, 14, '#925436', 'middle')}
      {(run ? lines : venn ? ['星光小影院', '今夜片单  ·  5 部'] : ['星际漫游', '第 3 排   5 座'])
        .slice(-3)
        .map((l, i) => (
          <React.Fragment key={i}>{fit(270, 159 + i * 26, l, 369, 18, black, 'middle')}</React.Fragment>
        ))}
      <path d="M107 238L17 688H523L433 238" fill="#ffe4a90b" />
      {venn ? (
        <g>
          {repeat(2, (i) => (
            <g>
              {fit(
                153 + i * 234,
                314,
                sets[i]?.name ?? (run ? '—' : i ? 'friend' : 'mine'),
                183,
                19,
                i ? violet : aqua,
                'middle',
              )}
              {halo(179 + i * 182, 466, 151, i ? '#9752ff' : '#21dfef')}
              <circle
                cx={179 + i * 182}
                cy="466"
                r="139"
                fill={i ? '#8b45ff47' : '#22dfef37'}
                stroke={i ? violet : aqua}
                strokeWidth="3"
                filter="url(#glow)"
              />
            </g>
          ))}
          {groups.map((g, j) => {
            const values = g.length > 4 ? [...g.slice(0, 3), '+' + (g.length - 3)] : g;
            return values.map((s, i) => (
              <g
                key={j + '-' + i}
                transform={`translate(${[136, 270, 404][j]} ${466 + (i - (values.length - 1) / 2) * 46})`}
              >
                <g className="s12-float" style={delay(i + j)}>
                  {box(
                    j === 1 && values.length > 2 ? -29 : j === 1 ? -39 : -62,
                    -18,
                    j === 1 && values.length > 2 ? 58 : j === 1 ? 78 : 124,
                    36,
                    [aqua, '#fff5d0', violet][j],
                    18,
                    shadow,
                  )}
                  {fit(
                    0,
                    6,
                    unquote(s),
                    j === 1 && values.length > 2 ? 51 : j === 1 ? 70 : 109,
                    16,
                    black,
                    'middle',
                  )}
                </g>
              </g>
            ));
          })}
          {label(
            270,
            665,
            'A ∪ B   /   ' + new Set([...a, ...b]).size + '     A ∩ B   /   ' + groups[1].length,
            18,
            gold,
            'middle',
          )}
        </g>
      ) : (
        <g>
          {repeat(30, (i) => {
            const r = Math.floor(i / 6),
              c = i % 6,
              hot = r + 1 === row && c + 1 === col;
            return (
              <g
                transform={`translate(${270 + (c - 2.5) * (61 + r * 3) + (c < 3 ? -11 : 11)} ${302 + 67 * r}) scale(${0.8 + r * 0.07})`}
              >
                {hot && halo(0, 0, 70, gold)}
                {box(-25, -25, 50, 49, hot ? gold : 'url(#seat)', 12, shadow)}
                {box(-28, 10, 56, 17, hot ? '#e7a846' : '#aa344e', 7)}
                {repeat(2, (k) => box(-31 + 54 * k, 0, 8, 25, hot ? gold : '#611732', 4))}
                {hot ? lock(0, -6, black) : label(0, 0, c + 1, 13, '#ffe4bb', 'middle')}
              </g>
            );
          })}
          {fit(270, 667, tuple?.value ?? '(' + coords.join(', ') + ')', 360, 23, gold, 'middle')}
        </g>
      )}
      {repeat(16, (i) => (
        <g transform={`translate(${i * 41 - 32} 741)`}>{box(-20, -23, 40, 76, 'url(#seat)', 13)}</g>
      ))}
    </Panel>
  );
}
