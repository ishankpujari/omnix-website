// Omnix website. No trackers, no cookies, no requests to other sites.

// ── Set these before publishing ────────────────────────────────────────────
// The download: a GitHub Release asset named Omnix.dmg always works with "latest".
const DOWNLOAD_URL = 'https://github.com/ishankpujari/omnix-website/releases/latest/download/Omnix.dmg'
const VERSION = '0.4.5 beta'
// ───────────────────────────────────────────────────────────────────────────

const ready = !DOWNLOAD_URL.includes('YOUR-GITHUB-USERNAME')
for (const link of document.querySelectorAll('[data-download]')) {
  // Until the download is set up, the buttons lead to the install steps instead.
  if (ready) { link.href = DOWNLOAD_URL; link.setAttribute('download', '') }
}
for (const label of document.querySelectorAll('[data-version]')) label.textContent = `Version ${VERSION}`

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Keep the selected example still while someone reads the evidence.
const example = document.querySelector('#example')
if (example) {
  const labels = {
    lease: 'Find a lease date', noticed: 'Review deadlines', storage: 'Check disk usage',
    cleanup: 'Preview cleanup', agent: 'Automate bill reminders', picture: 'Find a photo',
    rent: 'Add up rent payments', map: 'Explore a storage map', chart: 'Chart disk usage',
    plan: 'Find a work permit', checklist: 'Review a checklist', examples: 'Explore Ask',
  }
  const panel = document.querySelector('#example-window')
  const views = [...panel.querySelectorAll('[data-convo]')]
  for (const [key, label] of Object.entries(labels)) {
    if (views.some(view => view.dataset.name === key)) example.add(new Option(label, key))
  }
  function showExample() {
    const current = views.find(view => view.dataset.name === example.value)
    if (!current) return
    for (const view of views) view.hidden = view !== current
    for (const tab of panel.querySelectorAll('.mini-link[data-tab]')) {
      tab.classList.toggle('on', tab.dataset.tab === current.dataset.tab)
    }
    panel.querySelector('[data-input]').hidden = current.dataset.tab !== 'ask'
    panel.setAttribute('aria-label', current.textContent.trim().replace(/\s+/g, ' '))
  }
  example.addEventListener('change', showExample)
  document.querySelector('[data-next]').addEventListener('click', () => {
    example.selectedIndex = (example.selectedIndex + 1) % example.length
    showExample()
  })
  showExample()
  example.closest('.demo-controls').hidden = false
}

// The headline types itself out, once, after the opening (or straight away on later visits).
function typeHeadline() {
  const heading = document.querySelector('h1.typed')
  if (!heading) return
  const text = heading.dataset.type
  const shown = heading.querySelector('.typed-text')
  document.documentElement.classList.remove('type-pending')
  if (calm) { shown.textContent = text; heading.classList.add('typed-done'); return }
  shown.textContent = ''
  let at = 0
  const next = () => {
    at += 1
    shown.textContent = text.slice(0, at)
    if (at >= text.length) { heading.classList.add('typed-done'); return }
    const said = text[at - 1]
    setTimeout(next, said === ',' ? 260 : said === ' ' ? 70 : 34 + Math.random() * 30)
  }
  setTimeout(next, 250)
}

