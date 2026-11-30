import type { Consultation } from '../types/index';
import { apiService } from './api';

/**
 * Universal Medical Translation Engine for Patient Portal
 * Preserves exact medical meaning, drug names, dosage, frequency, and duration
 * while translating clinical treatment plans, advice, diagnoses, and doctor responses.
 */

// In-memory cache for dynamic translations
const translationCache: Record<string, string> = {};

// Exact medical dictionary for standard and demo clinical phrases across English & Hindi
const clinicalMedicalDictionary: Record<string, Record<string, string>> = {
  // Demo Treatment Plan
  'Tab Paracetamol 650mg TDS as needed for fever. Tab Levocetirizine 5mg OD at bedtime x 5 days. Steam inhalation twice daily.': {
    hi: 'बुखार के लिए आवश्यकतानुसार Tab Paracetamol 650mg TDS (दिन में 3 बार)। 5 दिनों के लिए रात को सोते समय Tab Levocetirizine 5mg OD (दिन में 1 बार)। दिन में दो बार भाप (भाप लेना) लें।',
    hinglish: 'Fever ke liye jarurat padne par Tab Paracetamol 650mg TDS (din mein 3 baar). 5 din tak sone se pehle Tab Levocetirizine 5mg OD. Din mein do baar steam lein.',
  },
  // Demo Follow-up Advice
  'Record daily voice updates. Follow up in clinic if fever persists beyond 3 days or shortness of breath develops.': {
    hi: 'दैनिक वॉइस अपडेट रिकॉर्ड करें। यदि बुखार 3 दिनों से अधिक बना रहता है या सांस लेने में कठिनाई होती है, तो क्लिनिक में परामर्श लें।',
    hinglish: 'Daily voice update record karein. Agar fever 3 din se zyada rahe ya saans lene mein takleef ho, toh clinic mein follow-up karein.',
  },
  // Baseline Diagnosis
  'Acute Viral Upper Respiratory Infection': {
    hi: 'तीव्र वायरल ऊपरी श्वसन संक्रमण (Acute Viral Upper Respiratory Infection)',
    hinglish: 'Acute Viral Upper Respiratory Infection (Viral gala aur naak ka infection)',
  },
  'Acute Viral Bronchitis': {
    hi: 'एक्यूट वायरल ब्रोंकाइटिस (तीव्र श्वासनली की सूजन)',
    hinglish: 'Acute Viral Bronchitis',
  },
  'Viral Fever with Cough': {
    hi: 'खांसी के साथ वायरल बुखार',
    hinglish: 'Cough ke saath Viral Fever',
  },
  'Upper Respiratory Tract Infection': {
    hi: 'ऊपरी श्वसन पथ संक्रमण (URTI)',
    hinglish: 'Upper Respiratory Tract Infection (URTI)',
  },
  // Chief Complaints
  'High fever for 2 days': {
    hi: '2 दिनों से तेज बुखार',
    hinglish: '2 din se high fever',
  },
  'Dry cough': {
    hi: 'सूखी खांसी',
    hinglish: 'Dry cough (sukhi khansi)',
  },
  'Mild throat discomfort': {
    hi: 'गले में हल्की तकलीफ',
    hinglish: 'Gale mein halki takleef',
  },
  // Symptoms Notes
  'Temperature spikes up to 101.4F in evenings': {
    hi: 'शाम को तापमान 101.4°F तक बढ़ जाता है',
    hinglish: 'Evening mein temperature 101.4F tak badh jaata hai',
  },
  'Dry, irritating cough worse at night': {
    hi: 'रात में सूखी और कष्टप्रद खांसी बढ़ जाती है',
    hinglish: 'Raat mein sukhi khansi zyada hoti hai',
  },
  // Common Advice Statements
  'Drink warm water and get plenty of rest.': {
    hi: 'गर्म पानी पिएं और पर्याप्त आराम करें।',
    hinglish: 'Garam paani piyein aur acchi tarah aaram karein.',
  },
  'Please take your medication after meals as prescribed.': {
    hi: 'कृपया निर्धारित अनुसार भोजन के बाद अपनी दवा लें।',
    hinglish: 'Kripya doctor ki salah ke mutabik khane ke baad apni medicine lein.',
  },
  'Steam inhalation twice daily will relieve your cough.': {
    hi: 'दिन में दो बार भाप लेने से आपकी खांसी में आराम मिलेगा।',
    hinglish: 'Din mein do baar steam lene se khansi mein relief milega.',
  },
  'If you develop breathing difficulty or worsening symptoms, contact immediately.': {
    hi: 'यदि सांस लेने में कठिनाई हो या लक्षण बढ़ जाएं, तो तुरंत संपर्क करें।',
    hinglish: 'Agar saans lene mein dikkat ho ya symptoms badhein, toh turant contact karein.',
  },
  'As advised during consultation.': {
    hi: 'परामर्श के दौरान दी गई सलाह के अनुसार।',
    hinglish: 'Consultation ke dauraan di gayi advice ke mutabik.',
  },
  'Diagnosis recorded': {
    hi: 'निदान दर्ज किया गया',
    hinglish: 'Diagnosis recorded',
  },
  'Clinical Diagnosis Recorded': {
    hi: 'क्लिनिकल निदान दर्ज',
    hinglish: 'Clinical Diagnosis Recorded',
  },
};

