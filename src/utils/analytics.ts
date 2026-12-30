// Only send a known route, never the raw URL, search text or Analyzer data.
export function trackPage(page: string) {
  const code = import.meta.env.VITE_GOATCOUNTER_CODE
  if (
    !code ||
    !/^[a-z0-9][a-z0-9-]*$/i.test(code) ||
    location.origin !== 'https://its-nfx.github.io' ||
    !location.pathname.startsWith('/WaxLab/') ||
    navigator.doNotTrack === '1'
  )
    return

  const url = new URL(`https://${code}.goatcounter.com/count`)
  url.searchParams.set('p', '/WaxLab/' + page)
  url.searchParams.set('t', page || 'WaxLab')
  const pixel = new Image()
  pixel.referrerPolicy = 'no-referrer'
  pixel.src = url.href
}
