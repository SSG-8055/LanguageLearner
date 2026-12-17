export type Language = {
  code: string;
  name: string;
  native: string;
  flag: string;
  speech: string; // BCP-47 tag used for text-to-speech and speech recognition
  rtl?: boolean;
  script: string;
  speakers: string; // total speakers (approx)
  difficulty: 1 | 2 | 3 | 4 | 5;
  family: string;
  color: string; // gradient for cards
  fact: string;
  hello: string;
};

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", native: "English", flag: "🇬🇧", speech: "en-US", script: "Latin", speakers: "1.5B", difficulty: 2, family: "Germanic", color: "from-sky-500 to-indigo-600", fact: "English borrows words from over 350 other languages.", hello: "Hello" },
  { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸", speech: "es-ES", script: "Latin", speakers: "560M", difficulty: 1, family: "Romance", color: "from-amber-400 to-red-600", fact: "Spanish is the official language of 20 countries.", hello: "Hola" },
  { code: "fr", name: "French", native: "Français", flag: "🇫🇷", speech: "fr-FR", script: "Latin", speakers: "320M", difficulty: 2, family: "Romance", color: "from-blue-500 to-rose-500", fact: "French is spoken on five continents.", hello: "Bonjour" },
  { code: "de", name: "German", native: "Deutsch", flag: "🇩🇪", speech: "de-DE", script: "Latin", speakers: "135M", difficulty: 3, family: "Germanic", color: "from-zinc-700 to-amber-500", fact: "Every German noun starts with a capital letter.", hello: "Hallo" },
  { code: "it", name: "Italian", native: "Italiano", flag: "🇮🇹", speech: "it-IT", script: "Latin", speakers: "85M", difficulty: 1, family: "Romance", color: "from-emerald-500 to-red-500", fact: "Italian is the language of music: piano, forte and allegro are Italian.", hello: "Ciao" },
  { code: "pt", name: "Portuguese", native: "Português", flag: "🇧🇷", speech: "pt-BR", script: "Latin", speakers: "265M", difficulty: 2, family: "Romance", color: "from-green-500 to-yellow-400", fact: "More people speak Portuguese in Brazil than in Portugal.", hello: "Olá" },
  { code: "ja", name: "Japanese", native: "日本語", flag: "🇯🇵", speech: "ja-JP", script: "Kana & Kanji", speakers: "125M", difficulty: 5, family: "Japonic", color: "from-rose-400 to-red-600", fact: "Japanese uses three writing systems at once.", hello: "こんにちは" },
  { code: "ko", name: "Korean", native: "한국어", flag: "🇰🇷", speech: "ko-KR", script: "Hangul", speakers: "82M", difficulty: 4, family: "Koreanic", color: "from-sky-400 to-fuchsia-600", fact: "Hangul was invented in 1443 so everyone could learn to read.", hello: "안녕하세요" },
  { code: "zh", name: "Chinese (Mandarin)", native: "中文", flag: "🇨🇳", speech: "zh-CN", script: "Hanzi", speakers: "1.1B", difficulty: 5, family: "Sino-Tibetan", color: "from-red-500 to-yellow-500", fact: "Mandarin has four tones that change a word's meaning.", hello: "你好" },
  { code: "yue", name: "Cantonese", native: "粵語", flag: "🇭🇰", speech: "zh-HK", script: "Hanzi", speakers: "85M", difficulty: 5, family: "Sino-Tibetan", color: "from-red-600 to-pink-500", fact: "Cantonese keeps six to nine tones.", hello: "你好" },
  { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳", speech: "hi-IN", script: "Devanagari", speakers: "610M", difficulty: 3, family: "Indo-Aryan", color: "from-orange-500 to-green-600", fact: "Hindi is written exactly the way it is pronounced.", hello: "नमस्ते" },
  { code: "ar", name: "Arabic", native: "العربية", flag: "🇸🇦", speech: "ar-SA", rtl: true, script: "Arabic", speakers: "380M", difficulty: 5, family: "Semitic", color: "from-emerald-600 to-teal-400", fact: "Arabic is written right to left and letters change shape by position.", hello: "مرحبا" },
  { code: "ru", name: "Russian", native: "Русский", flag: "🇷🇺", speech: "ru-RU", script: "Cyrillic", speakers: "255M", difficulty: 4, family: "Slavic", color: "from-blue-600 to-red-500", fact: "Russian has no word for 'the' or 'a'.", hello: "Привет" },
  { code: "tr", name: "Turkish", native: "Türkçe", flag: "🇹🇷", speech: "tr-TR", script: "Latin", speakers: "90M", difficulty: 3, family: "Turkic", color: "from-red-600 to-rose-400", fact: "Turkish builds long words by stacking suffixes.", hello: "Merhaba" },
  { code: "nl", name: "Dutch", native: "Nederlands", flag: "🇳🇱", speech: "nl-NL", script: "Latin", speakers: "30M", difficulty: 2, family: "Germanic", color: "from-orange-500 to-blue-600", fact: "Dutch is the closest major language to English.", hello: "Hallo" },
  { code: "sv", name: "Swedish", native: "Svenska", flag: "🇸🇪", speech: "sv-SE", script: "Latin", speakers: "13M", difficulty: 2, family: "Germanic", color: "from-blue-500 to-yellow-400", fact: "Swedish is a sing-song language with pitch accent.", hello: "Hej" },
  { code: "no", name: "Norwegian", native: "Norsk", flag: "🇳🇴", speech: "nb-NO", script: "Latin", speakers: "5M", difficulty: 1, family: "Germanic", color: "from-red-500 to-blue-700", fact: "Norwegian has two official written forms.", hello: "Hei" },
  { code: "da", name: "Danish", native: "Dansk", flag: "🇩🇰", speech: "da-DK", script: "Latin", speakers: "6M", difficulty: 2, family: "Germanic", color: "from-red-600 to-red-400", fact: "Danish has around 40 distinct vowel sounds.", hello: "Hej" },
  { code: "fi", name: "Finnish", native: "Suomi", flag: "🇫🇮", speech: "fi-FI", script: "Latin", speakers: "5.8M", difficulty: 4, family: "Uralic", color: "from-sky-500 to-blue-800", fact: "Finnish has 15 grammatical cases.", hello: "Hei" },
  { code: "pl", name: "Polish", native: "Polski", flag: "🇵🇱", speech: "pl-PL", script: "Latin", speakers: "45M", difficulty: 4, family: "Slavic", color: "from-rose-500 to-red-700", fact: "Polish tongue twisters are world famous.", hello: "Cześć" },
  { code: "uk", name: "Ukrainian", native: "Українська", flag: "🇺🇦", speech: "uk-UA", script: "Cyrillic", speakers: "40M", difficulty: 4, family: "Slavic", color: "from-sky-500 to-yellow-400", fact: "Ukrainian is often called one of the most melodic languages.", hello: "Привіт" },
  { code: "cs", name: "Czech", native: "Čeština", flag: "🇨🇿", speech: "cs-CZ", script: "Latin", speakers: "11M", difficulty: 4, family: "Slavic", color: "from-blue-700 to-red-500", fact: "Czech has words with no vowels, like 'vlk' (wolf).", hello: "Ahoj" },
  { code: "ro", name: "Romanian", native: "Română", flag: "🇷🇴", speech: "ro-RO", script: "Latin", speakers: "24M", difficulty: 2, family: "Romance", color: "from-blue-600 to-yellow-400", fact: "Romanian is the closest living language to Latin grammar.", hello: "Salut" },
  { code: "hu", name: "Hungarian", native: "Magyar", flag: "🇭🇺", speech: "hu-HU", script: "Latin", speakers: "13M", difficulty: 5, family: "Uralic", color: "from-red-500 to-green-600", fact: "Hungarian has 18 grammatical cases.", hello: "Szia" },
  { code: "el", name: "Greek", native: "Ελληνικά", flag: "🇬🇷", speech: "el-GR", script: "Greek", speakers: "13M", difficulty: 4, family: "Hellenic", color: "from-sky-400 to-blue-700", fact: "Greek has been written for over 3,400 years.", hello: "Γεια σου" },
  { code: "he", name: "Hebrew", native: "עברית", flag: "🇮🇱", speech: "he-IL", rtl: true, script: "Hebrew", speakers: "9M", difficulty: 4, family: "Semitic", color: "from-blue-500 to-sky-300", fact: "Hebrew is the only language revived from liturgical use to daily life.", hello: "שלום" },
  { code: "fa", name: "Persian", native: "فارسی", flag: "🇮🇷", speech: "fa-IR", rtl: true, script: "Perso-Arabic", speakers: "110M", difficulty: 3, family: "Iranian", color: "from-emerald-500 to-red-500", fact: "Persian has no grammatical gender.", hello: "سلام" },
  { code: "ur", name: "Urdu", native: "اردو", flag: "🇵🇰", speech: "ur-PK", rtl: true, script: "Nastaliq", speakers: "230M", difficulty: 3, family: "Indo-Aryan", color: "from-green-700 to-emerald-400", fact: "Spoken Urdu and Hindi are mutually understandable.", hello: "السلام علیکم" },
  { code: "bn", name: "Bengali", native: "বাংলা", flag: "🇧🇩", speech: "bn-IN", script: "Bengali", speakers: "270M", difficulty: 3, family: "Indo-Aryan", color: "from-green-600 to-red-500", fact: "Bengali is the 7th most spoken language in the world.", hello: "নমস্কার" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳", speech: "pa-IN", script: "Gurmukhi", speakers: "150M", difficulty: 3, family: "Indo-Aryan", color: "from-amber-500 to-orange-600", fact: "Punjabi is a tonal Indo-European language.", hello: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ" },
  { code: "ta", name: "Tamil", native: "தமிழ்", flag: "🇮🇳", speech: "ta-IN", script: "Tamil", speakers: "85M", difficulty: 4, family: "Dravidian", color: "from-red-500 to-amber-500", fact: "Tamil is one of the oldest living classical languages.", hello: "வணக்கம்" },
  { code: "te", name: "Telugu", native: "తెలుగు", flag: "🇮🇳", speech: "te-IN", script: "Telugu", speakers: "95M", difficulty: 4, family: "Dravidian", color: "from-yellow-500 to-rose-500", fact: "Telugu is called the 'Italian of the East' because words end in vowels.", hello: "నమస్కారం" },
  { code: "mr", name: "Marathi", native: "मराठी", flag: "🇮🇳", speech: "mr-IN", script: "Devanagari", speakers: "99M", difficulty: 3, family: "Indo-Aryan", color: "from-orange-500 to-amber-400", fact: "Marathi literature goes back over 1,000 years.", hello: "नमस्कार" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", flag: "🇮🇳", speech: "gu-IN", script: "Gujarati", speakers: "60M", difficulty: 3, family: "Indo-Aryan", color: "from-orange-400 to-pink-500", fact: "Gujarati script has no horizontal top line, unlike Hindi.", hello: "નમસ્તે" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳", speech: "kn-IN", script: "Kannada", speakers: "60M", difficulty: 4, family: "Dravidian", color: "from-yellow-400 to-red-600", fact: "Kannada has inscriptions from the 5th century.", hello: "ನಮಸ್ಕಾರ" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", flag: "🇮🇳", speech: "ml-IN", script: "Malayalam", speakers: "38M", difficulty: 4, family: "Dravidian", color: "from-emerald-500 to-yellow-400", fact: "'Malayalam' is a palindrome in English letters.", hello: "നമസ്കാരം" },
  { code: "ne", name: "Nepali", native: "नेपाली", flag: "🇳🇵", speech: "ne-NP", script: "Devanagari", speakers: "32M", difficulty: 3, family: "Indo-Aryan", color: "from-red-600 to-blue-700", fact: "Nepali shares the Devanagari script with Hindi.", hello: "नमस्ते" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳", speech: "vi-VN", script: "Latin", speakers: "86M", difficulty: 4, family: "Austroasiatic", color: "from-red-500 to-yellow-400", fact: "Vietnamese has six tones written with accent marks.", hello: "Xin chào" },
  { code: "th", name: "Thai", native: "ไทย", flag: "🇹🇭", speech: "th-TH", script: "Thai", speakers: "61M", difficulty: 4, family: "Kra-Dai", color: "from-blue-700 to-red-500", fact: "Thai writes words without spaces between them.", hello: "สวัสดี" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩", speech: "id-ID", script: "Latin", speakers: "200M", difficulty: 1, family: "Austronesian", color: "from-red-500 to-rose-300", fact: "Indonesian has no verb conjugations for tense.", hello: "Halo" },
  { code: "ms", name: "Malay", native: "Bahasa Melayu", flag: "🇲🇾", speech: "ms-MY", script: "Latin", speakers: "80M", difficulty: 1, family: "Austronesian", color: "from-blue-700 to-yellow-400", fact: "Malay plurals are often made by doubling a word: buku-buku.", hello: "Helo" },
  { code: "tl", name: "Filipino", native: "Tagalog", flag: "🇵🇭", speech: "fil-PH", script: "Latin", speakers: "83M", difficulty: 2, family: "Austronesian", color: "from-blue-600 to-red-500", fact: "Filipino mixes freely with English in daily 'Taglish'.", hello: "Kumusta" },
  { code: "sw", name: "Swahili", native: "Kiswahili", flag: "🇰🇪", speech: "sw-KE", script: "Latin", speakers: "200M", difficulty: 2, family: "Bantu", color: "from-green-600 to-zinc-800", fact: "'Hakuna matata' really means 'no worries' in Swahili.", hello: "Jambo" },
  { code: "zu", name: "Zulu", native: "isiZulu", flag: "🇿🇦", speech: "zu-ZA", script: "Latin", speakers: "28M", difficulty: 3, family: "Bantu", color: "from-green-600 to-yellow-400", fact: "Zulu uses click consonants written c, q and x.", hello: "Sawubona" },
  { code: "yo", name: "Yoruba", native: "Yorùbá", flag: "🇳🇬", speech: "yo-NG", script: "Latin", speakers: "45M", difficulty: 3, family: "Niger-Congo", color: "from-green-600 to-emerald-300", fact: "Yoruba is a tonal language with three tones.", hello: "Ẹ n lẹ" },
  { code: "ca", name: "Catalan", native: "Català", flag: "🏴", speech: "ca-ES", script: "Latin", speakers: "10M", difficulty: 2, family: "Romance", color: "from-yellow-400 to-red-600", fact: "Catalan sits between Spanish and French.", hello: "Hola" },
  { code: "ga", name: "Irish", native: "Gaeilge", flag: "🇮🇪", speech: "ga-IE", script: "Latin", speakers: "1.8M", difficulty: 4, family: "Celtic", color: "from-green-500 to-orange-400", fact: "Irish has no single word for 'yes' or 'no'.", hello: "Dia duit" },
  { code: "cy", name: "Welsh", native: "Cymraeg", flag: "🏴", speech: "cy-GB", script: "Latin", speakers: "0.9M", difficulty: 4, family: "Celtic", color: "from-red-600 to-green-600", fact: "Welsh has a village with a 58-letter name.", hello: "Helo" },
  { code: "la", name: "Latin", native: "Latina", flag: "🏛️", speech: "it-IT", script: "Latin", speakers: "Classical", difficulty: 4, family: "Italic", color: "from-amber-600 to-stone-500", fact: "Latin is the root of over half of English vocabulary.", hello: "Salve" },
  { code: "eo", name: "Esperanto", native: "Esperanto", flag: "💚", speech: "eo", script: "Latin", speakers: "2M", difficulty: 1, family: "Constructed", color: "from-green-500 to-lime-300", fact: "Esperanto was designed in 1887 to be easy for everyone.", hello: "Saluton" },
  { code: "sa", name: "Sanskrit", native: "संस्कृतम्", flag: "🕉️", speech: "hi-IN", script: "Devanagari", speakers: "Classical", difficulty: 5, family: "Indo-Aryan", color: "from-orange-600 to-amber-300", fact: "Sanskrit grammar was fully described by Panini 2,500 years ago.", hello: "नमस्ते" },
  { code: "haw", name: "Hawaiian", native: "ʻŌlelo Hawaiʻi", flag: "🌺", speech: "en-US", script: "Latin", speakers: "24K", difficulty: 2, family: "Polynesian", color: "from-pink-400 to-orange-400", fact: "Hawaiian uses only 13 letters.", hello: "Aloha" },
];

export const LANG_MAP: Record<string, Language> = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));

export function getLanguage(code: string | null | undefined): Language | undefined {
  if (!code) return undefined;
  return LANG_MAP[code];
}

/** Languages a user can speak to the helper in (mother tongue). Mixed speech is understood by the AI. */
export const NATIVE_OPTIONS = LANGUAGES.filter((l) => !["la", "eo", "sa", "haw" ].includes(l.code));

/** Detect writing script of a text chunk and return a speech tag that can read it. */
export function detectSpeechLang(text: string, fallback: string): string {
  if (/[\u0900-\u097F]/.test(text)) return fallback.startsWith("mr") || fallback.startsWith("ne") ? fallback : "hi-IN";
  if (/[\u0980-\u09FF]/.test(text)) return "bn-IN";
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa-IN";
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu-IN";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta-IN";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te-IN";
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn-IN";
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml-IN";
  if (/[\u0E00-\u0E7F]/.test(text)) return "th-TH";
  if (/[\u3040-\u30FF]/.test(text)) return "ja-JP";
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko-KR";
  if (/[\u4E00-\u9FFF]/.test(text)) return fallback.startsWith("zh-HK") || fallback.startsWith("ja") ? fallback : "zh-CN";
  if (/[\u0590-\u05FF]/.test(text)) return "he-IL";
  if (/[\u0600-\u06FF]/.test(text)) return fallback.startsWith("ur") || fallback.startsWith("fa") ? fallback : "ar-SA";
  if (/[\u0370-\u03FF]/.test(text)) return "el-GR";
  if (/[\u0400-\u04FF]/.test(text)) return fallback.startsWith("uk") ? fallback : "ru-RU";
  return fallback;
}
