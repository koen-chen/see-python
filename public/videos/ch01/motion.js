function J(el, tx = 0, ty = 0) {
  const j = {
    el,
    tx,
    ty,
    x: 0,
    y: 0,
    r: 0,
    sx: 1,
    sy: 1,
    apply() {
      el.setAttribute(
        'transform',
        `translate(${j.tx + j.x},${j.ty + j.y}) rotate(${j.r}) scale(${j.sx},${j.sy})`,
      )
    },
  }
  j.apply()
  return j
}
function follow(S, key, target, f, z, dt) {
  const vk = '_v' + key,
    w = TAU * f
  if (S[key] === undefined) {
    S[key] = target
    S[vk] = 0
  }
  S[vk] += (w * w * (target - S[key]) - 2 * z * w * S[vk]) * dt
  S[key] += S[vk] * dt
}

// J and follow from bang-motion panggung and lentur. Bake springs at 120 Hz for random access.
const TAU = 2 * Math.PI,
  { sin, cos, exp, PI } = Math,
  cl = (x) => Math.max(0, Math.min(1, x)),
  smooth = gsap.parseEase('power2.inOut'),
  back = gsap.parseEase('back.out(1.65)')
const ramp = (f, a, d) => cl((f - a) / d),
  ease = (f, a, d) => smooth(ramp(f, a, d)),
  pop = (f, a, d = 12) => back(ramp(f, a, d)),
  pulse = (f, a, d = 16) => sin(PI * ramp(f, a, d))
const joints = {},
  pose = (id, x = 0, y = 0, r = 0, sx = 1, sy = sx) => {
    const j = (joints[id] ??= J($(id)))
    Object.assign(j, { x, y, r, sx, sy })
    j.apply()
  }
const show = (id, on) => ($(id).style.display = on ? 'inline' : 'none')
const label = (id, t) => {
  if ($(id).textContent !== String(t)) $(id).textContent = t
}
const [intro, pr, vr, ca, de, out] = score.scenes.map((s) => s.cues)
const chunks = score.scenes.flatMap((s) => s.chunks)
const aim = { x: 960, y: 540, l: 0 },
  tl = gsap.timeline({ paused: true })
