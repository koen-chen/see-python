// Bakery stage, SVG/GSAP adaptation of Bang Tutorial's panggung starter (MIT).
// Standalone previews have no site shell to supply a tab icon.
const icon = document.createElement('link')
icon.rel = 'icon'
icon.href =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#15333e"/><path d="M6 10l6 6-6 6m9 0h11" fill="none" stroke="#7dffdb" stroke-width="3"/></svg>',
  )
document.head.append(icon)
const $ = (id) => document.getElementById(id),
  repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const ink = '#15333e',
  wood = '#844630',
  white = '#fff9e9',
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
function stops(colors) {
  return colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')
}
const grad = (id, ...colors) =>
  `<linearGradient id="${id}" x2="0" y2="1">${stops(colors)}</linearGradient>`
const radial = (id, colors, cx = '.63', cy = '.25', radius = '.8') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${radius}">${stops(colors)}</radialGradient>`
const across = (id, ...colors) => grad(id, ...colors).replace('x2="0" y2="1"', 'x2="1" y2="0"')
const soft = (a, filter = 'lift') => '<g filter="url(#' + filter + ')">' + a + '</g>'
const fade = (alpha, a) => '<g opacity="' + alpha + '">' + a + '</g>'
const trim = (x, y, w, h) => r(x, y, w, h, 4, '$edge')
const brass = (x, y, w, h) => r(x, y, w, h, 4, '$brass')
const clip = (id, shape, art) =>
  '<clipPath id="' + id + '">' + shape + '</clipPath><g clip-path="url(#' + id + ')">' + art + '</g>'
// Fine grain follows the long axis of each board.
function grain(x, y, w, h, n) {
  return fade(
    0.25,
    repeat(n, (i) => {
      const a = ((i * 79.813) % 97) / 97,
        b = ((i * 13.17) % 29) / 29
      return p(
        'M' +
          (x + w * 0.75 * a) +
          ' ' +
          (y + b * h) +
          ' q' +
          w * 0.06 +
          ' ' +
          ((i % 5) - 2) +
          ' ' +
          w * (0.08 + 0.17 * b) +
          ' 0',
        'none',
        i % 3 ? '#6a3014' : '#fff8c7',
        0.6 + (i % 3) * 0.55,
      )
    }),
  )
}
const crust =
  'M-76 -29 C-73 -55 -47 -84 -4 -85 C38 -87 72 -58 76 -31 Q79 -12 52 -5 C28 2 -34 2 -56 -6 Q-78 -12 -76 -29Z'
const lattice = repeat(
  7,
  (i) =>
    p('M' + (i * 32 - 125) + ' -95 q49 45 72 107', 'none', '#8c3917', 6) +
    p('M' + (i * 32 - 123) + ' -95 q49 45 72 107', 'none', '#ffdf89', 3.5),
)
const pastry =
  p(crust, '$crust', '#9e4d20', 1.5) +
  clip(
    'dome',
    p(crust, white),
    lattice +
      g('', lattice, 'scale(-1 1)') +
      repeat(230, (i) =>
        e(
          ((i * 33.27) % 153) - 76,
          -((i * i * 2.39) % 85),
          0.6 + (i % 3) * 0.45,
          1,
          i % 4 ? '#ffefb593' : '#8b391ba3',
        ),
      ) +
      p('M-57 -56 Q-23 -95 32 -73 Q-19 -80 -57 -56', '#fff5c7ae'),
  )
