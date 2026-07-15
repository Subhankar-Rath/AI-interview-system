import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { sessionsAPI, interviewAPI, reportsAPI } from '../lib/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [answers, setAnswers] = useState([]);
  const [history, setHistory] = useState([]);
  const [aiAck, setAiAck] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [report, setReport] = useState(null);

  const startSession = useCallback(async (jobRole = 'Frontend Developer', resumeId = null) => {
    setLoading(true);
    setError(null);
    try {
      const data = await sessionsAPI.create(jobRole, resumeId);
      setSession(data.session);
      setCurrentQuestion(data.question);
      setQuestionNumber(1);
      setAnswers([]);
      setHistory([]);
      setAiAck(null);
      setSessionComplete(false);
      setReport(null);
      setLoading(false);
      return data.session;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  }, []);

  const submitAnswer = useCallback(async (transcript, durationSec) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await interviewAPI.submitAnswer({
        session_id: session.id,
        question_id: currentQuestion.id,
        q_number: questionNumber,
        transcript,
        duration_sec: durationSec,
        history,
      });

      const { ai, next_question, session_complete } = resp;

      setAnswers((prev) => [...prev, {
        q_number: questionNumber,
        question: currentQuestion,
        transcript,
        ai_ack: ai.acknowledgement,
      }]);

      setHistory((prev) => [
        ...prev,
        { role: 'user', content: transcript },
        { role: 'assistant', content: JSON.stringify(ai) }
      ]);

      setAiAck(ai.acknowledgement);

      if (session_complete) {
        setSessionComplete(true);
      } else {
        setCurrentQuestion(next_question);
        setQuestionNumber(ai.question_number);
      }
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  }, [session, currentQuestion, questionNumber, history]);

  const generateReport = useCallback(async (sessionId) => {
    setLoading(true);
    try {
      const data = await reportsAPI.generate(sessionId);
      setReport(data.report);
      setLoading(false);
      return data.report;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  }, []);

  const endSession = useCallback(async () => {
    if (session) {
      await sessionsAPI.end(session.id);
    }
    setSession(null);
    setCurrentQuestion(null);
  }, [session]);

  const resetSession = useCallback(() => {
    setSession(null);
    setCurrentQuestion(null);
    setQuestionNumber(1);
    setAnswers([]);
    setHistory([]);
    setAiAck(null);
    setLoading(false);
    setError(null);
    setSessionComplete(false);
    setReport(null);
  }, []);

  const value = {
    session,
    currentQuestion,
    questionNumber,
    answers,
    history,
    aiAck,
    setAiAck,
    loading,
    error,
    sessionComplete,
    report,
    startSession,
    submitAnswer,
    generateReport,
    endSession,
    resetSession,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
};
