import { create } from 'zustand';
import { LANGUAGES, languageForCountry, type Language } from '../i18n/languages';

const STORAGE_KEY = 'portfolio-language';

function isLanguage(value: string | null | undefined): value is Language {
  return !!value && value in LANGUAGES;
}

/** localStorage dapat melempar error saat penyimpanan diblokir browser. */
function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Pilihan tersimpan, lalu negara (dari netlify/edge-functions/country.ts), lalu bahasa browser, lalu Inggris. */
function detectLanguage(): Language {
  const saved = readSaved();
  if (isLanguage(saved)) return saved;
  return (
    languageForCountry(document.documentElement.dataset.country) ??
    navigator.languages.map((tag) => tag.split('-')[0]).find(isLanguage) ??
    'en'
  );
}

function applyToDocument(language: Language) {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
  document.documentElement.dir = LANGUAGES[language].dir;
}

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: detectLanguage(),
  setLanguage: (language) => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Pilihan tetap berlaku untuk kunjungan ini.
    }
    applyToDocument(language);
    set({ language });
  },
}));

applyToDocument(useLanguageStore.getState().language);

export const useLanguage = () => useLanguageStore((state) => state.language);
