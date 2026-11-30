import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  Languages,
  Check,
  CheckCheck,
  Stethoscope,
  User,
  Sparkles,
  RefreshCw,
  FileText,
  MessageSquare,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Message, HealthUpdate, LanguageCode } from '../../types';
import { dbService } from '../../services/db';
import { speechService } from '../../services/speech';
import { apiService } from '../../services/api';
import { UserAvatar } from './UserAvatar';
import { getInstantMedicalTranslation, translateMedicalTextAsync } from '../../services/medicalTranslation';

export interface PatientDoctorChatProps {
  currentRole: 'patient' | 'doctor';
  currentUserId: string;
  currentUserName: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization?: string;
  doctorClinic?: string;
  userLanguage?: LanguageCode;
  targetLanguage?: LanguageCode;
  initialRelatedHealthUpdateId?: string;
  healthUpdates?: HealthUpdate[];
  onClose?: () => void;
  className?: string;
}

function getLanguageName(code?: string): string {
  if (!code) return 'English';
  const c = code.toLowerCase();
  if (c.startsWith('hi')) return 'Hindi';
  if (c === 'hinglish') return 'Hinglish';
  if (c.startsWith('bn')) return 'Bengali';
  if (c.startsWith('ta')) return 'Tamil';
  if (c.startsWith('te')) return 'Telugu';
  if (c.startsWith('mr')) return 'Marathi';
  if (c.startsWith('gu')) return 'Gujarati';
  if (c.startsWith('kn')) return 'Kannada';
  if (c.startsWith('ml')) return 'Malayalam';
  if (c.startsWith('pa')) return 'Punjabi';
  if (c.startsWith('or')) return 'Odia';
  if (c.startsWith('as')) return 'Assamese';
  return 'English';
}