const defs =
  '<defs>' +
  grad('wall', '#ddc5a7', '#f9e7ca', '#f7daba') +
  radial('sun', ['#fffae6', '#fff1c725'], '1', '.35', '1') +
  grad('floor', '#bc9373', '#edcda8', '#ffebcf') +
  across('oak', '#9b5a32', '#d9a26a', '#e6ad73', '#bb7546', '#85411e') +
  across('rib', '#572a11', '#a75c32', '#ce8850', '#f1b677', '#bd743d', '#733415') +
  grad('wood', '#ffce86', '#ae6637', '#854726', '#663820') +
  grad('edge', '#ffe4ab', '#d89355', '#99552f', '#64331d') +
  grad('brass', '#fff4c1', '#ffd889', '#bf8335', '#8c501d') +
  grad('top', '#d59a60', '#ffce8a', '#d89759') +
  grad('board', '#305853', '#103436') +
  grad('paper', '#fffef0', '#f8e1bb') +
  grad('glass', '#d9ffff70', '#c8e4db44', '#ffffff13') +
  radial('crust', ['#fff2b1', '#ffcd64', '#f7a334', '#b75213', '#793318'], '.42', '.02', '1.08') +
  grad('ivory', '#fff7e2', '#c5ae90') +
  grad('screen', '#071c24', '#19454b') +
  grad('key', '#60757b', '#263d47') +
  grad('slate', '#1c3140', '#0d1f2b') +
  radial('china', ['#ffffff', '#f2f3f4', '#dfe3e5', '#afb7b9']) +
  radial('amber', ['#fff8cc', '#ffca75', '#e79538']) +
  radial('visor', ['#0c1c2b', '#213546', '#46535b']) +
  '<filter id="lift" x="-50%" y="-60%" width="200%" height="240%"><feDropShadow dx="-5" dy="14" stdDeviation="14" flood-color="#411f0b" flood-opacity=".38"/></filter>' +
  '<filter id="contact" x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>' +
  '<pattern id="panels" width="40" height="330" patternUnits="userSpaceOnUse">' +
  r(0, 0, 40, 330, 0, '$oak') +
  g('', grain(0, -37, 330, 34, 50), 'rotate(90)') +
  '</pattern>' +
  '<pattern id="ribs" width="34" height="120" patternUnits="userSpaceOnUse">' +
  r(0, 0, 34, 120, 0, '$rib') +
  '</pattern>' +
  g('pastry', pastry) +
  '</defs>'
const room =
  r(0, 0, 1920, 1080, 0, '$wall') +
  r(0, 0, 1920, 820, 0, '$sun') +
  r(0, 490, 1920, 333, 0, '$panels') +
  trim(-5, 480, 1930, 26) +
  trim(-5, 798, 1930, 33) +
  r(0, 828, 1920, 260, 0, '$floor') +
  repeat(10, (i) => p('M' + i * 251 + ' 828 l' + (i * 68 - 268) + ' 252', 'none', '#8f542532', 2)) +
  p('M0 896H1920 M0 1016H1920', 'none', '#955a2c26', 2) +
  p('M1120 0H1610L610 818H120Z M1670 0H1920V145L1130 818H670Z', '#fffadc50') +
  r(1831, -5, 100, 455, 0, '$rib') +
  r(1844, -5, 90, 455, 0, '#fff8d9') +
  r(1854, 0, 70, 441, 0, '#fffdf2') +
  r(1854, 172, 70, 13, 0, '#f4d6a0') +
  trim(1816, 440, 120, 26)
const wheat =
  p('M0 0H72', 'none', gold, 2) +
  repeat(4, (i) => at(5 + i * 11, 0, p('M14 0Q4 1 0 -9Q9 -9 14 0Q4 -1 0 9Q9 9 14 0', '#f9cf83')))
const board =
  soft(r(930, 86, 550, 204, 11, '#492513') + r(931, 87, 548, 196, 10, '$wood', wood, 1)) +
  grain(945, 90, 520, 190, 84) +
  r(945, 100, 520, 170, 5, '$board', '#4c2c15', 4) +
  r(955, 110, 500, 150, 2, 'none', '#d8ca9566', 1.5) +
  repeat(4, (i) =>
    g(
      '',
      p('M0 32V0H32V7H7V32Z', '$brass', '#8a5321', 1) + e(4, 4, 2, 2, wood),
      'translate(' +
        (i % 2 ? 1475 : 935) +
        ' ' +
        (i < 2 ? 91 : 278) +
        ') scale(' +
        (i % 2 ? -1 : 1) +
        ' ' +
        (i < 2 ? 1 : -1) +
        ')',
    ),
  ) +
  g(
    'heading',
    at(-214, 0, wheat) +
      at(214, 0, g('', wheat, 'scale(-1 1)')) +
      txt(0, 0, 'BAKEHOUSE · 01', 25, '#ffda8b', '', true).replace('<text', '<text letter-spacing="3"'),
  ) +
  g('lit', soft(e(1205, 209, 211, 33, '#ffd97752'), 'contact')) +
  txt(1205, 209, '', 45, white, 'welcome') +
  g(
    'note',
    r(0, 4, 204, 68, 2, '#44251144') +
      r(0, 0, 204, 68, 2, '#ffe17b') +
      p('M179 68L204 44V68', '#cb902c') +
      r(66, -9, 72, 18, 0, '#ffefbfac') +
      txt(101, 34, '# 跳过注释', 29, '#663c1b'),
  )