/**
 * Normalizes language string to language code ('hi', 'en', 'hinglish', etc.)
 */
export function normalizeLanguageCode(lang?: string): string {
  if (!lang) return 'en';
  const clean = lang.trim().toLowerCase();
  if (clean === 'hinglish') return 'hinglish';
  if (clean.startsWith('hi')) return 'hi';
  if (clean.startsWith('en')) return 'en';
  if (clean.startsWith('bn')) return 'bn';
  if (clean.startsWith('ta')) return 'ta';
  if (clean.startsWith('te')) return 'te';
  if (clean.startsWith('mr')) return 'mr';
  if (clean.startsWith('gu')) return 'gu';
  if (clean.startsWith('kn')) return 'kn';
  if (clean.startsWith('ml')) return 'ml';
  if (clean.startsWith('pa')) return 'pa';
  if (clean.startsWith('or')) return 'or';
  if (clean.startsWith('as')) return 'as';
  return 'en';
}

/**
 * Returns instant synchronous medical translation for UI rendering.
 * Preserves medication names, dosages (mg/ml), frequencies (TDS/OD/BD/SOS), and durations.
 */
export function getInstantMedicalTranslation(text: string, targetLanguage: string): string {
  if (!text || !text.trim()) return '';
  const langCode = normalizeLanguageCode(targetLanguage);
  if (langCode === 'en') return text;

  const trimmed = text.trim();

  // 1. Direct dictionary match
  if (clinicalMedicalDictionary[trimmed]?.[langCode]) {
    return clinicalMedicalDictionary[trimmed][langCode];
  }

  // 2. Check dynamic cache
  const cacheKey = `${langCode}:${trimmed}`;
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  // 3. Fallback translation preserving medical terms in Hindi
  if (langCode === 'hi') {
    let translated = trimmed;

    // Preserve common clinical instructions
    translated = translated
      .replace(/Tab\s+/gi, 'Tab ')
      .replace(/Cap\s+/gi, 'Cap ')
      .replace(/Syp\s+|Syrup\s+/gi, 'Syrup ')
      .replace(/\bas needed for fever\b/gi, 'बुखार के लिए आवश्यकतानुसार')
      .replace(/\bas needed\b/gi, 'आवश्यकतानुसार')
      .replace(/\bat bedtime\b/gi, 'रात को सोते समय')
      .replace(/\bafter meals|after food\b/gi, 'भोजन के बाद')
      .replace(/\bbefore meals|before food\b/gi, 'भोजन से पहले')
      .replace(/\btwice daily\b/gi, 'दिन में दो बार')
      .replace(/\bthrice daily\b/gi, 'दिन में तीन बार')
      .replace(/\bonce daily\b/gi, 'दिन में एक बार')
      .replace(/\bSteam inhalation\b/gi, 'भाप (Steam inhalation)')
      .replace(/\bRecord daily voice updates\b/gi, 'दैनिक वॉइस अपडेट रिकॉर्ड करें')
      .replace(/\bFollow up in clinic\b/gi, 'क्लिनिक में परामर्श लें')
      .replace(/\bif fever persists beyond (\d+) days\b/gi, 'यदि बुखार $1 दिनों से अधिक बना रहता है')
      .replace(/\bor shortness of breath develops\b/gi, 'या सांस लेने में कठिनाई होती है')
      .replace(/\bor breathing difficulty develops\b/gi, 'या सांस लेने में तकलीफ होती है')
      .replace(/\bx\s*(\d+)\s*days\b/gi, '$1 दिनों के लिए')
      .replace(/\bfor\s*(\d+)\s*days\b/gi, '$1 दिनों के लिए')
      .replace(/\bTDS\b/g, 'TDS (दिन में 3 बार)')
      .replace(/\bBD\b/g, 'BD (दिन में 2 बार)')
      .replace(/\bOD\b/g, 'OD (दिन में 1 बार)')
      .replace(/\bSOS\b/g, 'SOS (ज़रूरत पड़ने पर)');

    return translated;
  }

  return text;
}