// The opening, as the app opens: small in the middle of the top bar, on every visit. Once the logo
// has formed it slides into the corner, and the name and slogan appear. It plays while the page
// is in view (pausing when the tab is hidden). The headline types meanwhile.
typeHeadline()
const intro = document.querySelector('.nav-intro')
if (intro && document.documentElement.classList.contains('logo-intro')) {
  let ended = false
  const arrive = () => {
    if (ended) return
    ended = true
    const mark = document.querySelector('.logo picture img') || document.querySelector('.logo img')
    const from = intro.getBoundingClientRect()
    const to = mark ? mark.getBoundingClientRect() : from
    intro.classList.add('sliding')
    intro.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`
    // Landed: the corner's own logo takes its place in the same frame.
    let landed = false
    const land = () => {
      if (landed) return
      landed = true
      document.documentElement.classList.remove('logo-intro')
      intro.remove()
    }
    intro.addEventListener('transitionend', land, { once: true })
    setTimeout(land, 1000)
  }
  const play = () => { if (document.visibilityState === 'visible') intro.classList.add('playing'); else intro.classList.remove('playing') }
  // Starts once the pictures and the letters' font are ready, so every step is seen.
  const waits = [...intro.querySelectorAll('img')].map((image) => image.decode ? image.decode().catch(() => {}) : Promise.resolve())
  if (document.fonts && document.fonts.load) waits.push(document.fonts.load("600 11px 'OmniX Wordmark'", 'Omni').catch(() => {}))
  Promise.all(waits).then(() => { play(); document.addEventListener('visibilitychange', play) })
  intro.querySelector('.intro-eye').addEventListener('animationend', () => setTimeout(arrive, 500))
  // The same end by the clock, counting only time the page was in view (the animation is 5
  // seconds), in case a browser doesn't report the animation's end.
  let seen = 0
  const tick = setInterval(() => {
    if (ended) { clearInterval(tick); return }
    if (intro.classList.contains('playing')) seen += 100
    if (seen >= 5500) { clearInterval(tick); arrive() }
  }, 100)
}

// Day and night: the Mac's own setting, unless the switch in the top bar was used.
const toggle = document.querySelector('[data-theme-toggle]')
if (toggle) toggle.addEventListener('click', () => {
  const root = document.documentElement
  const dark = root.dataset.theme ? root.dataset.theme === 'night' : matchMedia('(prefers-color-scheme: dark)').matches
  root.dataset.theme = dark ? 'day' : 'night'
  try { localStorage.setItem('omnix-theme', root.dataset.theme) } catch (error) {}
})

// The logo drawn in characters: its shape (sampled from the logo) as a solid with some depth,
// turned in 3D and drawn on a grid of letters, nearer parts in denser ones. It turns slowly on its
// own and follows a drag; it rests when the page can't be seen, and stands still for anyone who
// asks for less motion.
const LOGO = {"cols":96,"rows":75,"runs":[[18,24,84,12],[20,24,81,14],[22,24,80,15],[23,24,78,16],[41,7,77,8,88,5],[43,6,76,7,88,5],[44,6,76,5,87,5],[45,6,75,5,86,5],[46,5,74,5,86,5],[47,5,73,5,85,5],[48,5,73,5,84,5],[48,5,72,5,84,5],[49,5,72,5,83,5],[50,5,71,5,82,5],[50,5,70,5,82,5],[51,5,70,5,81,5],[52,5,69,5,80,5],[52,5,68,5,80,5],[53,5,68,5,79,5],[54,5,67,5,78,5],[54,5,66,5,78,5],[22,15,55,5,66,5,77,5],[19,22,56,5,65,5,76,5],[16,28,56,5,64,5,76,5],[14,32,57,3,64,5,75,5],[12,12,36,12,58,1,63,5,74,5],[10,10,40,9,62,5,74,5],[9,8,42,9,62,5,73,5],[8,7,44,8,61,5,72,5],[6,7,46,7,61,5,72,5],[5,7,48,7,60,5,71,5],[4,7,49,6,59,5,70,5],[3,6,50,5,59,5,69,6],[3,5,52,2,58,5,69,5],[2,5,29,1,57,5,68,5],[1,5,29,1,57,5,67,6],[0,6,28,3,56,5,67,5],[0,5,26,7,55,5,66,5],[0,6,28,3,54,6,67,5],[1,5,29,1,54,5,67,5],[2,5,29,1,53,5,68,5],[3,5,52,5,69,5],[3,6,50,7,69,5],[4,7,49,7,62,2,70,5],[5,7,48,7,61,4,71,5],[6,7,46,8,61,4,71,5],[8,7,45,7,60,6,72,5],[9,8,42,9,59,8,73,5],[10,10,40,10,59,8,73,5],[12,12,36,12,58,10,74,5],[14,32,57,5,64,5,75,5],[16,28,57,5,64,5,75,5],[18,23,56,5,65,5,76,5],[22,16,55,5,66,5,77,5],[55,5,66,5,77,5],[54,5,67,5,78,5],[53,5,68,5,79,5],[53,5,68,5,79,5],[52,5,69,5,80,5],[51,5,70,5,81,5],[51,5,70,5,81,5],[50,5,71,5,82,5],[49,5,72,5,83,5],[49,5,72,5,83,5],[48,5,73,5,84,5],[47,5,74,5,85,5],[46,6,74,5,85,5],[46,5,75,5,86,5],[44,6,76,5,87,5],[43,6,76,7,87,5],[41,7,77,8,88,5],[23,24,78,16],[22,24,80,14],[20,24,81,14],[19,23,83,13]]}
const canvas = document.querySelector('[data-ascii]')
if (canvas) {
  const points = []
  const depth = 5
  LOGO.runs.forEach((runs, y) => {
    for (let at = 0; at < runs.length; at += 2) for (let x = runs[at]; x < runs[at] + runs[at + 1]; x += 1) {
      for (let z = -depth; z <= depth; z += 1) {
        // The front and back faces everywhere; the sides only along the outline.
        const edge = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => !filled(x + dx, y + dy))
        if (Math.abs(z) === depth || edge) points.push([x - LOGO.cols / 2, y - LOGO.rows / 2, z])
      }
    }
  })
  function filled(x, y) {
    const runs = LOGO.runs[y]
    if (!runs) return false
    for (let at = 0; at < runs.length; at += 2) if (x >= runs[at] && x < runs[at] + runs[at + 1]) return true
    return false
  }
  const RAMP = ' .:-=+*#%@'
  const context = canvas.getContext('2d')
  let cols = 0, rows = 0, cell = 0, ratio = 1
  function size() {
    ratio = window.devicePixelRatio || 1
    const box = canvas.getBoundingClientRect()
    canvas.width = Math.round(box.width * ratio)
    canvas.height = Math.round(box.height * ratio)
    cell = Math.max(7, Math.round(box.width / 92)) * ratio
    cols = Math.floor(canvas.width / (cell * 0.6))
    rows = Math.floor(canvas.height / cell)
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let angle = -0.45, tilt = 0.12, phase = -0.6, dragging = null, visible = true
  function draw() {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--ascii').trim() || '#5e8a26'
    const near = new Float32Array(cols * rows).fill(-1e9)
    const cos = Math.cos(angle), sin = Math.sin(angle), ct = Math.cos(tilt), st = Math.sin(tilt)
    const scale = Math.min(cols / (LOGO.cols * 1.15), (rows * 1.65) / (LOGO.rows * 1.15))
    for (const [x, y, z] of points) {
      // Turn around the upright axis, then tip a little toward the viewer.
      const rx = x * cos + z * sin
      const rz = -x * sin + z * cos
      const ry = y * ct - rz * st
      const fz = y * st + rz * ct
      const perspective = 90 / (90 - fz)
      const col = Math.round(cols / 2 + rx * scale * perspective)
      const row = Math.round(rows / 2 + (ry * scale * perspective) / 1.65)
      if (col < 0 || row < 0 || col >= cols || row >= rows) continue
      const index = row * cols + col
      if (fz > near[index]) near[index] = fz
    }
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = color
    context.font = `${cell}px ui-monospace, "SF Mono", Menlo, monospace`
    context.textBaseline = 'top'
    for (let row = 0; row < rows; row += 1) for (let col = 0; col < cols; col += 1) {
      const z = near[row * cols + col]
      if (z < -1e8) continue
      const shade = Math.max(1, Math.min(RAMP.length - 1, Math.round(((z + LOGO.cols / 2) / LOGO.cols) * (RAMP.length - 2)) + 1))
      context.fillText(RAMP[shade], col * cell * 0.6, row * cell)
    }
  }
  function frame() {
    if (visible && !document.hidden) {
      // A slow sway from side to side (a full turn would show the logo mirrored), eased back after a drag.
      if (!dragging && !calm.matches) { phase += 0.006; angle += (0.75 * Math.sin(phase) - angle) * 0.03; tilt += (0.12 - tilt) * 0.03 }
      draw()
    }
    if (!calm.matches || dragging) requestAnimationFrame(frame)
  }
  canvas.addEventListener('pointerdown', (event) => { dragging = { x: event.clientX, y: event.clientY, angle, tilt }; canvas.setPointerCapture(event.pointerId); if (calm.matches) requestAnimationFrame(frame) })
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return
    angle = dragging.angle + (event.clientX - dragging.x) * 0.01
    tilt = Math.max(-0.6, Math.min(0.6, dragging.tilt + (event.clientY - dragging.y) * 0.006))
    if (calm.matches) draw()
  })
  const release = () => { dragging = null }
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting }).observe(canvas)
  window.addEventListener('resize', () => { size(); draw() })
  if (toggle) toggle.addEventListener('click', () => requestAnimationFrame(draw))
  size()
  draw()
  requestAnimationFrame(frame)
}
