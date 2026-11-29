import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { VoiceNavigationProvider } from './contexts/VoiceNavigationContext';
import { Navbar } from './components/Navbar';
import { DualRoleAuth } from './components/auth/DualRoleAuth';
import { PatientDashboard } from './components/patient/PatientDashboard';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { SetupInstructionsModal } from './components/SetupInstructionsModal';
import { VoiceNavigationBanner } from './components/voice/VoiceNavigationBanner';
import { translations } from './i18n/translations';
import { RefreshCw } from 'lucide-react';

const MainContent: React.FC<{
  onOpenSetupGuide: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}> = ({ onOpenSetupGuide, darkMode, setDarkMode }) => {
  const { currentUser, appUser, isDemoMode, isConfigured, loading, appLanguage } = useAuth();
  const t = translations[appLanguage] || translations.en;

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">{t.connectingApp}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-slate-950 text-[#172033] dark:text-slate-100 transition-colors">
      {/* Non-blocking Demo / Offline Mode Banner */}
      {Boolean(appUser) && (!isConfigured || isDemoMode) && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-900 dark:text-amber-200 px-4 py-2 text-xs transition-colors">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span>
                <strong>Demo / Offline Mode Active:</strong> External API keys (Firebase / Gemini) are unconfigured. Running locally with deterministic NLP and in-memory medical timeline. All core voice and clinical features are interactive.
              </span>
            </div>
            {!isConfigured && (
              <button
                type="button"
                onClick={onOpenSetupGuide}
                className="underline font-bold text-amber-800 dark:text-amber-300 hover:text-amber-950 self-start sm:self-auto shrink-0"
              >
                Setup Guide
              </button>
            )}
          </div>
        </div>
      )}

      <Navbar
        onOpenSetupGuide={onOpenSetupGuide}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <main className="flex-1 pb-16">
        {(!currentUser && !isDemoMode) || !appUser ? (
          <DualRoleAuth onOpenSetupGuide={onOpenSetupGuide} />
        ) : appUser.role === 'doctor' ? (
          /* Enforce Doctor Dashboard strictly by authenticated role */
          <DoctorDashboard />
        ) : (
          /* Enforce Patient Dashboard strictly by authenticated role */
          <PatientDashboard />
        )}
      </main>

      {/* App-Wide Floating Voice Navigation Banner */}
      <VoiceNavigationBanner />

      <footer className="border-t border-[#e2e8f0] dark:border-slate-800 py-6 text-center text-xs text-[#64748b]">
        <p className="max-w-md mx-auto">
          {t.footerText}
        </p>
      </footer>
    </div>
  );
};

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    // Light mode by default for all visitors regardless of OS preference.
    // Only enable dark mode if explicitly chosen and stored by the user.
    try {
      return localStorage.getItem('voiceflow_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  const handleSetDarkMode = (val: boolean) => {
    setDarkMode(val);
    try {
      localStorage.setItem('voiceflow_theme', val ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <AuthProvider>
      <VoiceNavigationProvider>
        <MainContent
          onOpenSetupGuide={() => setIsSetupOpen(true)}
          darkMode={darkMode}
          setDarkMode={handleSetDarkMode}
        />
        <SetupInstructionsModal
          isOpen={isSetupOpen}
          onClose={() => setIsSetupOpen(false)}
        />
      </VoiceNavigationProvider>
    </AuthProvider>
  );
}
