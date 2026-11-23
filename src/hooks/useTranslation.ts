import { translations } from '../i18n'
import { useLang } from '../context/LanguageContext'

/** Cari dilin mətnləri (AZ / EN / RU). Dil naviqasiyadakı dil seçicisindən dəyişir. */
const useTranslation = () => translations[useLang().lang]

export default useTranslation
