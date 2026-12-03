// Omnix website. No trackers, no cookies, no requests to other sites.

// ── Set these before publishing ────────────────────────────────────────────
// The download: a GitHub Release asset named Omnix.dmg always works with "latest".
const DOWNLOAD_URL = 'https://github.com/ishankpujari/omnix-website/releases/latest/download/Omnix.dmg'
const VERSION = '0.4.3 beta'
// ───────────────────────────────────────────────────────────────────────────

const ready = !DOWNLOAD_URL.includes('YOUR-GITHUB-USERNAME')
for (const link of document.querySelectorAll('[data-download]')) {
  // Until the download is set up, the buttons lead to the install steps instead.
  if (ready) { link.href = DOWNLOAD_URL; link.setAttribute('download', '') }
}
for (const label of document.querySelectorAll('[data-version]')) label.textContent = `Version ${VERSION}`

// The app picture shows a few examples in turn: questions, Storage and Clean up, with the
// sidebar following along.
const convos = [...document.querySelectorAll('[data-convo]')]
const tabs = [...document.querySelectorAll('.mini-link[data-tab]')]
const input = document.querySelector('[data-input]')
// The order the app shows things in: Storage and where the space is first, then Ask (starting
// with its example questions, and a chart), an agent, then Clean up.
const names = ['storage', 'map', 'examples', 'lease', 'chart', 'agent', 'noticed', 'rent', 'picture', 'cleanup', 'plan', 'checklist']
const order = names.map((name) => convos.findIndex((convo) => convo.dataset.name === name)).filter((index) => index >= 0)
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
function show(convo) {
  const tab = convo.dataset.tab || 'ask'
  for (const link of tabs) link.classList.toggle('on', link.dataset.tab === tab)
  if (input) input.hidden = tab !== 'ask'
}
// Start where the app starts: on Storage.
for (const convo of convos) convo.hidden = convo !== convos[order[0]]
if (convos[order[0]]) show(convos[order[0]])
if (convos.length > 1 && !calm) {
  let step = 0
  setInterval(() => {
    if (document.hidden) return
    convos[order[step]].hidden = true
    step = (step + 1) % order.length
    const next = convos[order[step]]
    next.classList.add('enter')
    next.hidden = false
    show(next)
  }, 5200)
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