export const PatientDoctorChat: React.FC<PatientDoctorChatProps> = ({
  currentRole,
  currentUserId,
  currentUserName,
  patientId,
  patientName,
  doctorId,
  doctorName,
  doctorSpecialization,
  doctorClinic,
  userLanguage = 'en-IN',
  targetLanguage,
  initialRelatedHealthUpdateId,
  healthUpdates = [],
  className = '',
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [selectedUpdateId, setSelectedUpdateId] = useState<string>(initialRelatedHealthUpdateId || '');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Separate playback keys: `${msg.id}_orig` or `${msg.id}_trans`
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  // Translation cache per message: messageId -> translatedText
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [translatingIds, setTranslatingIds] = useState<Set<string>>(new Set());

  const isHindi = (userLanguage || '').toLowerCase().startsWith('hi');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeRecognitionRef = useRef<any>(null);
  const recordingTimerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordedAudioUrlRef = useRef<string | null>(null);

  // Subscribe to real-time messages
  useEffect(() => {
    setLoading(true);
    const unsubscribe = dbService.subscribeToMessages(patientId, doctorId, (msgs) => {
      setMessages(msgs);
      setLoading(false);
      // Mark received messages as read
      dbService.markMessagesAsRead(patientId, doctorId, currentRole);
    });

    return () => {
      unsubscribe();
      speechService.stopSpeaking();
      if (activeRecognitionRef.current) {
        try {
          activeRecognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, [patientId, doctorId, currentRole]);

  // Auto-translate doctor messages to userLanguage (e.g. Hindi) if not yet translated
  useEffect(() => {
    if (!userLanguage || userLanguage.startsWith('en')) return;
    messages.forEach((m) => {
      if (
        m.senderRole !== currentRole &&
        !translations[m.id] &&
        (!m.translationLanguage || !m.translationLanguage.startsWith(userLanguage.split('-')[0]))
      ) {
        translateMedicalTextAsync(m.originalContent || m.content, userLanguage, m.originalLanguage || 'en-IN')
          .then((translated) => {
            if (translated) {
              setTranslations((prev) => ({ ...prev, [m.id]: translated }));
            }
          })
          .catch(() => {});
      }
    });
  }, [messages, userLanguage, currentRole]);

  // Keep selectedUpdateId synced if prop changes
  useEffect(() => {
    if (initialRelatedHealthUpdateId) {
      setSelectedUpdateId(initialRelatedHealthUpdateId);
    }
  }, [initialRelatedHealthUpdateId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isRecording]);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Start voice recording and speech recognition
  const handleStartVoiceRecording = async () => {
    setErrorMsg(null);
    recordedAudioUrlRef.current = null;
    audioChunksRef.current = [];

    // Optional: Capture real audio snippet with MediaRecorder if available
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };
        mediaRecorder.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
              recordedAudioUrlRef.current = reader.result as string;
            };
            reader.readAsDataURL(blob);
          }
          // Stop all mic tracks
          stream.getTracks().forEach((track) => track.stop());
        };
        mediaRecorder.start(250);
      }
    } catch (micErr) {
      console.warn('MediaRecorder audio capture unavailable, using speech recognition only:', micErr);
    }

    // Start Web Speech recognition
    const recognition = speechService.startListening(userLanguage, {
      onStart: () => {
        setIsRecording(true);
      },
      onResult: (transcript, isFinal) => {
        if (transcript) {
          setInputText((prev) => {
            const base = prev.trim();
            if (!base) return transcript;
            // Append if fresh interim
            return isFinal ? `${base} ${transcript}`.trim() : `${base} (${transcript})`;
          });
        }
      },
      onError: (err) => {
        setErrorMsg(err);
        handleStopVoiceRecording();
      },
      onEnd: () => {
        setIsRecording(false);
      },
    });

    activeRecognitionRef.current = recognition;
  };

  const handleStopVoiceRecording = () => {
    setIsRecording(false);
    if (activeRecognitionRef.current) {
      try {
        activeRecognitionRef.current.stop();
      } catch {
        // Ignore
      }
      activeRecognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
  };

  // Send message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isRecording) {
      handleStopVoiceRecording();
    }

    const trimmed = inputText.trim();
    if (!trimmed) return;

    setSending(true);
    setErrorMsg(null);

    try {
      const isVoice = Boolean(recordedAudioUrlRef.current || recordingSeconds > 0);
      const senderLang = userLanguage || 'en-IN';
      const defaultRecipientLang = currentRole === 'doctor' ? 'hi-IN' : 'en-IN';
      const recipientLang = targetLanguage || defaultRecipientLang;

      // Translate message for recipient
      let translated = trimmed;
      if (senderLang !== recipientLang) {
        try {
          const res = await apiService.translateText({
            text: trimmed,
            sourceLanguage: senderLang,
            targetLanguage: recipientLang,
            roleContext: currentRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor',
            patientName,
          });
          if (res.success && res.translatedText) {
            translated = res.translatedText;
          }
        } catch (transErr) {
          console.warn('Live message translation call failed:', transErr);
        }
      }

      await dbService.sendMessage({
        conversationId: `${patientId}_${doctorId}`,
        patientId,
        doctorId,
        senderId: currentUserId,
        senderRole: currentRole,
        senderName: currentUserName,
        originalContent: trimmed,
        originalLanguage: senderLang,
        translatedContent: translated,
        translationLanguage: recipientLang,
        content: trimmed,
        language: senderLang,
        messageType: isVoice ? 'voice' : 'text',
        relatedHealthUpdateId: selectedUpdateId || undefined,
        originalAudioUrl: recordedAudioUrlRef.current || undefined,
        audioUrl: recordedAudioUrlRef.current || undefined,
        audioDurationSeconds: recordingSeconds > 0 ? recordingSeconds : undefined,
        read: false,
      });

      setInputText('');
      recordedAudioUrlRef.current = null;
      setRecordingSeconds(0);
    } catch (err: any) {
      console.error('Failed to send message:', err);
      setErrorMsg(err.message || 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  // Play Original Audio (Speaks or plays in sender's originalLanguage)
  const handlePlayOriginal = (msg: Message) => {
    const key = `${msg.id}_orig`;
    if (playingKey === key) {
      speechService.stopSpeaking();
      setPlayingKey(null);
      return;
    }

    speechService.stopSpeaking();
    setPlayingKey(key);

    const textToSpeak = msg.originalContent || msg.content;
    const lang = msg.originalLanguage || msg.language || 'en-IN';
    speechService.playOriginalAudio(
      textToSpeak,
      lang,
      msg.originalAudioUrl || msg.audioUrl,
      () => setPlayingKey(null),
      (err) => {
        setErrorMsg(err);
        setPlayingKey(null);
      }
    );
  };

  // Play Translated Audio (Speaks translated text in recipient's language)
  const handlePlayTranslated = async (msg: Message) => {
    const key = `${msg.id}_trans`;
    if (playingKey === key) {
      speechService.stopSpeaking();
      setPlayingKey(null);
      return;
    }

    speechService.stopSpeaking();
    setPlayingKey(key);

    const targetLang = msg.translationLanguage || userLanguage;
    let textToSpeak = msg.translatedContent || translations[msg.id];

    if (!textToSpeak) {
      try {
        const res = await apiService.translateText({
          text: msg.originalContent || msg.content,
          sourceLanguage: msg.originalLanguage || msg.language || 'en-IN',
          targetLanguage: targetLang,
          roleContext: msg.senderRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor',
          patientName,
        });
        if (res.success && res.translatedText) {
          textToSpeak = res.translatedText;
          setTranslations((prev) => ({ ...prev, [msg.id]: res.translatedText }));
        }
      } catch (err) {
        console.warn('Translate for playback failed:', err);
      }
    }

    speechService.playTranslatedAudio(
      textToSpeak || msg.content,
      targetLang,
      () => setPlayingKey(null),
      (err) => {
        setErrorMsg(err);
        setPlayingKey(null);
      }
    );
  };

  // On-demand message translation toggle
  const handleTranslateMessage = async (msg: Message) => {
    if (translations[msg.id] || msg.translatedContent) {
      return;
    }

    setTranslatingIds((prev) => new Set(prev).add(msg.id));
    try {
      const res = await apiService.translateText({
        text: msg.originalContent || msg.content,
        sourceLanguage: msg.originalLanguage || msg.language || 'en-IN',
        targetLanguage: userLanguage,
        roleContext: msg.senderRole === 'doctor' ? 'doctor_to_patient' : 'patient_to_doctor',
        patientName,
      });

      if (res.success && res.translatedText) {
        setTranslations((prev) => ({ ...prev, [msg.id]: res.translatedText }));
      }
    } catch (err) {
      console.warn('Translation error:', err);
    } finally {
      setTranslatingIds((prev) => {
        const next = new Set(prev);
        next.delete(msg.id);
        return next;
      });
    }
  };

  // Quick reply prompt chips
  const doctorQuickChips = isHindi ? [
    'बुखार कम होना एक अच्छा संकेत है। गुनगुना पानी और आराम जारी रखें।',
    'कृपया अपनी वर्तमान दवा जारी रखें और कल फिर अपडेट रिकॉर्ड करें।',
    'दिन में दो बार भाप लेने से लगातार खांसी में राहत मिलेगी।',
    'यदि सांस लेने में कोई तकलीफ या तेज बुखार हो, तो तुरंत संपर्क करें।',
  ] : [
    'Fever reduction is a positive sign. Continue warm fluids and prescribed rest.',
    'Please continue your current medication dosage and record an update tomorrow.',
    'Steam inhalation twice daily will help relieve the persistent cough.',
    'If you develop any difficulty breathing or high fever, contact immediately.',
  ];

  const patientQuickChips = isHindi ? [
    'डॉक्टर साहब, बुखार कम हुआ है लेकिन हल्की खांसी अभी भी है।',
    'मैं डॉक्टर की सलाह के अनुसार समय पर दवाएं ले रहा/रही हूँ।',
    'कल की तुलना में आज काफी बेहतर महसूस हो रहा है, धन्यवाद।',
    'क्या मैं सामान्य भोजन और भाप लेना जारी रख सकता/सकती हूँ?',
  ] : [
    'Doctor, fever has reduced but mild cough is still present.',
    'I am taking all prescribed medications on time as advised.',
    'Feeling much better today compared to yesterday, thank you.',
    'Can I continue normal food and steam inhalation?',
  ];

  const quickChips = currentRole === 'doctor' ? doctorQuickChips : patientQuickChips;

  return (
    <div
      className={`flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden ${className}`}
      style={{ minHeight: '520px', maxHeight: '720px' }}
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            {currentRole === 'doctor' ? (
              <UserAvatar photoURL={undefined} name={patientName} role="patient" size="md" />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-base shadow-sm ring-2 ring-blue-500/20">
                <Stethoscope className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            )}
            <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 absolute -bottom-0.5 -right-0.5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {currentRole === 'doctor' ? patientName : `Dr. ${doctorName}`}
              </h3>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  currentRole === 'doctor'
                    ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                }`}
              >
                {currentRole === 'doctor' ? 'Connected Patient' : doctorSpecialization || 'Physician'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span>{currentRole === 'doctor' ? 'Two-way clinical channel' : doctorClinic || 'Hospital Consultation'}</span>
              <span>&bull;</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active Channel
              </span>
            </p>
          </div>
        </div>

        {/* Channel Indicator Badge */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>{messages.length} messages</span>
          </span>
        </div>
      </div>

      {/* Linked Health Update Banner if active */}
      {selectedUpdateId && (
        <div className="px-4 py-2 bg-blue-50/70 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-300 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 truncate">
            <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="font-semibold truncate">
              Replying in reference to Health Update: <code>{selectedUpdateId}</code>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedUpdateId('')}
            className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline shrink-0 ml-2"
          >
            Clear Link
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-slate-50/30 dark:bg-slate-950/20">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-teal-600" />
            <span>Loading conversation...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400 max-w-sm mx-auto space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto shadow-sm">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">
              {isHindi ? 'अभी कोई संदेश नहीं है' : 'No messages yet'}
            </p>
            <p className="leading-relaxed">
              {isHindi
                ? 'नीचे दिए गए वॉइस माइक्रोफ़ोन या टाइप करके अपने डॉक्टर से बातचीत शुरू करें।'
                : 'Start the two-way conversation by typing a reply or using the voice microphone button below.'}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderRole === currentRole;
            const isDoctor = msg.senderRole === 'doctor';

            const getDisplayedMessage = () => {
              if (userLanguage?.startsWith('en')) {
                if ((msg.originalLanguage || msg.language || '').startsWith('en')) {
                  return msg.originalContent || msg.content;
                }
                return msg.translatedContent || translations[msg.id] || msg.content;
              }
              if (isHindi) {
                if ((msg.originalLanguage || msg.language || '').startsWith('hi')) {
                  return msg.originalContent || msg.content;
                }
                if (msg.translationLanguage?.startsWith('hi') && msg.translatedContent) {
                  return msg.translatedContent;
                }
                if (translations[msg.id]) {
                  return translations[msg.id];
                }
                return getInstantMedicalTranslation(msg.originalContent || msg.content, 'hi');
              }
              return msg.translatedContent || translations[msg.id] || msg.content;
            };

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1 animate-fade-in`}
              >
                {/* Sender Name & Role Label */}
                <div className="flex items-center gap-1.5 px-1 text-[11px] text-slate-500 font-medium">
                  {isDoctor ? (
                    <Stethoscope className="w-3 h-3 text-blue-600" />
                  ) : (
                    <User className="w-3 h-3 text-teal-600" />
                  )}
                  <span>{isMe ? (isHindi ? 'आप' : 'You') : msg.senderName}</span>
                  <span>&bull;</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    {isHindi ? (isDoctor ? 'डॉक्टर' : 'मरीज़') : msg.senderRole}
                  </span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-3xl p-4 shadow-sm relative space-y-3 ${
                    isDoctor
                      ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-tl-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tr-sm'
                  }`}
                >
                  {/* Reference to Health Update if tagged */}
                  {msg.relatedHealthUpdateId && (
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        isDoctor
                          ? 'bg-blue-700/60 text-blue-100'
                          : 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                      }`}
                    >
                      <FileText className="w-3 h-3" />
                      <span>{isHindi ? 'संदर्भ: स्वास्थ्य अपडेट' : 'Re: Health Update'} ({msg.relatedHealthUpdateId})</span>
                    </div>
                  )}

                  {/* 1. Original Statement Container */}
                  <div
                    className={`p-3 rounded-2xl space-y-1.5 ${
                      isDoctor
                        ? 'bg-blue-700/40 border border-blue-400/20 text-white'
                        : 'bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold tracking-wide">
                      <span className="uppercase flex items-center gap-1 opacity-90">
                        <span>{isHindi ? 'मूल कथन' : 'Original Statement'}</span>
                        <span>({getLanguageName(msg.originalLanguage || msg.language)})</span>
                      </span>
                      {msg.originalAudioUrl && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-semibold">
                          {isHindi ? 'ऑडियो रिकॉर्डेड' : 'Audio Recorded'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap select-text italic">
                      &ldquo;{msg.originalContent || msg.content}&rdquo;
                    </p>
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePlayOriginal(msg)}
                        title="Listen to original statement"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                          playingKey === `${msg.id}_orig`
                            ? 'bg-amber-400 text-slate-900 animate-pulse'
                            : isDoctor
                            ? 'bg-blue-800/80 hover:bg-blue-800 text-white shadow-sm'
                            : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-900 dark:text-slate-100 shadow-sm'
                        }`}
                      >
                        {playingKey === `${msg.id}_orig` ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        <span>
                          {playingKey === `${msg.id}_orig`
                            ? (isHindi ? 'मूल ऑडियो बज रहा है...' : 'Playing Original...')
                            : `${isHindi ? 'मूल ऑडियो सुनें' : 'Play Original Audio'} (${getLanguageName(msg.originalLanguage || msg.language)})`}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* 2. Translated Statement Container (Universal Multilingual System) */}
                  <div
                    className={`p-3 rounded-2xl space-y-1.5 ${
                      isDoctor
                        ? 'bg-indigo-700/50 border border-indigo-400/30 text-white'
                        : 'bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/70 text-teal-950 dark:text-teal-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold tracking-wide">
                      <span className="uppercase flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-300" />
                        <span>{isHindi ? 'अनुवादित संदेश' : 'Translated Message'}</span>
                        <span>({getLanguageName(msg.translationLanguage || userLanguage)})</span>
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap select-text font-medium">
                      {getDisplayedMessage()}
                    </p>
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePlayTranslated(msg)}
                        title="Listen to translated statement"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                          playingKey === `${msg.id}_trans`
                            ? 'bg-amber-400 text-slate-900 animate-pulse'
                            : isDoctor
                            ? 'bg-indigo-800/80 hover:bg-indigo-800 text-white shadow-sm'
                            : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                        }`}
                      >
                        {playingKey === `${msg.id}_trans` ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        <span>
                          {playingKey === `${msg.id}_trans`
                            ? (isHindi ? 'अनुवादित ऑडियो बज रहा है...' : 'Playing Translation...')
                            : `${isHindi ? 'अनुवादित ऑडियो सुनें' : 'Play Translated Audio'} (${getLanguageName(msg.translationLanguage || userLanguage)})`}
                        </span>
                      </button>

                      {/* If text is not yet translated to user's current portal language */}
                      {!msg.translatedContent && !translations[msg.id] && (
                        <button
                          type="button"
                          onClick={() => handleTranslateMessage(msg)}
                          disabled={translatingIds.has(msg.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold hover:underline opacity-80"
                        >
                          {translatingIds.has(msg.id) ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Languages className="w-3 h-3" />
                          )}
                          <span>{isHindi ? 'अनुवाद करें' : 'Translate'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Bubble Footer: Timestamp & Read Status */}
                  <div
                    className={`flex items-center justify-between gap-3 pt-1 text-[11px] border-t ${
                      isDoctor ? 'border-blue-500/30 text-blue-100' : 'border-slate-100 dark:border-slate-700/60 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className="text-[10px] opacity-75">
                      <span>Delivered via VoiceFlow Multilingual Engine</span>
                    </div>

                    {/* Timestamp & Read Status */}
                    <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-medium">
                      <span>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isMe && (
                        <span>
                          {msg.read ? (
                            <span title="Read">
                              <CheckCheck className="w-3.5 h-3.5 text-blue-300 dark:text-emerald-400" />
                            </span>
                          ) : (
                            <span title="Delivered">
                              <Check className="w-3.5 h-3.5 opacity-70" />
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestion Chips */}
      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-[11px] no-scrollbar">
          <span className="text-slate-400 font-semibold shrink-0">Suggestions:</span>
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setInputText((prev) => (prev ? `${prev} ${chip}` : chip))}
              className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap transition-colors shrink-0 cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Composer Area */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 space-y-3">
        {/* Error notification */}
        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="font-bold underline text-[11px] ml-2"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Health Update Link Selector (if updates available) */}
        {healthUpdates.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <label className="text-slate-500 font-semibold shrink-0">Attach to update:</label>
            <select
              value={selectedUpdateId}
              onChange={(e) => setSelectedUpdateId(e.target.value)}
              className="text-xs px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium cursor-pointer"
            >
              <option value="">-- General Message --</option>
              {healthUpdates.map((u) => (
                <option key={u.id} value={u.id}>
                  Update ({new Date(u.createdAt).toLocaleDateString()}) - {u.rawTranscript.slice(0, 30)}...
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Live Speech Recording Status Banner */}
        {isRecording && (
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
              <span className="font-bold">
                {isHindi
                  ? `माइक सुन रहा है (${recordingSeconds}s)... स्पष्ट आवाज़ में बोलें`
                  : `Listening in ${userLanguage} (${recordingSeconds}s)... Speak clearly into microphone`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleStopVoiceRecording}
              className="px-3 py-1 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Square className="w-3.5 h-3.5" />
              <span>{isHindi ? 'रिकॉर्डिंग रोकें' : 'Stop Recording'}</span>
            </button>
          </div>
        )}

        {/* Text Input & Action Buttons */}
        <form onSubmit={handleSendMessage} className="flex items-end gap-2.5">
          <div className="flex-1 relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isRecording
                  ? (isHindi ? 'आपकी आवाज़ का रीयल-टाइम ट्रांसक्रिप्शन हो रहा है...' : 'Transcribing your voice in real time...')
                  : currentRole === 'doctor'
                  ? (isHindi ? 'क्लिनिकल उत्तर टाइप करें या आवाज़ रिकॉर्ड करने के लिए माइक दबाएं...' : 'Type clinical reply or press microphone to record voice...')
                  : (isHindi ? 'डॉक्टर को अपना संदेश टाइप करें या बोलने के लिए माइक दबाएं...' : 'Type your message to doctor or press microphone to speak...')
              }
              rows={2}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-xs sm:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all font-sans"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            {inputText.length > 0 && (
              <span className="text-[10px] text-slate-400 absolute right-3 bottom-2 select-none">
                {inputText.length} chars
              </span>
            )}
          </div>

          {/* Voice Mic Record Button */}
          <button
            type="button"
            onClick={isRecording ? handleStopVoiceRecording : handleStartVoiceRecording}
            title={isRecording ? (isHindi ? 'रिकॉर्डिंग रोकें' : 'Stop Recording') : (isHindi ? 'वॉइस संदेश रिकॉर्ड करें' : 'Record voice reply')}
            className={`p-3.5 rounded-2xl text-white font-bold transition-all shadow-md cursor-pointer active:scale-95 shrink-0 flex items-center justify-center ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 ring-4 ring-red-500/20 animate-pulse'
                : 'bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600'
            }`}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            title={isHindi ? 'भेजें' : 'Send'}
            className={`p-3.5 rounded-2xl text-white font-bold transition-all shadow-md shrink-0 flex items-center justify-center ${
              currentRole === 'doctor'
                ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
                : 'bg-teal-600 hover:bg-teal-700 shadow-teal-500/20'
            } ${sending || !inputText.trim() ? 'opacity-50 cursor-not-allowed' : 'active:scale-95 cursor-pointer'}`}
          >
            {sending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>

        {/* Multilingual review hint */}
        <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>
            {isHindi
              ? 'वॉइस संदेश स्वतः ट्रांसक्राइब हो जाते हैं। भेजने से पहले आप टेक्स्ट को संपादित कर सकते हैं। अनुवाद क्लिनिकल एआई द्वारा प्रदान किए जाते हैं।'
              : 'Voice replies are automatically transcribed. You can edit the text before sending. Translations are provided via Clinical AI.'}
          </span>
        </p>
      </div>
    </div>
  );
};
