export const slug = (name: string) => name.toLowerCase().replaceAll(' ', '-')
const icons: Record<string, string> = JSON.parse(
  document.getElementById('offline-icons')?.textContent || '{}',
)
export function itemIcon(name: string, folder: 'beequips' | 'waxes' = 'beequips') {
  const key = slug(name)
  return icons[key] || './' + folder + '/' + key + (key === 'lump-of-coal' ? '.png' : '.webp')
}
