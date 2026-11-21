import { defaultLanguage, translations, type Language } from '../i18n'

/**
 * Cari dilin mətnlərini qaytarır. Hazırda yalnız AZ var;
 * yeni dil əlavə olunanda dili burada (məs. URL-dən) seçmək kifayətdir.
 */
const useTranslation = (lang: Language = defaultLanguage) => translations[lang] ?? translations[defaultLanguage]

export default useTranslation
