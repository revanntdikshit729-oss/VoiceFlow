import type { Consultation } from '../types/index';
import { apiService } from './api';
import {
  normalizeLanguageCode,
  isSameLanguage,
  clinicalMedicalDictionary,
  getInstantMedicalTranslation,
  translateOfflineClinicalText,
} from './offlineTranslation';

export {
  normalizeLanguageCode,
  isSameLanguage,
  getInstantMedicalTranslation,
  translateOfflineClinicalText,
};

/**
 * Universal Medical & Messaging Translation Engine for VoiceFlow
 * Preserves exact medical meaning, drug names, dosage, frequency, and duration
 * while translating clinical treatment plans, advice, diagnoses, and doctor responses.
 */

const translationCache: Record<string, string> = {};

/**
 * Asynchronously translates medical or conversational content and updates in-memory cache.
 */
export async function translateMedicalTextAsync(
  text: string,
  targetLanguage: string,
  sourceLanguage: string = 'en-IN',
  roleContext: 'patient_to_doctor' | 'doctor_to_patient' | 'medical_summary' | 'general' = 'doctor_to_patient',
  patientName?: string
): Promise<string> {
  if (!text || !text.trim()) return '';
  const langCode = normalizeLanguageCode(targetLanguage);
  if (sourceLanguage && isSameLanguage(sourceLanguage, targetLanguage)) {
    return text;
  }

  const trimmed = text.trim();
  const cacheKey = `${langCode}:${trimmed}`;
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  if (clinicalMedicalDictionary[trimmed]?.[langCode]) {
    translationCache[cacheKey] = clinicalMedicalDictionary[trimmed][langCode];
    return translationCache[cacheKey];
  }

  try {
    const res = await apiService.translateText({
      text: trimmed,
      targetLanguage: targetLanguage,
      sourceLanguage: sourceLanguage,
      roleContext,
      patientName,
    });

    if (res.success && res.translatedText) {
      translationCache[cacheKey] = res.translatedText;
      return res.translatedText;
    }
  } catch (err) {
    console.warn('[medicalTranslation] AI translation error, using offline fallback:', err);
  }

  const fallback = translateOfflineClinicalText(trimmed, targetLanguage, sourceLanguage, roleContext);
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
    const instant = getInstantMedicalTranslation(originalText, targetLanguage);
    if (instant !== originalText) return instant;
    return translateOfflineClinicalText(originalText, targetLanguage, 'en-IN', 'doctor_to_patient');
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
