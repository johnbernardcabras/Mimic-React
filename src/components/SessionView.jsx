import { useState, useEffect, useRef } from 'react';
import { Lightbulb, Send, Mic, MicOff, Volume2, RotateCcw } from 'lucide-react';
import { askMimicTutor } from '../services/geminiService';

export default function SessionView({ activeTopic, mode, setMode, onNavigate, userName = 'John Bernard Cabras' }) {
    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'mimic',
            text: `Hello! Let's master ${activeTopic} using the Feynman Technique. In your own simple words, what is ${activeTopic} all about?`,
        },
    ]);
    const [inputText, setInputText] = useState('');
    const [error, setError] = useState('');
    const [isThinking, setIsThinking] = useState(false);

    // Voice Mode States
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [liveTranscript, setLiveTranscript] = useState('');
    const [voiceError, setVoiceError] = useState('');

    const chatEndRef = useRef(null);
    const recognitionRef = useRef(null);
    const transcriptRef = useRef('');
    const sendMessageRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isThinking]);

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
            window.speechSynthesis?.cancel();
        };
    }, []);

    const speakReply = (text) => {
        if (!('speechSynthesis' in window) || !text) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1.02;
        utterance.pitch = 1.0;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    const sendMessageToTutor = async (textToSend, fromVoice = false) => {
        const trimmed = textToSend.trim();
        if (!trimmed || isThinking) return;

        const userMsg = { id: Date.now(), sender: 'user', text: trimmed };
        const historySnapshot = [...messages];

        setMessages((prev) => [...prev, userMsg]);
        setIsThinking(true);

        try {
            const { reply, hint } = await askMimicTutor({
                topic: activeTopic,
                userName,
                chatHistory: historySnapshot,
                userMessage: trimmed,
            });

            setMessages((prev) => {
                const next = [...prev, { id: Date.now() + 1, sender: 'mimic', text: reply }];
                if (hint && hint.trim()) {
                    next.push({
                        id: Date.now() + 2,
                        sender: 'hint',
                        text: hint.startsWith('Hint:') ? hint : `Hint: ${hint}`,
                    });
                }
                return next;
            });

            if (fromVoice) {
                speakReply(reply);
            }
        } catch (err) {
            console.error('Gemini API Error:', err);
            const errMsg =
                'Gemini servers are momentarily busy. Please try sending or speaking that again.';
            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, sender: 'mimic', text: errMsg, isError: true },
            ]);
            if (fromVoice) {
                speakReply(errMsg);
            }
        } finally {
            setIsThinking(false);
        }
    };

    // Keep ref pointed at the latest sendMessageToTutor closure for SpeechRecognition callbacks
    useEffect(() => {
        sendMessageRef.current = sendMessageToTutor;
    });

    const handleChatSubmit = (e) => {
        e.preventDefault();
        if (!inputText.trim()) {
            setError('Type a response or question before sending.');
            return;
        }
        setError('');
        const current = inputText;
        setInputText('');
        sendMessageToTutor(current, false);
    };
    if (!activeTopic) {
        return (
            <section>
                <div className="border-b border-indigo-300/15 pb-4 mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-widest text-mimic-violet mb-1">
                            Learn &amp; Practice
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white">Interactive Session</h1>
                    </div>
                    <span className="rounded-full border border-indigo-300/25 bg-indigo-300/15 px-3.5 py-1.5 text-xs font-medium text-slate-300">
            Active Topic: None Selected
          </span>
                </div>

                <div className="rounded-2xl border border-indigo-300/20 bg-gradient-to-br from-[#1b1838] to-[#152136] p-8 md:p-12 text-center space-y-4">
                    <h2 className="text-2xl font-bold text-white">Pick a topic to start learning</h2>
                    <p className="text-sm text-slate-400 max-w-md mx-auto">
                        Choose from our core subjects or search any topic you want to practice using the Feynman Technique.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => onNavigate('choose')}
                            className="rounded-full bg-gradient-to-r from-indigo-300 to-indigo-500 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-mimic-base hover:brightness-105 transition cursor-pointer"
                        >
                            Choose Topic
                        </button>
                        <button
                            type="button"
                            onClick={() => onNavigate('explore')}
                            className="rounded-full border border-indigo-300/25 bg-slate-900/80 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-100 hover:border-indigo-300/50 transition cursor-pointer"
                        >
                            Explore Topics
                        </button>
                    </div>
                </div>
            </section>
        );
    }
    const toggleVoiceListening = () => {
        setVoiceError('');

        // Unlock browser speech synthesis on direct user click
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const warmup = new SpeechSynthesisUtterance('');
            window.speechSynthesis.speak(warmup);
        }
        setIsSpeaking(false);

        if (isListening) {
            recognitionRef.current?.stop();
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setVoiceError('Your browser does not support Speech Recognition. Try Chrome or Edge.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = true;
        recognition.continuous = false;

        transcriptRef.current = '';
        setLiveTranscript('');

        recognition.onstart = () => setIsListening(true);

        recognition.onresult = (event) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i++) {
                combined += event.results[i][0].transcript;
            }
            transcriptRef.current = combined;
            setLiveTranscript(combined);
        };

        recognition.onerror = (event) => {
            setIsListening(false);
            if (event.error !== 'no-speech' && event.error !== 'aborted') {
                setVoiceError(`Microphone error: ${event.error}. Check browser mic permissions.`);
            }
        };

        recognition.onend = () => {
            setIsListening(false);
            const spokenText = transcriptRef.current.trim();
            if (spokenText && sendMessageRef.current) {
                sendMessageRef.current(spokenText, true);
            }
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    const handleReset = () => {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
        setIsListening(false);
        setIsSpeaking(false);
        setLiveTranscript('');
        setError('');
        setVoiceError('');
        setMessages([
            {
                id: Date.now(),
                sender: 'mimic',
                text: `Session restarted. How would you explain the core idea of ${activeTopic} in plain English?`,
            },
        ]);
    };

    const latestMimicPrompt =
        [...messages].reverse().find((m) => m.sender === 'mimic')?.text ||
        `Explain the core principles of ${activeTopic} in your own simple words.`;

    return (
        <section>
            <div className="border-b border-indigo-300/15 pb-4 mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-mimic-violet mb-1">
                        Learn &amp; Practice
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">Interactive Session</h1>
                </div>
                <div className="flex items-center gap-2">
          <span className="rounded-full border border-indigo-300/25 bg-indigo-300/15 px-3.5 py-1.5 text-xs font-medium text-mimic-violet">
            Active Topic: {activeTopic}
          </span>
                    <button
                        type="button"
                        onClick={handleReset}
                        title="Reset Session"
                        className="rounded-full border border-indigo-300/20 bg-mimic-surface p-2 text-slate-300 hover:border-indigo-300/50 hover:text-white transition"
                    >
                        <RotateCcw size={14} />
                    </button>
                </div>
            </div>

            {/* Chat vs Voice Mode Toggle */}
            <div className="flex gap-2 mb-6">
                {['chat', 'voice'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => {
                            window.speechSynthesis?.cancel();
                            setMode(tab);
                        }}
                        className={`rounded-full px-5 py-2 text-xs font-semibold capitalize transition ${
                            mode === tab
                                ? 'bg-gradient-to-r from-indigo-300 to-indigo-500 text-mimic-base'
                                : 'border border-indigo-300/15 bg-mimic-surface text-slate-400 hover:text-white'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {mode === 'chat' ? (
                <div>
                    <div className="max-h-[420px] min-h-[320px] overflow-y-auto pr-1 flex flex-col gap-3.5 py-2">
                        {messages.map((msg) => {
                            if (msg.sender === 'hint') {
                                return (
                                    <div key={msg.id} className="flex items-center gap-3">
                    <span className="h-9 w-9 shrink-0 rounded-full bg-mimic-violet text-mimic-base font-bold text-sm flex items-center justify-center">
                      M
                    </span>
                                        <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-2 text-xs text-amber-200">
                                            <Lightbulb size={15} className="shrink-0" />
                                            <span>{msg.text}</span>
                                        </div>
                                    </div>
                                );
                            }
                            if (msg.sender === 'user') {
                                return (
                                    <div key={msg.id} className="flex items-center justify-end gap-3">
                                        <div className="max-w-lg rounded-2xl rounded-br-xs bg-mimic-cyan px-4 py-2.5 text-sm font-medium text-mimic-base shadow">
                                            {msg.text}
                                        </div>
                                        <span className="h-9 w-9 shrink-0 rounded-full bg-mimic-cyan text-mimic-base font-bold text-sm flex items-center justify-center">
                      U
                    </span>
                                    </div>
                                );
                            }
                            return (
                                <div key={msg.id} className="flex items-start gap-3">
                  <span className="h-9 w-9 shrink-0 rounded-full bg-mimic-violet text-mimic-base font-bold text-sm flex items-center justify-center">
                    M
                  </span>
                                    <div className="max-w-xl rounded-2xl rounded-bl-xs bg-gradient-to-br from-indigo-500 to-indigo-600 px-4 py-3 text-sm text-white shadow leading-relaxed">
                                        {msg.text}
                                    </div>
                                </div>
                            );
                        })}

                        {isThinking && (
                            <div className="flex items-center gap-3">
                <span className="h-9 w-9 shrink-0 rounded-full bg-mimic-violet text-mimic-base font-bold text-sm flex items-center justify-center">
                  M
                </span>
                                <div className="rounded-2xl rounded-bl-xs border border-indigo-300/20 bg-mimic-surface px-4 py-2.5 text-xs text-slate-300 animate-pulse">
                                    Mimic is thinking...
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Controlled Chat Input Form */}
                    <form onSubmit={handleChatSubmit} className="border-t border-indigo-300/15 pt-4 mt-4">
                        <div className="flex items-center gap-3">
                            <div className="flex-1 rounded-full border border-indigo-300/15 bg-mimic-input px-4 py-2.5 focus-within:border-mimic-violet">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder={`Ask anything or explain ${activeTopic} in your own words...`}
                                    className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isThinking}
                                aria-label="Send"
                                className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-r from-indigo-300 to-indigo-500 text-mimic-base flex items-center justify-center hover:brightness-105 disabled:opacity-50 transition"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                        {error && <p className="text-xs text-rose-400 mt-2 pl-3">{error}</p>}
                    </form>
                </div>
            ) : (
                /* Interactive Voice Stage */
                <div className="min-h-[420px] rounded-2xl border border-indigo-300/45 bg-[radial-gradient(circle_at_50%_52%,rgba(99,102,241,0.24)_0%,rgba(19,25,44,0.96)_68%)] p-6 relative overflow-hidden flex flex-col justify-between">
                    <div className="relative z-10 flex items-start gap-2.5 rounded-xl border border-indigo-300/15 bg-mimic-input px-4 py-3">
            <span className="mt-0.5 rounded bg-mimic-violet px-2 py-0.5 text-xs font-bold text-mimic-base shrink-0">
              M
            </span>
                        <span className="text-xs text-white leading-relaxed">
              Active Feynman Prompt:{' '}
                            <span className="text-slate-300">{latestMimicPrompt}</span>
            </span>
                    </div>

                    <div className="relative my-6 py-4 flex items-center justify-center">
                        <svg className="absolute w-full opacity-55" height="120" viewBox="0 0 1200 120" preserveAspectRatio="none">
                            <g className={isListening || isSpeaking ? 'animate-wave' : ''}>
                                <path d="M0 60 Q 75 12, 150 60 T 300 60 T 450 60 T 600 60 T 750 60 T 900 60 T 1050 60 T 1200 60 T 1350 60 T 1500 60" fill="none" stroke="#a5b4fc" strokeWidth="3" />
                                <path d="M0 60 Q 75 105, 150 60 T 300 60 T 450 60 T 600 60 T 750 60 T 900 60 T 1050 60 T 1200 60 T 1350 60 T 1500 60" fill="none" stroke="#67e8f9" strokeWidth="2" />
                            </g>
                        </svg>

                        {(isListening || isSpeaking) && (
                            <div className="absolute h-36 w-36 rounded-full bg-indigo-400/20 animate-ping" />
                        )}

                        <button
                            type="button"
                            onClick={toggleVoiceListening}
                            disabled={isThinking}
                            aria-label={isListening ? 'Stop listening' : 'Start speaking'}
                            className={`relative z-10 h-24 w-24 rounded-full border-2 flex items-center justify-center transition cursor-pointer ${
                                isListening
                                    ? 'border-rose-400 bg-rose-950/80 text-rose-300 shadow-[0_0_36px_rgba(244,63,94,0.45)]'
                                    : 'border-mimic-cyan bg-gradient-to-b from-[#1f243d] to-[#0b0d14] text-mimic-violet shadow-[0_0_32px_rgba(165,180,252,0.35)] hover:scale-105'
                            }`}
                        >
                            {isSpeaking ? (
                                <Volume2 size={36} className="animate-pulse text-mimic-cyan" />
                            ) : isListening ? (
                                <MicOff size={34} />
                            ) : (
                                <Mic size={36} />
                            )}
                        </button>
                    </div>

                    <div className="relative z-10 text-center space-y-1">
                        <h2 className="text-xl font-bold text-white">
                            {isListening
                                ? 'I’m listening...'
                                : isThinking
                                    ? 'Thinking...'
                                    : isSpeaking
                                        ? 'Mimic is speaking...'
                                        : 'Tap the mic to speak'}
                        </h2>
                        <p className="text-xs text-slate-300 max-w-md mx-auto min-h-[18px]">
                            {liveTranscript
                                ? `"${liveTranscript}"`
                                : `Explain ${activeTopic} out loud in your own words.`}
                        </p>
                        {voiceError && <p className="text-xs text-rose-400 pt-1">{voiceError}</p>}
                    </div>
                </div>
            )}
        </section>
    );
}