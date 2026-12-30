// All animation is evaluated at absolute score frames, including reverse scrubs.
const [opening, printing, variables, calculation, debugging, ending] = score.scenes
const [intro, pr, vr, ca, de, out] = score.scenes.map((s) => s.cues)
const chunks = score.scenes.flatMap((s) => s.chunks)
const { sin, cos, PI } = Math
const clamp = (x) => Math.max(0, Math.min(1, x))
const smooth = gsap.parseEase('power1.inOut')
const attr = (id, k, v) => {
  const el = $(id)
  if (el.getAttribute(k) !== String(v)) el.setAttribute(k, v)
}
const label = (id, v) => {
  if ($(id).textContent !== String(v)) $(id).textContent = v
}
const opacity = (id, v) => attr(id, 'opacity', clamp(v))
const pose = (id, x, y, angle = 0, s = 1, sy = s) =>
  attr(id, 'transform', `translate(${x} ${y}) rotate(${angle}) scale(${s} ${sy})`)
function highlight(source) {
  let x = 113,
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
                ? '#eff6ff'
                : '#94a3b8'
    if (word !== ' ') {
      const part = txt(0, 0, word, 43, c, '', true)
      html += g('', part, 'translate(' + x + ' 0) ' + (comment ? 'skewX(-11)' : ''))
      if (word === 'prise')
        html += p('M' + x + ' 23 ' + 'q5 -7 10 0 t10 0 '.repeat(6), 'none', '#f87171', 4)
    }
    x += [...word].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 43 : 26), 0)
  }
  return html
}
function render(f) {
  const t = f / score.fps
  const progress = (a, d) => clamp((f - a) / d),
    ease = (a, d = 15) => smooth(progress(a, d))
  const pulse = (a, d) => sin(PI * progress(a, d))
  const span = (a, b, d = 10) => ease(a, d) - ease(b, d)
  const vars = variables.startFrame,
    calc = calculation.startFrame,
    end = ending.startFrame
  const err = f >= de.error && f < de.fix,
    typo = f >= de.typo && f < de.fix
  const changed = f >= ca.edit + 11,
    challenge = f >= end
  const total = f >= ca.result72 ? 72 : 60
  const counted = f >= ca.result && !challenge
  const revised = challenge && f >= out.challenge
  const zoom = ease(opening.chunks[1].startFrame - 9, intro.pin - opening.chunks[1].startFrame + 18)
  const enter = ease(opening.chunks[1].endFrame - 13, 39)
  const z = 1 + 0.06 * progress(0, intro.pin) + 2.55 * zoom + 2.8 * enter
  const x = 284 + 676 * zoom,
    y = 727 - 195 * zoom
  pose('city', x - 284 * z, y - 766 * z, 0, z)
  pose('pin', x, y, 0, span(intro.pin, intro.pin + 21, 7))
  opacity('shop', enter)
  pose('shop', -38 * (1 - enter), -22 * (1 - enter), 0, 1 + 0.04 * (1 - enter))
  ;[intro.t1, intro.t2, intro.t3].forEach((a, i) => {
    const u = span(a, printing.startFrame - 28 + i * 4, 16)
    opacity('goal' + i, u)
    pose('goal' + i, 155 - 35 * (1 - u), 232 + i * 150)
  })
  const light = ease(pr.run + 15, 9)
  pose('heading', 1205, 186 - 30 * light)
  opacity('welcome', light)
  label('welcome', challenge ? '动手挑战 · 总价是多少？' : '欢迎光临面包店')
  attr('welcome', 'font-size', challenge ? 37 : 45)
  opacity('lit', pulse(pr.run + 13, 43))
  pose('note', 1400, 64, -5, span(de.comment, end - 14, 14))
  pose('url', 887, 842, 0, ease(ending.chunks[1].startFrame, 18))

  // Calm circular talking-head PiP avatar synced to active voice chunks & run state.
  const speaking = Boolean(chunks.find((c) => f >= c.startFrame && f < c.endFrame))
  const happy = [
    [pr.run + 18, pr.run + 63],
    [ca.result, ca.result + 33],
    [ca.result72, debugging.startFrame],
    [de.fix, de.comment],
    [out.ask, score.totalFrames],
  ].some(([a, b]) => f >= a && f < b)
  const ringColor = err ? '#f87171' : happy ? '#6ef7dc' : '#ffbd59'
  const pulsePhase = (t * 1.4) % 1
  attr('hostRing', 'stroke', ringColor)
  attr('hostPulse', 'stroke', ringColor)
  pose('hostAvatar', 168, 922, 0, speaking ? 1 + 0.015 * sin(t * 7) : 1)
  pose('hostPulse', 0, 0, 0, speaking ? 1 + 0.14 * pulsePhase : 1)
  opacity('hostPulse', speaking ? 0.75 * (1 - pulsePhase) : 0)
  ;[0, 1, 2].forEach((i) => {
    const h = speaking ? 6 + 12 * (0.5 + 0.5 * sin(t * 11 + i * 2.1)) : 5
    attr('eq' + i, 'y', (48 - h / 2).toFixed(2))
    attr('eq' + i, 'height', h.toFixed(2))
    attr('eq' + i, 'fill', ringColor)
  })

  const flip = progress(ca.edit, 22)
  ;[vr.l1, vr.l2, vr.l3].forEach((a, i) => {
    const u = ease(a, 14)
    opacity('tag' + i, u)
    pose('tag' + i, 0, -22 * (1 - u))
    opacity('val' + i, ease(vr.put + 16 + i * 24, 6))
  })
  const fold = Math.abs(cos(PI * flip))
  opacity('foldShade', 0.62 * (1 - fold))
  attr(
    'page',
    'transform',
    `translate(0 653) skewX(${-6 * sin(PI * flip)}) scale(1 ${fold}) translate(0 -653)`,
  )
  attr('price', 'x', changed ? 1313 : 1285)
  label('price', changed ? 12 : 10)
  opacity('old', changed)
  label('val2', revised ? 10 : 6)
  for (let i = 0; i < 6; i++) {
    const settled = ease(vr.put + i * 9, 14),
      v = (t * 0.52 + i * 0.32) % 1
    pose('bun' + i, 0, -12 * (1 - settled))
    opacity('bun' + i, settled)
    pose('steam' + i, 6 * sin(t * 2 + i), -80 - v * 20, 0, 0.7)
    opacity('steam' + i, 0.58 * sin(PI * v))
  }
  opacity('totalTag', ease(ca.type, 14))
  label('total', err || challenge ? '?' : counted ? total : '–')
  label('sum', err ? 'NameError' : challenge ? '¥ ???' : counted ? '¥ ' + total + '.00' : '¥ 0.00')
  attr('sum', 'fill', err ? '#ffb8bb' : mint)
  attr('sum', 'font-size', err ? 33 : 40)
  opacity('alarm', err ? 0.72 + 0.25 * cos((f - de.error) * 0.25) : 0)
  pose('ghost', 1540, 340, 0)
  opacity('ghost', span(de.ghost, de.fix, 9))
  const feed = span(ca.result, ca.edit, 17) + span(ca.result72, de.typo, 16)
  pose('receipt', 0, 218 * (1 - feed))
  label('bill', total === 60 ? '10 × 6' : '12 × 6')
  label('due', '合计 ¥' + total + '.00')

  // Five full-height lines compress slightly to admit the sixth comment row.
  const addComment = ease(de.comment, 15),
    closing = ease(end, 19)
  const count = 1 + 2 * ease(vars, 24) + 2 * ease(calc, 23) - 3 * closing
  const sy = 108 + (5 - count) * 38
  const appear = ease(printing.startFrame, 18)
  const shock = pulse(de.error, 16) * sin((f - de.error) * 1.25)
  const bottom = 163 + 76 * count
  opacity('editor', appear)
  pose('editor', 67 + 7 * shock, sy + 24 * (1 - appear))
  attr('shell', 'height', bottom + 159)
  attr('gutter', 'd', 'M87 137V' + (bottom - 40))
  pose('console', 0, bottom)
  const press = [pr.run, ca.run, ca.rerun, de.error, de.fix, de.skip, out.challenge].reduce(
    (n, a) => n + pulse(a - 3, 12),
    0,
  )
  pose('go', 664, 53, 0, 1 - 0.1 * press + 0.015 * sin(t * 4))
  $('go').firstChild.setAttribute('fill', press > 0.4 ? gold : mint)
  const hello = 'print("欢迎光临面包店")'
  const type = (s, a, d) => s.slice(0, Math.floor(s.length * progress(a, d)))
  let rows = [type(hello, pr.type, 62)],
    active = 0,
    output = f >= pr.run + 18 ? '欢迎光临面包店' : ''
  if (f >= vars) {
    rows = [
      type('name = "菠萝包"', vr.l1, 17),
      type('price = ' + (changed ? 12 : 10), vr.l2, 16),
      type('stock = 6', vr.l3, 16),
      type('total = ' + (typo ? 'prise' : 'price') + ' * stock', ca.type, 30),
      type('print(name, total)', ca.type + 32, 22),
    ]
    active =
      f < vr.l2
        ? 0
        : f < vr.l3
          ? 1
          : f < vr.eq
            ? 2
            : f < vr.put
              ? 1
              : f < calc
                ? Math.min(2, Math.floor((f - vr.put) / 24))
                : f < ca.result
                  ? 3
                  : f < ca.edit
                    ? 4
                    : f < ca.rerun
                      ? 1
                      : f < ca.result72
                        ? 3
                        : f < de.typo
                          ? 4
                          : f < de.fix
                            ? 3
                            : 4
    output = err ? 'NameError' : counted ? '菠萝包' : ''
    if (f >= de.comment) {
      rows.unshift('# 每日调价只改这里')
      active = f < de.skip + 18 ? 0 : 1
    }
  }
  if (challenge) {
    rows = [revised ? 'stock = 6 → 10' : 'stock = 6', 'total = price * stock']
    active = f < out.ask ? 0 : 1
    output = '¥ ???'
  }
  const comment = f >= de.comment && !challenge
  const rowY = (i) => (comment ? 165 + 76 * (i - 1) + addComment * (52 - 12.5 * (i - 1)) : 165 + 76 * i)
  pose('caret', 0, rowY(active))
  opacity('caret', !rows[active] && (!comment || addComment === 1) ? 0.6 + 0.4 * cos(t * 6) : 0)
  pose('focus', 0, rowY(active), 0, 1, comment ? 0.82 : 1)
  opacity('focus', comment ? addComment : 1)
  for (let i = 0; i < 6; i++) {
    const line = $('line' + i),
      src = rows[i] || ''
    if (line.dataset.source !== src) {
      line.innerHTML = highlight(src)
      line.dataset.source = src
    }
    attr('num' + i, 'fill', active === i ? mint : '#8da9b7')
    pose('row' + i, 0, rowY(i))
    opacity('row' + i, comment ? (i ? 1 : addComment) : challenge ? (i < 2 ? 1 : 0) : count - i)
    // Draw attention to assignment without moving the text.
    const eq = line.querySelector('g:nth-child(2) text')
    if (eq?.textContent === '=') eq.setAttribute('fill', f >= vr.eq && f < vr.put ? gold : '#94a3b8')
  }
  label('result', output)
  label('amount', counted && !err ? total : '')
  attr('result', 'fill', err ? '#f87171' : white)
  pose('quotes', 264, 165)
  opacity('quotes', span(pr.quote, vars - 15, 10))
  const hop = progress(de.skip, 24)
  opacity('hop', span(de.skip - 5, de.skip + 39, 7))
  const a = clamp(hop / 0.72),
    b = clamp((hop - 0.72) / 0.28)
  pose(
    'dot',
    553 - 354 * a - 67 * a * a - 76 * b + 42 * b * b,
    147 - 148 * a + 132 * a * a + 24 * b + 62 * b * b,
  )

  let trail = ''
  function flight(start, duration, from, via, to, value = '') {
    const u = progress(start, duration)
    if (!u || u === 1) return
    const point = (q) => from.map((v, i) => v * (1 - q) ** 2 + 2 * via[i] * q * (1 - q) + to[i] * q * q)
    const [x, y] = point(u)
    const w = value.length > 2 ? 158 : 74
    trail += fade(
      Math.min(1, u * 6, (1 - u) * 8),
      repeat(12, (i) =>
        e(...point(Math.max(0, u - i * 0.014)), 11 - i * 0.85, 11 - i * 0.85, '#ffbf4775'),
      ) +
        at(
          x,
          y,
          value
            ? r(-w / 2, -25, w, 50, 24, ink, gold, 3) + txt(0, 0, value, 29, gold, '', true)
            : e(0, 0, 20, 20, '#ffce5466') +
                p('M0 -19Q2 -2 18 0Q2 2 0 19Q-2 2 -18 0Q-2 -2 0 -19', white, '#efa027', 2),
        ),
    )
  }
  flight(pr.run, 19, [731, sy + 53], [952, 124], [1205, 209])
  ;['"菠萝包"', '10', '6'].forEach((v, i) =>
    flight(
      vr.put + i * 24,
      21,
      [i ? 415 : 454, sy + rowY(i)],
      [810, sy + rowY(i) - 60],
      [
        [1028, 727],
        [1285, 726],
        [1371, 363],
      ][i],
      v,
    ),
  )
  for (const [start, finish] of [
    [ca.run, ca.result],
    [ca.rerun, ca.result72],
  ]) {
    flight(start, finish - start, [1308, 726], [1448, 717], [1580, 529])
    flight(start + 4, finish - start - 4, [1371, 363], [1557, 336], [1580, 529])
  }
  $('trail').innerHTML = trail
  label('sub', chunks.find((c) => f >= c.startFrame && f < c.endFrame)?.text || '')
  $('scrubber').value = Math.round(f)
  $('clock').value = fmtTime(t) + ' / ' + fmtTime(TOTAL_SEC)
}
const TOTAL_FRAMES = score.totalFrames - 1
const TOTAL_SEC = score.totalSeconds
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

const draw = () => render(Math.min(TOTAL_FRAMES, audio.currentTime * score.fps))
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
  render(Math.min(TOTAL_FRAMES, Math.max(0, Math.round(t * score.fps))))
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
    const t = Number(ev.target.value) / score.fps
    audio.currentTime = t
    render(Math.min(TOTAL_FRAMES, Math.max(0, Math.round(t * score.fps))))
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
