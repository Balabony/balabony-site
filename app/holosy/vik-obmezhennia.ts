// Віковий рейтинг творів: 0+, 6+, 12+, 16+, 18+. Ключ — slug історії.
// Для творів без запису в цьому списку значок не показуємо (або 18+, якщо в базі стоїть is_adult).
export type VikRating = '0+' | '6+' | '12+' | '16+' | '18+'

export const VIK_ZA_SLUG: Record<string, VikRating> = {
  'zaichyk-iakyi-zbyrav-tyshu': '0+',
  'malenka-khaziaika-i-kukhlyk-moloka': '0+',
  'yak-my-z-roneyu-upiymaly-pryvyda': '6+',
  'mykyta-i-zabutyi-stavok': '6+',
  'zirka-rizdvianoho-dyva': '6+',
  'mriyi-zdijsnyuyutsya': '12+',
  'zimova-kazka': '16+',
  'den-sekondu': '16+',
  'snovida': '16+',
  'vidma-vidma': '16+',
  'dim-nomer-odyn': '18+',
  'khmarynka': '0+',
  'likhtaryk': '0+',
  'lisova-pryhoda-pesyka-fitka': '0+',
  'prigodi-mili-ta-pana-kota': '0+',
  'prodav-druzhka2': '6+',
}

export function vikDlyaSlug(slug: string, isAdult?: boolean | null): VikRating | undefined {
  return VIK_ZA_SLUG[slug] ?? (isAdult ? '18+' : undefined)
}

export const VIK_KOLIR: Record<VikRating, string> = {
  '0+': '#1f7655',
  '6+': '#1f7655',
  '12+': '#8f6310',
  '16+': '#b5571f',
  '18+': '#9b1b1e',
}
