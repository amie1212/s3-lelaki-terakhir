const TONES = ['tone-0', 'tone-1', 'tone-2', 'tone-3', 'tone-4']

export function getAvatarTone(seed = '') {
  const str = String(seed || 'C')
  let hash = 0
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  return TONES[hash % TONES.length]
}
