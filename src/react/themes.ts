export type Texture = 'waves' | 'leaves' | 'dunes' | 'stars' | 'none'

export interface CardTheme {
  name: string
  cardFrom: string
  cardTo: string
  ink: string
  accent: string
  texture: Texture
}

export type ThemeName = 'ipanema' | 'tropical' | 'cerrado' | 'noite'

export const themes: Record<ThemeName, CardTheme> = {
  // Mar de Ipanema com o calçadão de ondas por cima.
  ipanema: { name: 'ipanema', cardFrom: '#0077B6', cardTo: '#023E7D', ink: '#FFFFFF', accent: '#90E0EF', texture: 'waves' },
  tropical: { name: 'tropical', cardFrom: '#007A3D', cardTo: '#00492A', ink: '#FFFFFF', accent: '#FFDF00', texture: 'leaves' },
  cerrado: { name: 'cerrado', cardFrom: '#B5541C', cardTo: '#6B2D0C', ink: '#FFFFFF', accent: '#F2C14E', texture: 'dunes' },
  noite: { name: 'noite', cardFrom: '#1B1F3B', cardTo: '#05060F', ink: '#F5F5F7', accent: '#8EA8FF', texture: 'stars' },
}

/** Builds a theme from partial values, starting from `base` (default: ipanema). */
export function createTheme(theme: Partial<CardTheme>, base: CardTheme = themes.ipanema): CardTheme {
  return { ...base, name: 'custom', ...theme }
}
