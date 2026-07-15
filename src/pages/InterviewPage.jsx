import { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import useSpeech from '../hooks/useSpeech';
import { useNavigate } from 'react-router-dom';

export default function InterviewPage() {
  const {
    startSession, currentQuestion, submitAnswer,
    aiAck, setAiAck, loading, sessionComplete,
    questionNumber, endSession, generateReport, session, error
  } = useApp();
  const { transcript, isListening, supported, startListening, stopListening, clearTranscript } = useSpeech();
  const navigate = useNavigate();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showAck, setShowAck] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [started, setStarted] = useState(false);
  const sessionCompleteRef = useRef(false); // stable ref for callbacks

  // Start session once on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await startSession('Frontend Developer');
        if (mounted) {
          setStarted(true);
          startListening();
        }
      } catch (e) {
        if (mounted) setLocalError(e.message);
      }
    })();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer — count up while listening
  useEffect(() => {
    if (!isListening) return;
    const timer = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isListening]);

  // Show AI acknowledgement banner for 3s
  useEffect(() => {
    if (!aiAck) return;
    setShowAck(true);
    const t = setTimeout(() => { setShowAck(false); setAiAck(null); }, 3000);
    return () => clearTimeout(t);
  }, [aiAck, setAiAck]);

  // Navigate to feedback when session ends
  useEffect(() => {
    if (sessionComplete && session && !sessionCompleteRef.current) {
      sessionCompleteRef.current = true;
      generateReport(session.id)
        .then(() => navigate(`/feedback/${session.id}`, { replace: true }))
        .catch(() => navigate(`/feedback/${session.id}`, { replace: true }));
    }
  }, [sessionComplete, session, generateReport, navigate]);

  const handleSubmit = useCallback(async () => {
    if (!transcript.trim()) return;
    stopListening();
    setLocalError(null);
    try {
      await submitAnswer(transcript, elapsedSeconds);
      clearTranscript();
      setElapsedSeconds(0);
      // Only restart if session didn't just complete
      if (!sessionCompleteRef.current) {
        startListening();
      }
    } catch (e) {
      setLocalError(e.message);
    }
  }, [transcript, elapsedSeconds, stopListening, submitAnswer, clearTranscript, startListening]);

  const handleEnd = () => {
    stopListening();
    endSession();
    navigate('/dashboard');
  };

  const formatTime = (s) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] flex pt-16">

      {/* LEFT — Transcript + controls */}
      <div className="flex-1 p-6 flex flex-col gap-4">

        {/* Top bar */}
        <div className="flex items-center justify-between bg-[#161b22] px-5 py-3 rounded-xl border border-[#30363d]">
          <div className="flex items-center gap-4">
            <span className="text-[#8b949e] text-sm">Time Elapsed:</span>
            <span className="font-mono text-lg text-white">{formatTime(elapsedSeconds)}</span>
            {isListening && (
              <span className="flex items-center gap-1.5 text-xs text-red-400">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />
                Recording
              </span>
            )}
          </div>
          <div className="flex gap-3">
            {!supported && (
              <span className="text-amber-400 text-xs">Speech not supported in this browser</span>
            )}
            <button
              onClick={() => isListening ? stopListening() : startListening()}
              className="px-4 py-1.5 bg-[#21262d] hover:bg-[#30363d] rounded-lg border border-[#30363d] text-sm transition-colors"
            >
              {isListening ? '🔇 Mute' : '🎙 Unmute'}
            </button>
            <button
              onClick={handleEnd}
              className="px-4 py-1.5 bg-[#da3633] hover:bg-[#b91c1c] text-white rounded-lg text-sm transition-colors"
            >
              End Session
            </button>
          </div>
        </div>

        {/* Error banner */}
        {displayError && (
          <div className="bg-[#3d1c1c] border border-[#f85149]/40 text-[#f85149] px-4 py-3 rounded-lg text-sm">
            {displayError}
          </div>
        )}

        {/* AI Acknowledgement banner */}
        {showAck && aiAck && (
          <div className="bg-[#1a3a2c] border border-[#3fb950]/30 text-[#3fb950] px-4 py-3 rounded-lg text-sm text-center animate-fade-in">
            💬 {aiAck}
          </div>
        )}

        {/* Transcript box */}
        <div className="flex-1 bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2 border-b border-[#30363d] flex items-center gap-2">
            <span className="text-[#8b949e] text-xs font-semibold uppercase tracking-wider">Your Answer</span>
            {isListening && <span className="text-[#3fb950] text-xs">(live)</span>}
          </div>
          <textarea
            readOnly
            value={transcript}
            placeholder="Your speech will appear here in real time… start speaking after the question loads."
            className="flex-1 w-full bg-transparent p-5 outline-none resize-none text-base text-white leading-relaxed placeholder-[#484f58]"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            disabled={loading || !transcript.trim() || !started}
            onClick={handleSubmit}
            className="px-7 py-3 bg-[#238636] hover:bg-[#2ea043] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition-all"
          >
            {loading ? '⏳ Evaluating…' : 'Submit Answer →'}
          </button>
        </div>
      </div>

      {/* RIGHT — Question panel */}
      <div className="w-[380px] border-l border-[#30363d] p-6 flex flex-col gap-5 bg-[#0d1117]">

        {/* Question card */}
        {!started ? (
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-[#58a6ff]/30 border-t-[#58a6ff] rounded-full animate-spin" />
            <span className="text-[#8b949e] text-sm">Starting session…</span>
          </div>
        ) : currentQuestion ? (
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[#8b949e] text-xs font-semibold uppercase tracking-wider">
                Question {questionNumber} of 10
              </span>
              <span className="text-xs text-[#8b949e]">
                {questionNumber}/10
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-[#21262d] rounded-full h-1 mb-4">
              <div
                className="bg-[#58a6ff] h-1 rounded-full transition-all duration-500"
                style={{ width: `${(questionNumber / 10) * 100}%` }}
              />
            </div>
            <p className="text-white text-base leading-relaxed mb-4">{currentQuestion.text}</p>
            <div className="flex gap-2 flex-wrap">
              <span className="bg-[#1f6feb]/20 text-[#58a6ff] px-2.5 py-1 rounded-full text-xs font-medium border border-[#1f6feb]/30">
                {currentQuestion.category}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                currentQuestion.difficulty === 'Easy'
                  ? 'bg-[#3fb950]/20 text-[#3fb950] border-[#3fb950]/30'
                  : currentQuestion.difficulty === 'Hard'
                  ? 'bg-[#f85149]/20 text-[#f85149] border-[#f85149]/30'
                  : 'bg-[#d29922]/20 text-[#d29922] border-[#d29922]/30'
              }`}>
                {currentQuestion.difficulty}
              </span>
            </div>
          </div>
        ) : null}

        {/* Metrics */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
          <h3 className="text-[#8b949e] text-xs font-semibold uppercase tracking-wider mb-4">Live Metrics</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#c9d1d9]">Voice Clarity</span>
                <span className="text-[#3fb950] font-semibold">82%</span>
              </div>
              <div className="w-full bg-[#21262d] rounded-full h-1.5">
                <div className="bg-[#3fb950] h-1.5 rounded-full" style={{ width: '82%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#c9d1d9]">Background Noise</span>
                <span className="text-[#58a6ff] font-semibold">20%</span>
              </div>
              <div className="w-full bg-[#21262d] rounded-full h-1.5">
                <div className="bg-[#58a6ff] h-1.5 rounded-full" style={{ width: '20%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5">
          <h3 className="text-[#8b949e] text-xs font-semibold uppercase tracking-wider mb-3">Tips</h3>
          <ul className="space-y-2 text-xs text-[#8b949e]">
            <li>• Speak clearly and at a normal pace</li>
            <li>• Take a moment to think before answering</li>
            <li>• Use concrete examples in your answers</li>
            <li>• Click Submit when you're done answering</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
