import { az } from '../locales/az'
import { en } from '../locales/en'
import { ru } from '../locales/ru'
import type { Lang } from './current'

export const translations = { az, en, ru }

export type Language = Lang
export const LANGS: Language[] = ['az', 'en', 'ru']
export const defaultLanguage: Language = 'az'
