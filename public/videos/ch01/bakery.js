// Bakery stage, SVG/GSAP adaptation of Bang Tutorial's panggung starter (MIT).
const $ = (id) => document.getElementById(id),
  repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const ink = '#15333e',
  wood = '#844630',
  white = '#fff9e9',
  red = '#ef5949',
  mint = '#7dffdb',
  gold = '#ffc45e'
const color = (c) => (c.startsWith('$') ? `url(#${c.slice(1)})` : c)
const r = (x, y, w, h, b, c, s = 'none', l = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" fill="${color(c)}" stroke="${s}" stroke-width="${l}"/>`
const e = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${color(c)}"/>`
const p = (d, c, s = 'none', l = 0) =>
  `<path d="${d}" fill="${color(c)}" stroke="${s}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${l}"/>`
const txt = (x, y, t, size, c = white, id = '', m = false) =>
  `<text id="${id}" class="${m ? 'm' : ''}" x="${x}" y="${y}" fill="${c}" font-size="${size}">${t}</text>`
const g = (id, a, tr = '') => `<g id="${id}" transform="${tr}">${a}</g>`
const at = (x, y, a, z = 1, rot = 0) => g('', a, `translate(${x} ${y}) rotate(${rot}) scale(${z})`)
const grad = (id, ...a) =>
  `<linearGradient id="${id}" x2="0" y2="1">${a.map((c, i) => `<stop offset="${i / (a.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const defs = `<defs>${grad('wall', '#d48c60', '#ffe6b4', '#ffce93') + grad('sky', '#63c8df', '#fff8cb') + grad('bun', '#ffdf89', '#ef9638', '#b35026') + grad('brass', '#99502c', '#ffe8a6', '#e39a41', '#874123') + grad('cream', '#ffffff', '#fff7de', '#c4c8bc') + grad('sea', '#58b5a1', '#217877', '#19505b') + grad('glass', '#304955', '#0e2533', '#162e3e') + grad('paper', '#fff2c7', '#ffda92') + grad('timber', '#ffc178', '#dc884d', '#984525') + grad('coral', '#ff9470', '#e94740', '#9b3230')}</defs>`
const star = p('M0 -32 Q3 -3 25 0 Q3 3 0 32 Q-3 3 -25 0 Q-3 -3 0 -32', white)
const loaf =
  e(0, 8, 82, 47, '#9a4925') +
  e(0, 0, 82, 47, '$bun') +
  repeat(3, (i) =>
    at(
      40 * i - 40,
      0,
      p('M-10 -33 Q-18 -12 11 5 Q2 -15 3 -36Z', '#ffecae'),
      1 - (i % 2) * 0.05,
      -14,
    ),
  ) +
  repeat(9, (i) => e(((i * 33) % 113) - 55, 12 + (i % 3) * 6, 3, 1.6, '#ffdf96'))
const windowPane =
  r(-262, 0, 524, 890, 262, '#ad6544') +
  r(-244, 16, 488, 860, 244, '#fff0ca') +
  r(-228, 33, 456, 840, 228, '$sky') +
  repeat(5, (i) => e(70 * i - 133, 350 + 60 * Math.sin(i), 85, 46, '#fff9e5')) +
  repeat(6, (i) =>
    r(i * 73 - 220, 550 - (i % 3) * 50, 72, 260, 14, ['#96c5b6', '#f7cc9d', '#74ad9d'][i % 3]),
  ) +
  r(-10, 24, 20, 730, 5, '#fff1d2') +
  r(-233, 226, 466, 20, 6, '#fff1d2') +
  r(-233, 468, 466, 19, 4, '#fff1d2')
const shelves = repeat(3, (j) =>
  at(
    0,
    275 * j,
    repeat(6, (i) => at(i * 168, 0, loaf, 0.95)) +
      r(-98, 41, 1050, 48, 12, '#b16a42') +
      r(-98, 41, 1050, 17, 9, '#ffd180') +
      r(-88, 89, 1030, 19, 8, '#6d2b2926'),
  ),
)
const wheat =
  p('M0 120 V-72', 'none', '#e39f56', 5) +
  repeat(6, (j) =>
    at(
      0,
      j * 26 - 43,
      repeat(2, (i) => at(i ? 12 : -12, -15, e(0, 0, 8, 22, '#efb86d'), 1, i ? 36 : -36)),
    ),
  )
const room =
  r(-1200, -800, 4800, 2800, 0, '$wall') +
  repeat(15, (i) => r(i * 260 - 920, -550, 6, 1450, 2, '#ae54351c')) +
  at(265, 19, windowPane) +
  at(1900, 10, windowPane) +
  at(-126, 180, shelves, 0.94) +
  r(542, 73, 1062, 693, 55, '#ffdfab', '#dc9557', 7) +
  r(564, 94, 1018, 653, 42, 'none', '#fff3c8', 6) +
  at(
    1060,
    408,
    repeat(5, (i) => at((i - 2) * 62, 0, wheat, 1.47, (i - 2) * 22)),
    1.18,
  ) +
  repeat(12, (i) => at(620 + (i % 6) * 177, 145 + Math.floor(i / 6) * 545, star, 0.54)) +
  at(2380, 202, shelves) +
  p('M0 200 L375 20 1340 900 660 890Z M1740 0 H1990 L1370 890 H980Z', '#fffcd837') +
  r(-800, -65, 3900, 100, 12, '$timber') +
  r(-800, 35, 3900, 24, 9, wood)
const lamp =
  p('M0 -410 V-48', 'none', ink, 7) +
  r(-21, -79, 42, 56, 13, '$brass') +
  e(0, 15, 120, 23, '#ffe9a9') +
  e(0, 13, 40, 40, '#fffcd5') +
  p('M-119 12 Q-92 -66 0 -64 Q92 -66 119 12 Z', '$sea') +
  r(-126, 6, 252, 16, 8, '$brass') +
  p('M-79 23 H79 L228 427 H-228Z', '#ffffcf1e')
const counter =
  r(-970, 828, 4400, 650, 0, '$sea') +
  repeat(24, (i) => r(-930 + i * 168, 920, 142, 265, 26, 'none', '#194c52', 5)) +
  r(-980, 815, 4500, 83, 15, wood) +
  r(-980, 792, 4500, 85, 12, '$timber') +
  r(-980, 797, 4500, 13, 5, '#ffde98') +
  r(-980, 884, 4500, 13, 4, '$brass')
const basket =
  e(0, 20, 246, 41, '#5736214a') +
  repeat(5, (i) => at((i - 2) * 68, -94 + 29 * Math.abs(i - 2), loaf, 1.14, 23 * i - 46)) +
  p('M-216 -52 L-184 32 Q0 70 184 32 L216 -52Z', '$timber', wood, 6) +
  repeat(14, (i) => p(`M${-177 + i * 27} -42 l9 68`, 'none', '#a05833', 7)) +
  r(-229, -65, 458, 32, 16, '$brass') +
  repeat(5, (i) => g('steam' + i, p('M0 0 C-44 -44 32 -64 6 -108', 'none', '#fffcdf', 10)))
const board =
  repeat(2, (i) => p(`M${i * 540 - 270} -570 V60`, 'none', wood, 10)) +
  r(-394, 12, 788, 264, 33, '#612e29') +
  r(-394, 0, 788, 259, 33, '$timber') +
  r(-375, 17, 750, 223, 19, '$sea', '#613432', 7) +
  r(-355, 36, 710, 185, 12, 'none', '#ffd58e', 3) +
  repeat(2, (i) => e(i * 540 - 270, 14, 9, 9, '$brass')) +
  at(0, 124, loaf, 1.3) +
  g(
    'welcome',
    r(-346, 42, 692, 171, 16, '#154e50') +
      txt(0, 123, '欢迎光临面包店', 78, '#ffefb4') +
      repeat(2, (i) => at(i * 620 - 310, 125, star, 0.72)),
  ) +
  r(160, 229, 96, 13, 6, white)
const tag = (label, i) =>
  p('M0 0 V72', 'none', wood, 7) +
  p(
    'M-105 83 L-68 45 H68 L105 83 V245 Q105 260 90 260 H-90 Q-105 260 -105 245Z',
    '$paper',
    wood,
    5,
  ) +
  e(0, 70, 13, 13, wood) +
  e(0, 70, 7, 7, gold) +
  g('name' + i, txt(0, 0, label, 46, ink, '', true)) +
  r(-94, 155, 188, 94, 13, '#fff9e6') +
  g('flip' + i, txt(0, 0, '', i ? 61 : 39, '#b0412d', 'val' + i))
const rail =
  r(260, 99, 1015, 28, 14, '$brass') +
  repeat(2, (i) => e(260 + 1015 * i, 113, 28, 28, '$brass')) +
  ['name', 'price', 'stock', 'total'].map((s, i) => g('tag' + i, tag(s, i))).join('')
const register =
  e(0, 0, 250, 32, '#4c232645') +
  r(-215, -320, 430, 315, 48, '$coral', wood, 6) +
  r(-224, -332, 448, 177, 34, '$cream', wood, 6) +
  r(-205, -310, 410, 130, 21, '$glass') +
  txt(0, -245, '', 64, mint, 'sum', true) +
  repeat(12, (i) =>
    r(-170 + (i % 6) * 58, -134 + 46 * Math.floor(i / 6), 46, 33, 10, i === 11 ? mint : '$cream'),
  ) +
  r(-224, -43, 448, 44, 15, '$brass') +
  r(-82, -34, 164, 21, 10, wood) +
  r(-45, -31, 90, 10, 4, gold)
const receipt =
  p('M-144 0 H144 V-298 ' + repeat(16, (i) => 'l-9 10 -9 -10') + ' Z', white, '#bb865a', 3) +
  txt(0, -234, '菠萝包', 48, wood) +
  txt(0, -161, '', 42, ink, 'bill', true) +
  p('M-112 -124 H112', 'none', '#c0a27e', 3) +
  txt(0, -77, '', 48, ink, 'due', true)
const pineapple =
  e(0, 6, 63, 39, '#83391f') +
  e(0, 0, 63, 40, '$bun') +
  e(0, -9, 59, 32, '#ffca53') +
  '<g clip-path="url(#crust)">' +
  repeat(2, (j) =>
    g(
      '',
      repeat(5, (i) =>
        at(
          i * 32 - 64,
          0,
          p('M-34 -48 Q-10 -25 34 25', 'none', '#cf7125', 6) +
            p('M-31 -49 Q-7 -26 37 24', 'none', '#fff1a4', 3),
        ),
      ),
      'scale(' + (j ? -1 : 1) + ' 1)',
    ),
  ) +
  '</g>' +
  e(-32, -26, 8, 3, '#fff7cc')
const showcase =
  r(-222, -158, 444, 316, 31, '$timber', wood, 6) +
  r(-207, -144, 414, 284, 20, '$sea', ink, 4) +
  repeat(2, (j) =>
    at(
      0,
      135 * j - 49,
      r(-207, 35, 414, 16, 5, '$brass') +
        repeat(3, (i) =>
          at(
            (i - 1) * 134,
            0,
            g('bun' + (3 * j + i), pineapple) +
              g(
                'wisp' + (3 * j + i),
                p('M-9 0 q-12 -10 0 -20 t0 -20 M12 -5 q-10 -8 0 -17', 'none', white, 5),
              ),
          ),
        ),
    ),
  ) +
  p('M-184 -138 h48 l-63 149 v-93Z M130 -138 h32 L46 134 H14Z', '#ffffff20')
const goals = ['让程序说话', '给数据贴标签', '让电脑帮你算账']
  .map((v, i) =>
    g(
      'goal' + i,
      r(-305, -54, 610, 108, 54, ink, gold, 5) +
        e(-240, 0, 38, 38, gold) +
        txt(-240, 0, '0' + (i + 1), 33, ink, '', true) +
        txt(32, 0, v, 52),
    ),
  )
  .join('')
const slate =
  '<rect id="shell" width="800" rx="33" fill="url(#glass)" stroke="#79c9be" stroke-width="6"/>' +
  repeat(3, (i) => e(42 + i * 25, 37, 8, 8, [red, gold, mint][i])) +
  txt(216, 37, 'Python 3', 34, white, 'title', true) +
  g(
    'go',
    r(-83, -27, 166, 54, 27, mint) +
      p('M-49 -13 L-26 0 -49 13Z', ink) +
      txt(17, 0, '运行', 31, ink),
  ) +
  g('focus', r(12, -29, 776, 58, 9, '#67e8f921') + r(12, -28, 7, 56, 3, '#67e8f9')) +
  repeat(5, (i) =>
    g(
      'row' + i,
      txt(47, 0, i + 1, 32, '#98adbf', '', true) + '<g class="line" id="line' + i + '"></g>',
    ),
  ) +
  g('quotes', p('M18 -29 H0 V29 H18 M342 -29 H360 V29 H342', 'none', gold, 6)) +
  g(
    'console',
    r(15, -36, 770, 72, 19, '#091c28') +
      txt(65, 0, '&gt;_', 34, mint, '', true) +
      '<g class="line">' +
      txt(132, 0, '', 39, white, 'result') +
      '</g>',
  ) +
  g('hop', e(0, 0, 29, 29, '#22d3ee55') + e(0, 0, 17, 17, '#22d3ee') + e(0, 0, 10, 10, 'white'))
const ghost =
  `<g stroke-dasharray="14 9">${r(-137, -68, 274, 136, 24, '#fff3de', '#d43739', 8)}</g>` +
  txt(0, 0, 'prise?', 59, '#c83335', '', true)
const note =
  p('M-190 -66 H190 V35 L155 70 H-190Z', '#ffe567') +
  p('M155 70 V35 H190Z', '#d69236') +
  r(-52, -82, 104, 31, 3, '#faf3d9c9') +
  txt(0, 0, '# 跳过注释', 48, ink)

const arm = (i) =>
  g(
    'arm' + i,
    r(-26, -16, 52, 133, 26, '$sea', ink, 5) +
      e(0, 96, 29, 29, ink) +
      g(
        'wrist' + i,
        r(-33, -7, 66, 102, 32, '$cream', ink, 5) +
          r(-32, 63, 64, 23, 11, '$brass') +
          e(0, 108, 39, 35, '$sea') +
          e(-29, 94, 15, 23, '#48aa99') +
          r(-16, 111, 31, 48, 15, '$sea'),
      ),
  )
const robot =
  g(
    'torso',
    arm(0) +
      arm(1) +
      r(-95, -70, 190, 211, 75, '$cream', ink, 6) +
      r(-71, -34, 142, 147, 51, '$sea') +
      at(0, 42, loaf, 0.55) +
      g(
        'head',
        g(
          'antenna',
          r(-7, -80, 14, 86, 7, ink) + e(0, -78, 25, 25, '$coral') + e(-6, -87, 8, 8, white),
        ) +
          r(-184, -53, 368, 103, 45, '$sea', ink, 6) +
          r(-158, -121, 316, 242, 96, '$cream', ink, 7) +
          p('M-112 -78 Q-82 -110 -26 -104', 'none', 'white', 10) +
          g(
            'visor',
            r(-135, -77, 270, 160, 70, '$glass', '#689592', 5) +
              p('M-104 -39 Q-92 -57 -57 -58', 'none', '#57717b', 8) +
              g(
                'eyes',
                repeat(2, (i) =>
                  at(108 * i - 54, 0, e(0, 0, 16, 33, mint) + e(-3, -15, 7, 10, 'white')),
                ),
              ) +
              g('oops', p('M-74 -22 L-36 0 -74 22 M74 -22 L36 0 74 22', 'none', '#ff7864', 14)) +
              g(
                'joy',
                repeat(2, (i) => at(108 * i - 54, 0, p('M-25 5 Q0 -42 25 5', 'none', mint, 12))),
              ) +
              e(-86, 36, 17, 7, '#ee8a73') +
              e(86, 36, 17, 7, '#ee8a73') +
              g('smile', p('M-18 25 Q0 48 18 25', 'none', white, 7)),
          ),
      ),
  ) +
  g(
    'question',
    e(0, 0, 62, 62, red) +
      e(0, 0, 56, 56, white) +
      p('M-33 24 l-14 55 56 -45Z', white) +
      txt(0, 0, '?', 83, red),
  )
const pin =
  p('M0 0 C-20 -29 -64 -64 -64 -109 A64 64 0 1 1 64 -109 C64 -64 20 -29 0 0Z', red, white, 7) +
  e(0, -108, 46, 46, white) +
  at(0, -109, loaf, 0.48)
const arch = 'M-390 545 V-118 A390 390 0 0 1 390 -118 V545 Z'
const awning = repeat(13, (i) =>
  at((i - 6) * 94, -535, r(-48, -155, 96, 218, 42, i % 2 ? '$cream' : '$coral')),
)
const studio =
  repeat(2, (i) =>
    at(
      i ? 2130 : -160,
      0,
      repeat(6, (j) => r(j * 62 - 220, -300, 75, 1550, 37, '$coral')) +
        r(-218, 646, 405, 55, 28, '$brass'),
    ),
  ) + at(960, 915, awning, 1.65)
document.querySelector('svg').innerHTML =
  defs +
  '<clipPath id="crust"><ellipse cy="-9" rx="58" ry="31"/></clipPath>' +
  `<clipPath id="door"><path d="${arch}"/></clipPath>` +
  g('city', `<image width="3200" height="2000" href="../shared/city-day.jpg"/>`) +
  g(
    'beacon',
    e(0, 0, 30, 15, 'none').replace('<ellipse', '<ellipse stroke="white" stroke-width="4"'),
  ) +
  g('pin', pin) +
  g(
    'portal',
    p(arch, '$timber', wood, 95) +
      p(arch, '$sky', '#ffeba6', 54) +
      at(0, -55, awning) +
      `<g clip-path="url(#door)">` +
      g(
        'world',
        g('far', room) +
          [160, 575, 1580, 2230].map((x, i) => g('lamp' + i, lamp)).join('') +
          repeat(42, (i) => g('dust' + i, e(0, 0, 2 + (i % 4), 2 + (i % 4), '#fff9cc'))) +
          at(
            1888,
            172,
            g(
              'shelfLight',
              repeat(3, (i) => at(i * 69 - 70, 0, star, 0.55)),
            ),
          ) +
          repeat(24, (i) => g('spark' + i, star)) +
          goals +
          g('board', board) +
          g('rail', rail) +
          g(
            'front',
            counter + at(-300, 807, basket) + at(2400, 830, basket.replaceAll('steam', 'mist')),
          ) +
          g('shadow', e(0, 0, 138, 21, '#512a3440')) +
          g('robot', robot) +
          g('case', showcase) +
          g('receipt', receipt) +
          g('register', register) +
          g('slate', slate) +
          g('ghost', ghost) +
          g('note', note) +
          g(
            'old',
            txt(0, 0, '10', 57, '#bf242f', '', true) + p('M-42 18 L42 -18', 'none', '#bf242f', 7),
          ) +
          g(
            'url',
            r(-482, -39, 964, 78, 39, ink) +
              txt(0, 0, 'koen-chen.github.io/see-python', 46, white, '', true),
          ) +
          g('trail', '') +
          repeat(5, (i) =>
            g(
              'arc' + i,
              r(i ? -56 : -109, -35, i ? 112 : 218, 70, 35, ink, gold, 4) +
                txt(0, 0, '', 40, mint, 'fly' + i),
            ),
          ) +
          g('studio', studio),
      ) +
      '</g>',
  )