const counter =
  soft(r(870, 837, 1100, 80, 2, '$ribs') + trim(859, 905, 1100, 26) + trim(837, 793, 1110, 64)) +
  grain(849, 806, 1075, 45, 100) +
  p('M837 795L912 631H1930V795Z', '$top', '#99542b', 2) +
  repeat(5, (i) => p('M' + (910 - 15 * i) + ' ' + (635 + i * 32) + 'H1930', 'none', '#97492455', 1.5)) +
  grain(915, 634, 1000, 159, 205) +
  r(840, 794, 1090, 4, 1, '#ffdf9f')
const shadow = (x, y, w, h) => soft(r(x, y, w, h, 6, '#421f10a6'), 'contact')
const displayCase =
  shadow(855, 696, 605, 29) +
  r(868, 673, 581, 42, 6, '#562c18') +
  trim(862, 668, 593, 38) +
  grain(869, 678, 570, 23, 55) +
  r(893, 336, 532, 10, 4, '$wood') +
  r(890, 345, 537, 323, 2, '$glass', '#faffef', 2) +
  r(878, 379, 562, 290, 2, '#c2ede924', '#ebfffb99', 3) +
  p('M890 345H1427L1443 373H874Z', '#dfffff69', '#fffef1', 2) +
  repeat(2, (i) => r(889 + 528 * i, 348, 15, 320, 1, '$rib')) +
  repeat(2, (i) =>
    at(
      0,
      497 + 140 * i,
      p('M882 8L901 -38H1413L1436 8Z', '$paper', wood, 3) +
        trim(881, 5, 555, 23) +
        grain(886, 13, 544, 12, 49) +
        repeat(3, (j) =>
          at(
            979 + 179 * j,
            0,
            g(
              'bun' + (3 * i + j),
              soft(e(0, -2, 77, 9, '#783309a8'), 'contact') +
                '<use href="#pastry" transform="scale(' +
                (j === 1 ? '-.99 .96' : '1 1') +
                ')"/>' +
                g(
                  'steam' + (3 * i + j),
                  p('M-7 0C12 -14 -18 -23 2 -45M7 0Q18 -10 10 -21', 'none', '#fffdf1', 3),
                ),
            ),
          ),
        ),
    ),
  ) +
  r(877, 378, 561, 290, 0, '#fffdec09') +
  p(
    'M1008 382H1053L923 668H878Z M1064 382H1080L950 668H934Z M1368 382H1422L1292 668H1238Z',
    '#ffffff2b',
  ) +
  repeat(2, (i) => r(867 + 566 * i, 375, 17, 302, 2, '$rib')) +
  trim(865, 369, 586, 15)
const card = (x, y, w, h) => r(x - 6, y - 5, w + 12, h + 12, 8, '$wood') + r(x, y, w, h, 5, '$paper')
const stands =
  g(
    'tag0',
    shadow(887, 760, 283, 20) +
      p('M885 768L914 657H1144L1165 768Z', '#572b15') +
      card(913, 655, 230, 105) +
      txt(1028, 681, 'name', 31, ink, '', true) +
      txt(1028, 727, '"菠萝包"', 35, '#8a3918', 'val0') +
      trim(893, 754, 269, 23),
  ) +
  g(
    'tag1',
    shadow(1177, 760, 220, 20) +
      trim(1180, 752, 210, 25) +
      card(1197, 651, 175, 100) +
      g(
        'page',
        r(1197, 651, 175, 100, 5, '$paper') +
          txt(1285, 678, 'price', 30, ink, '', true) +
          p('M1199 699H1370', 'none', '#dcb37e', 2) +
          g('foldShade', r(1197, 651, 175, 100, 5, '#74401e')) +
          g(
            'val1',
            g(
              'old',
              txt(1240, 726, 10, 24, '#92634a', '', true) +
                p('M1223 733L1259 718', 'none', '#af401a', 3),
            ) + txt(0, 726, '10', 43, '#a44012', 'price', true),
          ),
      ) +
      repeat(2, (i) => e(1213 + 140 * i, 660, 7, 7, wood) + brass(1208 + 140 * i, 637, 10, 28)),
  ) +
  g(
    'tag2',
    shadow(1214, 376, 195, 24) +
      card(1215, 337, 188, 53) +
      txt(1277, 363, 'stock', 29, ink, '', true) +
      txt(1371, 363, 6, 39, '#97411a', 'val2', true) +
      brass(1224, 324, 16, 21) +
      brass(1379, 324, 16, 21),
  )