function shot(frame, d, x, y, z) {
  tl.to(aim, { x, y, l: Math.log(z), duration: d / 30, ease: 'power2.inOut' }, frame / 30)
}
shot(0, 1, 940, 506, 1.09)
shot(212, 32, 883, 510, 1.12)
shot(intro.t1 - 7, 20, 940, 488, 1.19)
shot(intro.t2 - 8, 19, 997, 497, 1.14)
shot(intro.t3 - 9, 24, 1018, 520, 1.08)
shot(405, 42, 927, 492, 1.13)
shot(pr.type - 6, 25, 958, 514, 1.19)
shot(pr.run - 7, 19, 913, 466, 1.12)
shot(pr.quote - 10, 28, 972, 493, 1.18)
shot(785, 32, 945, 489, 1.015)
shot(vr.l1 - 9, 25, 934, 456, 1.035)
shot(vr.eq - 8, 23, 969, 491, 1.02)
shot(vr.put - 10, 26, 938, 462, 1.043)
shot(1192, 34, 966, 509, 1.012)
shot(ca.run - 6, 23, 984, 500, 1.027)
shot(1402, 24, 957, 500, 1.01)
shot(ca.edit - 8, 21, 938, 509, 1.029)
shot(ca.rerun - 6, 30, 984, 501, 1.034)
shot(1569, 23, 972, 513, 1.029)
shot(1641, 34, 950, 498, 1.02)
shot(de.error - 9, 19, 960, 494, 1.008)
shot(de.ghost - 12, 23, 934, 482, 1.025)
shot(de.fix - 8, 20, 966, 502, 1.028)
shot(1960, 40, 837, 489, 1.145)
shot(de.skip - 12, 30, 853, 488, 1.14)
shot(2130, 57, 960, 516, 1)
shot(out.ask - 5, 34, 977, 507, 1.045)
// Each ASCII cell is 26 px. Chinese glyphs use the full 43 px em.
function highlight(source, flip = 1) {
  let x = 94,
    html = ''
  const comment = source.startsWith('#')
  for (const word of source.match(/#.*|"[^"]*"?|[a-z]+|\d+|./g) || []) {
    const c = comment
      ? '#fbbf24'
      : word.startsWith('"')
        ? '#86efac'
        : /^\d/.test(word)
          ? '#fdba74'
          : word === 'print'
            ? '#67e8f9'
            : word === 'prise'
              ? '#f87171'
              : /^[a-z]/.test(word)
                ? white
                : '#94a3b8'
    if (word !== ' ') {
      const part = txt(0, 0, word, 43, c, '', true)
      html += g(
        '',
        part,
        'translate(' +
          x +
          ' 0) ' +
          (comment ? 'skewX(-11)' : /^\d/.test(word) ? 'scale(1 ' + flip + ')' : ''),
      )
      if (word === 'prise')
        html += p('M' + x + ' 23 ' + 'q5 -7 10 0 t10 0 '.repeat(6), 'none', '#f87171', 4)
    }
    x += [...word].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 43 : 26), 0)
  }
  return html
}
function editor(f, x, y, z, rows, active, output, count, press, turn) {
  pose('slate', x, y, 0, z)
  const bottom = 119 + 62 * count
  $('shell').setAttribute('height', bottom + 50)
  pose('console', 0, bottom)
  label('result', output)
  $('result').setAttribute('fill', output === 'NameError' ? '#f87171' : white)
  pose('go', 688, 38, 0, 1 - 0.19 * press + 0.05 * sin(f * 0.21))
  $('go').firstChild.setAttribute('fill', press > 0.4 ? gold : mint)
  pose('title', 0, -8 * ease(f, 2036, 15))
  pose('focus', 0, 111 + 62 * active)
  for (let i = 0; i < 5; i++) {
    const line = $('line' + i),
      html = highlight(rows[i] || '', i === 1 ? turn : 1)
    if (line.dataset.source !== html) {
      line.innerHTML = html
      line.dataset.source = html
    }
    pose('row' + i, 0, 111 + 62 * i, 0, 1, cl(count - i))
  }
  const q = f >= pr.quote && f < 798
  pose('quotes', 247, 111, 0, q ? 1 : 0, q ? 1 + 0.075 * sin(f * 0.32) : 0)
  $('quotes').style.opacity = 0.88 + 0.12 * sin(f * 0.32)
}
const poses = [],
  S = {}
