import { az } from '../locales/az'

export const translations = {
  az,
}

export type Language = keyof typeof translations
export const defaultLanguage: Language = 'az'
