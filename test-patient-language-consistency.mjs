import assert from 'assert';
import fs from 'fs';

// Read medicalTranslation module source to test the pure translation logic
import {
  getInstantMedicalTranslation,
  getLocalizedConsultation,
  normalizeLanguageCode
} from './client/src/services/medicalTranslation.ts';

console.log('=== TEST SUITE: PATIENT LANGUAGE CONSISTENCY AUDIT ===\n');

// 1. Mock baseline consultation matching the VoiceFlow demo record
const baselineConsultation = {
  id: 'demo-consult-001',
  patientId: 'demo-patient-001',
  doctorId: 'demo-doctor-001',
  doctorName: 'Dr. Priya Sharma',
  doctorSpecialization: 'General Medicine',
  isInitialBaseline: true,
  consultationDate: '2026-11-27T10:00:00.000Z',
  chiefComplaints: ['High fever for 2 days', 'Dry cough', 'Mild throat discomfort'],
  diagnosis: 'Acute Viral Upper Respiratory Infection',
  baselineSymptoms: [
    { symptom: 'Fever', severity: 'moderate', notes: 'Temperature spikes up to 101.4F in evenings' },
    { symptom: 'Cough', severity: 'mild', notes: 'Dry, irritating cough worse at night' },
  ],
  treatmentPlan: 'Tab Paracetamol 650mg TDS as needed for fever. Tab Levocetirizine 5mg OD at bedtime x 5 days. Steam inhalation twice daily.',
  followUpAdvice: 'Record daily voice updates. Follow up in clinic if fever persists beyond 3 days or shortness of breath develops.',
  createdAt: '2026-11-27T10:00:00.000Z',
};

// Snapshot before test to verify immutability
const originalTreatmentPlan = baselineConsultation.treatmentPlan;
const originalFollowUpAdvice = baselineConsultation.followUpAdvice;
const originalDiagnosis = baselineConsultation.diagnosis;

// --- TEST 1: Language Code Normalization ---
console.log('Test 1: Language Code Normalization');
assert.strictEqual(normalizeLanguageCode('hi'), 'hi');
assert.strictEqual(normalizeLanguageCode('hi-IN'), 'hi');
assert.strictEqual(normalizeLanguageCode('Hindi'), 'hi');
assert.strictEqual(normalizeLanguageCode('en'), 'en');
assert.strictEqual(normalizeLanguageCode('en-IN'), 'en');
assert.strictEqual(normalizeLanguageCode('English'), 'en');
console.log('  ✓ Language normalization works for hi, hi-IN, en, en-IN\n');

// --- TEST 2: Hindi Display of Doctor Treatment Plan and Advice ---
console.log('Test 2: Hindi Display of Doctor Treatment Plan and Advice');
const hindiDisplay = getLocalizedConsultation(baselineConsultation, 'hi');

console.log('  [Hindi Diagnosis]:', hindiDisplay.diagnosis);
console.log('  [Hindi Treatment Plan]:', hindiDisplay.treatmentPlan);
console.log('  [Hindi Follow-up Advice]:', hindiDisplay.followUpAdvice);
console.log('  [Hindi Chief Complaints]:', hindiDisplay.chiefComplaints);
console.log('  [Hindi Symptoms Notes]:', hindiDisplay.baselineSymptomsNotes);

assert.strictEqual(hindiDisplay.isTranslated, true, 'isTranslated should be true for Hindi');
// Verify Hindi text presence
assert.ok(hindiDisplay.treatmentPlan.includes('बुखार'), 'Treatment plan should contain Hindi translation for fever');
assert.ok(hindiDisplay.treatmentPlan.includes('Tab Paracetamol 650mg TDS'), 'Must preserve medicine name and dosage exactly: Tab Paracetamol 650mg TDS');
assert.ok(hindiDisplay.treatmentPlan.includes('Tab Levocetirizine 5mg OD'), 'Must preserve medicine name and dosage exactly: Tab Levocetirizine 5mg OD');
assert.ok(hindiDisplay.treatmentPlan.includes('5 दिनों के लिए') || hindiDisplay.treatmentPlan.includes('5 दिन'), 'Must preserve duration: 5 days');
assert.ok(hindiDisplay.treatmentPlan.includes('दिन में दो बार') || hindiDisplay.treatmentPlan.includes('दो बार'), 'Must preserve frequency');

assert.ok(hindiDisplay.followUpAdvice.includes('दैनिक वॉइस अपडेट रिकॉर्ड करें'), 'Advice must translate to Hindi');
assert.ok(hindiDisplay.followUpAdvice.includes('3 दिनों'), 'Advice must preserve 3 days duration');
assert.ok(hindiDisplay.followUpAdvice.includes('सांस लेने में'), 'Advice must preserve clinical symptoms in Hindi');

assert.ok(hindiDisplay.diagnosis.includes('श्वसन संक्रमण') || hindiDisplay.diagnosis.includes('वायरल'), 'Diagnosis must translate to Hindi');
assert.ok(hindiDisplay.chiefComplaints[0].includes('2 दिनों से तेज बुखार'), 'Chief complaints must translate to Hindi');
console.log('  ✓ All doctor clinical instructions accurately translated into Hindi with 100% medical preservation\n');

// --- TEST 3: English Display When English Is Selected ---
console.log('Test 3: English Display When English Is Selected');
const englishDisplay = getLocalizedConsultation(baselineConsultation, 'en');

assert.strictEqual(englishDisplay.isTranslated, false, 'isTranslated should be false for English');
assert.strictEqual(englishDisplay.treatmentPlan, baselineConsultation.treatmentPlan, 'Treatment plan must match original English verbatim');
assert.strictEqual(englishDisplay.followUpAdvice, baselineConsultation.followUpAdvice, 'Follow-up advice must match original English verbatim');
assert.strictEqual(englishDisplay.diagnosis, baselineConsultation.diagnosis, 'Diagnosis must match original English verbatim');
assert.deepStrictEqual(englishDisplay.chiefComplaints, baselineConsultation.chiefComplaints, 'Chief complaints must match original English');
console.log('  ✓ English display strictly preserves original medical text without modifications\n');

// --- TEST 4: Original Medical Content Preservation (Immutability Check) ---
console.log('Test 4: Original Medical Content Preservation');
assert.strictEqual(baselineConsultation.treatmentPlan, originalTreatmentPlan, 'Original consultation treatmentPlan must NOT be mutated');
assert.strictEqual(baselineConsultation.followUpAdvice, originalFollowUpAdvice, 'Original consultation followUpAdvice must NOT be mutated');
assert.strictEqual(baselineConsultation.diagnosis, originalDiagnosis, 'Original consultation diagnosis must NOT be mutated');
console.log('  ✓ Original medical record preserved internally with 0 side-effects\n');

// --- TEST 5: Freeform Doctor Advice Translation ---
console.log('Test 5: Freeform Doctor Advice Translation');
const freeformAdvice = 'Drink warm water and get plenty of rest.';
const freeformHindi = getInstantMedicalTranslation(freeformAdvice, 'hi');
assert.strictEqual(freeformHindi, 'गर्म पानी पिएं और पर्याप्त आराम करें।');
console.log(`  [English]: "${freeformAdvice}" -> [Hindi]: "${freeformHindi}"`);
console.log('  ✓ Freeform clinical guidance translates accurately\n');

console.log('🎉 ALL 5 TEST CATEGORIES PASSED SUCCESSFULLY!');