for (let k = 0; k <= 2447 * 4; k++) {
  const f = k / 4,
    angry = f >= de.error && f < de.fix,
    cheer = [
      [205, 239],
      [610, 673],
      [1373, 1408],
      [1586, 1649],
      [1927, 1976],
      [2161, 2220],
      [2316, 2447],
    ].some(([a, b]) => f >= a && f < b)
  const wave = f < 274 || f > 2360,
    point = f >= 251 && f < 2161 && !angry && !cheer
  const bake = (key, target, hz, damp = 0.66) => follow(S, key, target, hz, damp, 1 / 120)
  bake('look', angry ? 16 : wave ? 0 : point ? 23 : 10, 5)
  bake(
    'tilt',
    angry ? -17 : wave ? 9 * sin(f * 0.18) : point ? -9 + 4 * sin(f * 0.067) : cheer ? 8 : 0,
    2.9,
  )
  bake('lean', angry ? -10 : point ? 6 : 0, 2.1)
  bake('bulb', -S.tilt * 1.32 + 7 * sin(f * 0.28), 1.8, 0.39)
  bake(
    'left',
    wave ? 119 + 21 * sin(f * 0.38) : cheer ? 124 : angry ? 70 : 22 + 7 * sin(f * 0.13),
    3,
  )
  bake('right', point ? -110 - 13 * sin(f * 0.09) : cheer ? -125 : angry ? -74 : -23, 3)
  bake('hand', wave ? 32 * sin(f * 0.38) : cheer ? 15 : 5, 3, 0.52)
  bake('jump', cheer ? 54 + 35 * sin(f * 0.25) : angry ? 12 : 0, 2.6, 0.48)
  poses.push({ ...S, cheer, angry })
}
function act(f) {
  const t = f / 30,
    s = poses[Math.floor(f * 4)],
    toTeach = ease(f, 388, 38),
    toVars = ease(f, 790, 35),
    toOutro = ease(f, 2145, 33),
    x = 278 - 22 * toTeach - 76 * toVars + 145 * toOutro,
    y = 720 + 50 * toTeach - 16 * s.jump * 0.65 - 52 * toOutro + 7 * sin(t * 3.8),
    size = 0.54 - 0.1 * toTeach + 0.1 * toOutro
  pose('shadow', x, 858 - 6 * toOutro, 0, size * (1 - s.jump * 0.002))
  pose('robot', x, y, 0, size)
  pose('torso', 0, 0, s.lean)
  pose('head', 0, -146 + 4 * sin(t * 4), s.tilt)
  pose('antenna', 0, -107, s.bulb)
  pose('visor', s.look * 0.48, -4)
  pose(
    'eyes',
    s.look * 0.52,
    -5 - 10 * (f > 450 && f < 1200 ? 1 : 0) + 4 * sin(t * 3),
    0,
    1,
    1 - 0.97 * Math.pow(Math.max(0, cos(t * 2.92)), 110),
  )
  show('eyes', !s.cheer && !s.angry)
  show('joy', s.cheer)
  show('oops', s.angry)
  show('smile', !s.angry)
  pose('arm0', -80, 4, s.left)
  pose('arm1', 80, 4, s.right)
  pose('wrist0', 0, 96, s.hand)
  pose('wrist1', 0, 96, -s.hand - 9)
  pose('question', 180, -320 + 8 * sin(t * 5), -10, pop(f, 1792) * (1 - ease(f, 1924, 7)))
}
function render(f) {
  const t = f / 30
  tl.pause(t, false)
  const u = ease(f, 99, 67),
    v = ramp(f, 165, 47),
    z = (0.609 + 0.00046 * Math.min(f, 100)) * exp(1.23 * u + 2.52 * v * v)
  const px = 960 + (446 - 1595) * 0.61 * (1 - u),
    py = 540 + (1368 - 990) * 0.61 * (1 - u)
  pose('city', px - 446 * z, py - 1368 * z, 0, z)
  const pinZ = pop(f, intro.pin, 8) * (1 - ease(f, 168, 9))
  pose('pin', px + 20 * z, py - 74 * z, 0, pinZ * 0.9)
  pose('beacon', px + 20 * z, py - 74 * z, 0, pinZ * (1.1 + 0.2 * sin(t * 9)))
  show('city', f < 212)
  const aperture = 3.5 * ease(f, 176, 36)
  pose('portal', px, py, 0, aperture)
  show('portal', f > 176)
  pose('shelfLight', 0, 0, 0, 1 + 0.05 * sin(t * 4))
  $('shelfLight').style.opacity = 0.75 + 0.22 * sin(t * 4)
  const shock = pulse(f, 1787, 20) + 0.55 * pulse(f, 1847, 16)
  show('studio', f >= 2153)
  show('board', f >= 199)
  show('rail', f >= 285)
  show('receipt', f >= 1373 && f < 1655)
  const zoom =
      Math.min(2.85, Math.sqrt(3.5 / Math.max(0.01, aperture))) *
      exp(aim.l) *
      (1 + 0.009 * sin(t * 2.1)),
    cx = aim.x - 294 * (1 - ease(f, 187, 24)) + 8 * sin(t * 1.5) + shock * 17 * sin(f * 2),
    cy = aim.y + 6 * cos(t * 1.9) + shock * 8 * cos(f * 2)
  pose('world', (-cx * zoom) / 3.5, (-cy * zoom) / 3.5, 0, zoom / 3.5)
  pose('far', (cx - 960) * 0.14, (cy - 540) * 0.1)
  pose('front', (960 - cx) * 0.065, 0)
  for (let i = 0; i < 4; i++)
    pose(
      'lamp' + i,
      [160, 575, 1580, 2230][i] + 18 * sin(t * 1.7 + i),
      [157, 97, 127, 118][i],
      4 * sin(t * 1.7 + i),
      0.85,
    )
  for (let i = 0; i < 42; i++) {
    pose('dust' + i, ((i * 347) % 2300) + 30 * sin(i + t), 900 - ((i * 79 + t * 36) % 939))
    $('dust' + i).style.opacity = 0.38 + 0.32 * sin(i + t * 3)
  }
  for (let i = 0; i < 5; i++)
    for (const id of ['steam', 'mist']) {
      const a = (t * 0.54 + i * 0.21) % 1
      pose(id + i, i * 48 - 96 + 16 * sin(t * 3 + i), -139 - a * 115, 0, 0.6 + a * 0.47)
      $(id + i).style.opacity = 0.68 * sin(a * PI)
    }
  act(f)
  const vars = ease(f, 796, 37),
    calc = ease(f, 1200, 30),
    debug = ease(f, 1644, 26),
    comment = ease(f, 1950, 25),
    close = ease(f, 2145, 30),
    challenge = f >= 2161,
    err = f >= de.error && f < de.fix,
    typo = f >= de.typo && f < de.fix,
    changed = f >= ca.edit + 7,
    price = changed ? '12' : '10',
    total = f < ca.result72 ? '60' : '72'
  ;[intro.t1, intro.t2, intro.t3].forEach((a, i) =>
    pose(
      'goal' + i,
      1050 + 50 * i,
      295 + 158 * i,
      -3 + 2 * i + sin(t * 3 + i),
      pop(f, a, 16) * (1 - ease(f, 388 + i * 5, 14)),
    ),
  )
  const sign = ease(f, 409, 26) - ease(f, 785, 23) + ease(f, 2163, 25)
  pose(
    'board',
    1080,
    (challenge ? 173 : 156) - 630 * (1 - sign),
    1.4 * sin(t * 2) + 7 * pulse(f, 619, 17) - 4 * pulse(f, 636, 19) + 2 * pulse(f, 655, 21),
    challenge ? 0.86 : 0.96,
  )
  show('welcome', f >= 622)
  const lettering = $('welcome').querySelector('text')
  lettering.setAttribute('font-size', challenge ? 49 : 77)
  lettering.textContent = challenge
    ? '动手挑战 · 总价是多少？'
    : '欢迎光临面包店'.slice(0, Math.floor(7 * ramp(f, 621, 15)))
  pose('rail', 0, -24 - 510 * (1 - ease(f, 811, 28) + debug))
  const tags = [395, 645, 895, 1145],
    drops = [vr.l1, vr.l2, vr.l3, ca.type]
  const values = ['"菠萝包"', price, '6', f < 1360 ? '' : f < 1553 ? '60' : '72']
  drops.forEach((a, i) => {
    const age = Math.max(0, f - a),
      turn = i === 1 ? ca.edit : i === 3 ? 1546 : -100
    const angle =
      1.5 * sin(t * 2 + i) +
      15 * exp(-age / 24) * sin(age * 0.205) +
      (i === 1 ? 7 * pulse(f, ca.edit, 19) : 0)
    pose('tag' + i, tags[i], 113 - 380 * (1 - pop(f, a, 20)), angle, 0.84)
    pose('name' + i, 0, 118)
    const s = pop(f, [1105, 1130, 1155, 1360][i], 9)
    pose('flip' + i, 0, 201, 0, s, s * Math.abs(cos(PI * ramp(f, turn, 14))))
    label('val' + i, values[i])
    $('val' + i).setAttribute('font-size', i ? 61 : 38)
  })
  const old = ramp(f, 1461, 39)
  pose(
    'old',
    645 + 125 * ease(f, 1461, 10),
    258 - 174 * old,
    -15 * old,
    0.72 * pop(f, 1461, 7) * (1 - ease(f, 1484, 16)),
  )
  pose('case', 1625 + 560 * (1 - vars + comment), 565 - 290 * calc, 0, 0.96)
  for (let i = 0; i < 6; i++) {
    const age = f - 946 - i * 4,
      u = (t * 0.85 + i * 0.38) % 1
    pose('bun' + i, 0, 0, 0, pop(age, 0, 12) * 0.94)
    pose('wisp' + i, 6 * sin(i + t * 4), -31 - 24 * u, 0, 0.86)
    $('wisp' + i).style.opacity = cl(age / 12) * 0.8 * sin(u * PI)
  }
  const rx = 1630 + 620 * (1 - ease(f, 1215, 22) + comment),
    ry = 818 - 25 * pulse(f, 1373) - 34 * pulse(f, 1586)
  pose('register', rx, ry, shock * 1.5 * sin(f), 0.94)
  label('sum', err ? 'NameError' : f < 1373 ? '¥ 0.00' : '¥ ' + total + '.00')
  $('sum').setAttribute('fill', err ? '#ff817a' : mint)
  $('sum').setAttribute('font-size', err ? 62 : 71)
  $('sum').previousElementSibling.setAttribute(
    'fill',
    err && sin(f * 0.42) > 0 ? '#651d32' : 'url(#glass)',
  )
  const paper = ease(f, 1373, 19) - ease(f, 1441, 14) + ease(f, 1586, 19) - ease(f, 1640, 15)
  pose('receipt', 1258, 690, -2, 0.78, 0.78 * paper)
  label('bill', total === '60' ? '10 × 6' : '12 × 6')
  label('due', '¥' + total + '.00')
  pose(
    'ghost',
    680 + shock * 12 * sin(f * 2),
    208 + 8 * sin(t * 3),
    -6 + 8 * cos(f * 0.52) * exp(-Math.max(0, f - de.ghost) / 43),
    pop(f, de.ghost) * (1 - ease(f, de.fix, 8)),
  )
  pose('note', 1070, 180, -4 + sin(t * 3), pop(f, de.comment) * (1 - ease(f, 2138, 16)))
  const sx = 468 - 178 * vars + shock * 8 * sin(f * 2) + 270 * close,
    sy = 486 - 68 * vars - 68 * calc - 10 * debug + 160 * close,
    scale =
      (ease(f, 430, 20) - ease(f, 2138, 20) + ease(f, 2186, 19)) *
      (1.14 - 0.14 * vars + 0.04 * ease(f, 1970, 10)),
    count = 1 + 2 * ease(f, 809, 35) + 2 * calc - 3 * close
  const print = 'print("欢迎光临面包店")'
  let rows = [
      print.slice(0, Math.floor(print.length * ramp(f, pr.type, 63))) +
        (f < 580 && Math.floor(f / 10) % 2 ? '│' : ''),
    ],
    output = f >= 622 ? '欢迎光临面包店' : '',
    active = 0
  if (f >= 809) {
    rows = [
      'name = "菠萝包"',
      'price = ' + price,
      'stock = 6',
      'total = ' + (typo ? 'prise' : 'price') + ' * stock',
      'print(name, total)',
    ]
    output = err ? 'NameError' : f >= 1373 ? '菠萝包 ' + total : ''
    active =
      f < 920
        ? 0
        : f < 942
          ? 1
          : f < 979
            ? 2
            : f < 1089
              ? 1
              : f < 1212
                ? Math.min(2, Math.floor((f - 1089) / 25))
                : f < 1373
                  ? 3
                  : f < 1446
                    ? 4
                    : f < 1498
                      ? 1
                      : f < 1586
                        ? 3
                        : f < 1669
                          ? 4
                          : f < 1927
                            ? 3
                            : 4
    if (f >= de.comment) {
      rows.unshift('# 每日调价只改这里')
      active = f < 2097 ? 0 : 1
    }
  }
  if (challenge) {
    rows = ['stock = 6 → 10', 'total = price * stock']
    output = '¥ ???'
    active = f < out.ask ? 0 : 1
  }
  const press = [pr.run, ca.run, ca.rerun, de.error, de.fix, de.skip, out.challenge].reduce(
    (v, a) => v + pulse(f, a - 4, 12),
    0,
  )
  editor(
    f,
    sx,
    sy,
    scale,
    rows,
    active,
    output,
    count,
    press,
    Math.abs(cos(PI * ramp(f, ca.edit, 14))),
  )
  pose('url', 985, 835, 0, pop(f, 2205, 19))
  pose('studio', 0, -1550 * (1 - close))
  // Quadratic flights are sampled at absolute frame time, including their trails.
  let trail = ''
  function flight(a, d, start, mid, end, i = -1, val = '', cyan = false) {
    const q = ramp(f, a, d),
      on = q > 0 && q < 1
    if (i >= 0) {
      show('arc' + i, on)
      pose('arc' + i)
      label('fly' + i, on ? val : '')
    }
    if (!on && !cyan) return
    const point = (u) =>
      cyan
        ? [
            sx + scale * (357 + 283 * cos(PI * cl(u / 0.8))),
            sy + scale * (111 - 40 * Math.sqrt(sin(PI * cl(u / 0.8))) + 62 * cl((u - 0.8) / 0.2)),
          ]
        : i === 0
          ? [start[0] - (start[0] - end[0]) * u * u, start[1] - 140 * (1 - (1 - u) ** 5) - (start[1] - end[1] - 140) * u ** 5]
          : start.map((v, j) => v * (1 - u) ** 2 + 2 * mid[j] * u * (1 - u) + end[j] * u * u)
    const hue = cyan ? '#67e8f9' : '#ffbd39'
    if (cyan) {
      pose(
        'hop',
        ...point(q).map((v, i) => (v - [sx, sy][i]) / (scale || 1)),
        0,
        0.82 * pop(f, 2058, 10) * (1 - ease(f, 2122, 12)),
      )
      if (f < 2060 || f >= 2122) return
    }
    trail +=
      '<g stroke-dasharray="9 11">' +
      p(
        cyan || i === 0
          ? 'M' + point(0) + repeat(40, (j) => ' L' + point((j + 1) / 40))
          : 'M' + start + ' Q' + mid + ' ' + end,
        'none',
        cyan ? hue : '#bd6022',
        5,
      ) +
      '</g>'
    for (let j = 1; j < 12 && q > j * 0.018; j++)
      trail += e(...point(q - j * 0.018), 12 - j, 12 - j, hue)
    if (i >= 0) pose('arc' + i, ...point(q), -6 * sin(q * TAU), Math.min(1, q * 5, (1 - q) * 7))
    else if (!cyan) trail += at(...point(q), e(0, 0, 21, 21, gold) + star)
  }
  flight(
    de.skip,
    22,
    [sx + 640 * scale, sy + 111 * scale],
    [sx - 50, sy - 100],
    [sx + 78 * scale, sy + 173 * scale],
    -1,
    '',
    true,
  )
  flight(610, 13, [sx + 688 * scale, sy + 38], [1625, 195], [1340, 286])
  ;[1089, 1114, 1139].forEach((a, i) =>
    flight(
      a,
      16,
      [sx + [357, 352, 341][i], sy + 111 + i * 62],
      [tags[i] + 150, 345],
      [tags[i], 258],
      i,
      values[i],
    ),
  )
  ;[
    [1338, 1373],
    [1498, 1586],
  ].forEach(([a, b], k) => {
    flight(a, (b - a) * 0.62, [645, 258], [895, 385], [1145, 258])
    flight(a + 4, (b - a) * 0.62 - 4, [895, 258], [985, 338], [1145, 258])
    flight(
      a + (b - a) * 0.62,
      (b - a) * 0.38,
      [1145, 258],
      [1420, 365],
      [1630, 586],
      3 + k,
      k ? '72' : '60',
    )
  })
  $('trail').innerHTML = trail
  const burst = [
    [150, 450, 310],
    [255, 1080, 285],
    [298, 980, 310],
    [345, 1830, 562],
    [610, 1080, 270],
    [1373, 1620, 575],
    [1586, 1620, 575],
    [1927, 1200, 462],
    [2176, 868, 340],
    [2316, 1100, 330],
    [2390, 990, 360],
  ]
    .filter((a) => a[0] <= f)
    .pop()
  for (let i = 0; i < 24; i++) {
    const age = burst ? (f - burst[0] - (i % 6)) / 43 : -1
    show('spark' + i, age > 0 && age < 1)
    if (age <= 0 || age >= 1) {
      pose('spark' + i)
      continue
    }
    const rad = 160 + 240 * (1 - (1 - age) ** 3) + (i % 4) * 56
    pose(
      'spark' + i,
      burst[1] + cos(i * 2.4) * rad,
      burst[2] + sin(i * 2.4) * rad * 0.63 + age * age * 105,
      age * 128,
      sin(PI * age) * (0.36 + (i % 3) * 0.24),
    )
  }
  label('sub', chunks.find((c) => f >= c.startFrame && f < c.endFrame)?.text || '')
  const scrub = $('scrubber')
  if (scrub) scrub.value = Math.round(f)
  const clk = $('clock')
  if (clk) clk.value = fmtTime(t) + ' / ' + fmtTime(TOTAL_SEC)
}
const TOTAL_FRAMES = 2446
const TOTAL_SEC = TOTAL_FRAMES / 30
const fmtTime = (sec) => {
  const s = Math.max(0, Math.floor(sec))
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
const audio = document.querySelector('audio'),
  opts = new URLSearchParams(location.search),
  isClean = opts.has('clean'),
  playGate = $('playGate'),
  btnToggle = $('btnToggle'),
  iconPlay = $('iconPlay'),
  iconPause = $('iconPause'),
  btnMute = $('btnMute'),
  iconVol = $('iconVol'),
  iconMuted = $('iconMuted'),
  btnReplay = $('btnReplay'),
  scrubber = $('scrubber')

if (isClean) document.body.classList.add('is-clean')

onresize = () =>
  (document.querySelector('main').style.transform =
    `translate(-50%,-50%) scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`)
onresize()

let hideTimer = null
const syncButtons = () => {
  const playing = !audio.paused && !audio.ended
  if (iconPlay) iconPlay.hidden = playing
  if (iconPause) iconPause.hidden = !playing
  if (iconVol) iconVol.hidden = audio.muted
  if (iconMuted) iconMuted.hidden = !audio.muted
}
const showControls = (autoHide = true) => {
  if (isClean) return
  document.body.classList.add('controls-visible')
  clearTimeout(hideTimer)
  if (autoHide && !audio.paused && !audio.ended) {
    hideTimer = setTimeout(() => {
      document.body.classList.remove('controls-visible')
    }, 2400)
  }
}

const draw = () => render(Math.min(TOTAL_FRAMES, audio.currentTime * 30))
audio.onplay = () => {
  if (playGate) playGate.hidden = true
  gsap.ticker.add(draw)
  syncButtons()
  showControls(true)
}
audio.onpause = () => {
  gsap.ticker.remove(draw)
  syncButtons()
  showControls(false)
}
audio.onended = () => {
  gsap.ticker.remove(draw)
  render(TOTAL_FRAMES)
  syncButtons()
  showControls(false)
}

window.__seek = (t) => {
  audio.pause()
  gsap.ticker.remove(draw)
  render(Math.min(TOTAL_FRAMES, Math.max(0, Math.round(t * 30))))
  syncButtons()
}
function play() {
  if (audio.ended || audio.currentTime >= TOTAL_SEC - 0.1) audio.currentTime = 0
  audio
    .play()
    .then(() => {
      if (playGate) playGate.hidden = true
      syncButtons()
    })
    .catch(() => {
      if (playGate && !isClean) playGate.hidden = false
      syncButtons()
      showControls(false)
    })
}

if (playGate) playGate.onclick = () => play()
if (btnToggle) {
  btnToggle.onclick = () => {
    audio.paused || audio.ended ? play() : audio.pause()
  }
}
if (btnMute) {
  btnMute.onclick = () => {
    audio.muted = !audio.muted
    syncButtons()
    showControls(true)
  }
}
if (btnReplay) {
  btnReplay.onclick = () => {
    audio.currentTime = 0
    render(0)
    play()
  }
}
if (scrubber) {
  scrubber.oninput = (ev) => {
    const t = Number(ev.target.value) / 30
    audio.currentTime = t
    render(Math.min(TOTAL_FRAMES, Math.max(0, Math.round(t * 30))))
    showControls(true)
  }
}
document.addEventListener('pointermove', () => showControls(true), { passive: true })
document.addEventListener('pointerleave', () => {
  if (!audio.paused && !audio.ended) document.body.classList.remove('controls-visible')
})
window.addEventListener('message', (ev) => {
  const type = ev.data?.type
  if (type === 'pause') audio.pause()
  else if (type === 'play') play()
  else if (type === 'restart') {
    audio.currentTime = 0
    render(0)
    play()
  }
})
onkeydown = (ev) => {
  if (ev.code === 'Space') {
    ev.preventDefault()
    audio.paused || audio.ended ? play() : audio.pause()
  }
  if (ev.code === 'KeyR') {
    audio.currentTime = 0
    render(0)
    play()
  }
}
render(0)
syncButtons()
if (!isClean) {
  showControls(true)
  play()
}