const keypad = ['7 8 9 ÷ % MC ← C', '4 5 6 × 0 M+ − +', '1 2 3 . 00 MR ± =']
  .map((row, i) =>
    row
      .split(' ')
      .map((key, j) =>
        at(
          1537 + 39 * j + (j - 3.5) * 1.5 * i,
          600 + i * 21,
          r(-17, -6, 34, 20, 4, '#10232c') +
            r(-17, -9, 34, 18, 4, j === 7 ? '$brass' : '$key') +
            txt(0, 0, key, 14, j === 7 ? ink : white, '', true),
        ),
      )
      .join(''),
  )
  .join('')
// Local y=0 is the slot lip. The moving sheet extends behind the housing.
const paper = at(
  1599,
  464,
  clip(
    'slot',
    r(-15, -239, 240, 239, 0, white),
    g(
      'receipt',
      shadow(-8, -207, 218, 240) +
        p('M0 -212' + 'l5 -5 5 5'.repeat(21) + 'V16H0Z', '#fffdf5', '#cbbca9', 1) +
        txt(105, -184, '面包店 01', 26, '#352a22') +
        txt(105, -133, '菠萝包', 25, '#423930') +
        txt(105, -96, '', 26, '#423930', 'bill', true) +
        '<g stroke-dasharray="5 4">' +
        p('M15 -159H195 M15 -68H195', 'none', '#746354', 2) +
        '</g>' +
        txt(105, -40, '', 26, '#312a22', 'due'),
    ),
  ),
)
const register =
  shadow(1470, 712, 403, 40) +
  r(1490, 692, 366, 54, 14, '#11272b') +
  r(1478, 655, 383, 82, 11, '#354c53') +
  r(1493, 688, 352, 37, 4, '#344b53', '#11262b', 4) +
  r(1580, 694, 176, 15, 6, '#102427') +
  r(1586, 695, 164, 5, 2, '#849597') +
  e(1809, 706, 8, 8, '$brass') +
  r(1807, 702, 4, 9, 2, '#493728') +
  p('M1478 678V662L1513 550H1827L1861 662V678Z', '$ivory', '#986e4b', 2) +
  p('M1492 652L1516 567H1822L1846 652Z', '#263941') +
  keypad +
  r(1501, 474, 336, 114, 10, '#ecdcc3') +
  p('M1501 486L1523 443H1822L1837 486Z', '$ivory', '#95755b', 1.4) +
  r(1582, 454, 235, 18, 9, '#766354') +
  r(1587, 458, 225, 12, 6, '#201a18') +
  paper +
  r(1598, 464, 212, 4, 1, '#a89a89') +
  g(
    '',
    r(0, 0, 222, 112, 13, '#25353a') +
      r(0, 0, 222, 105, 13, '#4e656a') +
      r(10, 10, 202, 84, 7, '$screen') +
      g('alarm', r(10, 10, 202, 84, 7, '#911634')) +
      p('M14 14H108L54 90H14Z', '#ffffff0d') +
      txt(111, 52, '', 40, mint, 'sum', true),
    'translate(1474 476) skewX(-4)',
  ) +
  g(
    'totalTag',
    card(1713, 488, 104, 87) +
      txt(1765, 509, 'total', 24, ink, '', true) +
      txt(1765, 548, '', 43, '#9f401a', 'total', true),
  )
const ghost =
  brass(82, 64, 10, 43) +
  trim(44, 100, 87, 9) +
  r(0, 0, 175, 71, 9, '#fff6ee') +
  '<g stroke-dasharray="9 6">' +
  r(2, 2, 171, 67, 8, 'none', '#c83737', 4) +
  '</g>' +
  txt(88, 35, 'prise?', 32, '#b72132', '', true)
const ring =
  soft(e(193, 1009, 63, 29, '#58432a66'), 'contact') +
  e(193, 1009, 62, 31, '#7de7d655') +
  soft(e(193, 1003, 58, 27, '#a1fff1bc'), 'contact') +
  soft(e(193, 1004, 43, 17, '#826d4d73'), 'contact') +
  '<ellipse cx="193" cy="1004" rx="51" ry="23" stroke="#e1fffa" stroke-width="10" fill="none"/>'