/**
 * Asynchronously translates medical content and updates in-memory cache.
 */
export async function translateMedicalTextAsync(
  text: string,
  targetLanguage: string,
  sourceLanguage: string = 'en-IN'
): Promise<string> {
  if (!text || !text.trim()) return '';
  const langCode = normalizeLanguageCode(targetLanguage);
  if (langCode === 'en') return text;

  const trimmed = text.trim();
  const cacheKey = `${langCode}:${trimmed}`;
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  // If in static dictionary, return immediately
  if (clinicalMedicalDictionary[trimmed]?.[langCode]) {
    translationCache[cacheKey] = clinicalMedicalDictionary[trimmed][langCode];
    return translationCache[cacheKey];
  }

  try {
    const res = await apiService.translateText({
      text: trimmed,
      targetLanguage: targetLanguage,
      sourceLanguage: sourceLanguage,
      roleContext: 'doctor_to_patient',
    });

    if (res.success && res.translatedText) {
      translationCache[cacheKey] = res.translatedText;
      return res.translatedText;
    }
  } catch (err) {
    console.warn('[medicalTranslation] AI translation error, using instant fallback:', err);
  }

  const fallback = getInstantMedicalTranslation(trimmed, targetLanguage);
  translationCache[cacheKey] = fallback;
  return fallback;
}

/**
 * Localizes all fields of a Consultation for Patient Portal display.
 * Returns a display-ready object without mutating the original Consultation.
 */
export function getLocalizedConsultation(
  consult: Consultation,
  targetLanguage: string,
  dynamicTranslations?: Record<string, string>
) {
  const langCode = normalizeLanguageCode(targetLanguage);

  if (langCode === 'en') {
    return {
      treatmentPlan: consult.treatmentPlan || 'As advised during consultation.',
      followUpAdvice: consult.followUpAdvice || '',
      diagnosis: consult.diagnosis || 'Clinical Diagnosis Recorded',
      chiefComplaints: consult.chiefComplaints || [],
      baselineSymptomsNotes: (consult.baselineSymptoms || []).map((s) => s.notes || ''),
      isTranslated: false,
    };
  }

  const getTranslated = (originalText: string) => {
    if (!originalText) return '';
    const cacheKey = `${langCode}:${originalText.trim()}`;
    if (dynamicTranslations?.[cacheKey]) return dynamicTranslations[cacheKey];
    if (translationCache[cacheKey]) return translationCache[cacheKey];
    return getInstantMedicalTranslation(originalText, targetLanguage);
  };

  return {
    treatmentPlan: getTranslated(consult.treatmentPlan) || (langCode === 'hi' ? 'परामर्श के दौरान दी गई सलाह के अनुसार।' : 'As advised during consultation.'),
    followUpAdvice: getTranslated(consult.followUpAdvice),
    diagnosis: getTranslated(consult.diagnosis) || (langCode === 'hi' ? 'नैदानिक विवरण दर्ज' : 'Clinical Diagnosis Recorded'),
    chiefComplaints: (consult.chiefComplaints || []).map((c) => getTranslated(c)),
    baselineSymptomsNotes: (consult.baselineSymptoms || []).map((s) => (s.notes ? getTranslated(s.notes) : '')),
    isTranslated: true,
  };
}