const arm = r(-8, -7, 16, 36, 8, '$china')
const robot =
  ring +
  g(
    'robot',
    at(29, 6, arm, 1, -6) +
      p('M-23 -12C-31 -4 -38 28 -31 42C-20 69 20 69 31 42C38 28 31 -4 23 -12Z', '$china') +
      soft(e(-23, 24, 8, 16, '#acb6b999'), 'contact') +
      g('arm', arm) +
      g(
        'head',
        r(-3, -74, 3, 14, 1, '#cca066') +
          e(-2, -74, 6, 6, '$amber') +
          p(
            'M-39 -39C-36 -56 -19 -69 1 -69C25 -69 41 -56 39 -35C37 -13 21 1 2 1C-23 1 -43 -15 -39 -39Z',
            '$china',
          ) +
          e(12, -59, 8, 3, '#ffffff95') +
          at(
            21,
            -26,
            r(-18, -11, 36, 22, 10, '$visor') +
              g('eyes', e(-9, 0, 2.6, 3.7, '#e0fffb') + e(10, 0, 2.2, 3.5, '#e0fffb')) +
              g('joy', p('M-13 1Q-9 -7 -5 1M5 1Q9 -7 13 1', 'none', '#c5fff0', 2.6)) +
              g('oops', p('M-12 -4L-6 0L-12 4M12 -4L6 0L12 4', 'none', '#ff9583', 3)),
            1,
            -30,
          ),
      ),
  ) +
  g(
    'question',
    p('M-15 10L-25 26L-4 16', white) + e(0, 0, 23, 22, white) + txt(0, 0, '?', 31, '#bd3a31'),
  )
const editor = g(
  'editor',
  soft('<rect id="shell" width="764" rx="28" fill="url(#slate)" stroke="#556573" stroke-width="2"/>') +
    repeat(3, (i) => e(45 + i * 28, 53, 8, 8, ['#ff9776', '#ffd36f', '#77dfba'][i])) +
    txt(206, 53, 'main.py', 27, '#eff8ff', '', true) +
    txt(490, 53, 'Python 3', 22, '#aac8d6', '', true) +
    g(
      'go',
      r(-68, -28, 136, 56, 15, mint) + p('M-41 -11L-24 0L-41 11Z', ink) + txt(16, 0, '运行', 25, ink),
    ) +
    p('M0 105H764', 'none', '#536876', 1.5) +
    g('focus', r(16, -37, 732, 74, 7, '#24414f') + r(16, -37, 5, 74, 2, mint)) +
    '<path id="gutter" stroke="#496270"/>' +
    repeat(6, (i) =>
      g(
        'row' + i,
        txt(56, 0, i + 1, 29, '#8da9b7', 'num' + i, true) + '<g class="line" id="line' + i + '"></g>',
      ),
    ) +
    g('caret', r(113, -21, 3, 42, 1, mint)) +
    g('quotes', p('M16 -29H0V29H16M354 -29H370V29H354', 'none', '#ffcf63', 4)) +
    g(
      'hop',
      p('M553 147 Q376 73 132 131 Q94 143 98 217', 'none', '#63eafa88', 3).replace(
        '<path',
        '<path stroke-dasharray="6 10"',
      ) + g('dot', e(0, 0, 11, 11, '#50f3ff') + e(0, 0, 6, 6, '#eaffff')),
    ) +
    g(
      'console',
      p('M0 0H764', 'none', '#465d68', 1) +
        r(32, 30, 700, 96, 17, '#081923', '#364d57', 1) +
        txt(90, 78, '&gt;_', 36, mint, '', true) +
        '<g class="line">' +
        txt(142, 78, '', 37, white, 'result') +
        txt(288, 78, '', 39, gold, 'amount', true) +
        '</g>',
    ),
)
const goals = ['让程序说话', '给数据贴标签', '让电脑帮你算账']
  .map((s, i) =>
    g(
      'goal' + i,
      soft(r(0, 0, 584, 108, 54, '$slate')) +
        e(57, 54, 39, 39, '#27505a') +
        txt(57, 54, '0' + (i + 1), 31, mint, '', true) +
        txt(321, 54, s, 41),
    ),
  )
  .join('')
const url = g(
  'url',
  r(-357, -33, 714, 66, 33, ink) + txt(0, 0, 'koen-chen.github.io/see-python', 32, mint, '', true),
)
const city =
  g('city', '<image width="1920" height="1200" href="../shared/city-day.jpg"/>') +
  g(
    'pin',
    e(0, 0, 26, 8, '#173d4644') +
      p('M0 0C-10 -16 -35 -41 -35 -61A35 35 0 1 1 35 -61C35 -41 10 -16 0 0Z', '#ec673e', white, 5) +
      e(0, -61, 14, 14, white),
  )
document.querySelector('main svg').innerHTML =
  defs +
  city +
  g(
    'shop',
    room +
      board +
      counter +
      displayCase +
      register +
      stands +
      g('ghost', ghost) +
      goals +
      editor +
      url +
      robot +
      g('trail', ''),
  )
