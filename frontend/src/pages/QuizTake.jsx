import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import Loading from '../components/Loading.jsx';
import { LuClock, LuTriangleAlert, LuArrowRight, LuArrowLeft, LuSend, LuFlag, LuCheck, LuCircleHelp, LuX, LuKeyboard } from 'react-icons/lu';

const QuizTake = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState([]); // Array of option indices selected
  const [markedForReview, setMarkedForReview] = useState([]); // Array of flags
  const [timeLeft, setTimeLeft] = useState(null); // Countdown timer in seconds
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Custom Modal States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [unansweredList, setUnansweredList] = useState([]);

  const timerRef = useRef(null);
  const isAutoSubmitting = useRef(false);

  // Fetch quiz
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(`/api/quizzes/${id}`);
        const data = await response.json();

        if (response.ok) {
          setQuiz(data);
          setAnswers(new Array(data.questions.length).fill(null));
          setMarkedForReview(new Array(data.questions.length).fill(false));
          
          if (data.timer) {
            setTimeLeft(data.timer * 60);
          }
        } else {
          setError(data.message || 'Failed to load quiz details.');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while loading the quiz.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  // Handle timer countdown
  useEffect(() => {
    if (timeLeft === null || submitting) return;

    if (timeLeft <= 0) {
      if (!isAutoSubmitting.current) {
        isAutoSubmitting.current = true;
        handleAutoSubmit();
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timeLeft, submitting]);

  const handleOptionSelect = (optionIdx) => {
    const updated = [...answers];
    updated[currentIdx] = optionIdx;
    setAnswers(updated);
  };

  const toggleMarkForReview = () => {
    const updated = [...markedForReview];
    updated[currentIdx] = !updated[currentIdx];
    setMarkedForReview(updated);
  };

  const handleNext = () => {
    if (quiz && currentIdx < quiz.questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  // Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (submitting || showConfirmModal) return;

      const key = e.key;

      if (key === 'ArrowLeft') {
        handlePrevious();
      } else if (key === 'ArrowRight') {
        handleNext();
      }

      if (key.toLowerCase() === 'm' || key.toLowerCase() === 'r') {
        toggleMarkForReview();
      }

      // 1-6 Option Keys
      const num = parseInt(key);
      if (num >= 1 && num <= 6) {
        const optIdx = num - 1;
        if (quiz && quiz.questions[currentIdx] && optIdx < quiz.questions[currentIdx].options.length) {
          handleOptionSelect(optIdx);
        }
      }

      // A-F Option Keys
      const letterCode = key.toLowerCase().charCodeAt(0);
      if (key.length === 1 && letterCode >= 97 && letterCode <= 102) {
        const optIdx = letterCode - 97;
        if (quiz && quiz.questions[currentIdx] && optIdx < quiz.questions[currentIdx].options.length) {
          handleOptionSelect(optIdx);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIdx, quiz, answers, markedForReview, submitting, showConfirmModal]);

  const submitQuiz = async (finalAnswers) => {
    try {
      setSubmitting(true);
      setShowConfirmModal(false);
      clearInterval(timerRef.current);

      const response = await fetch(`/api/quizzes/${id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ answers: finalAnswers }),
      });

      const data = await response.json();

      if (response.ok) {
        sessionStorage.setItem(`quiz_result_${id}`, JSON.stringify(data));
        navigate(`/quizzes/${id}/results`);
      } else {
        setError(data.message || 'Failed to submit quiz. Please try again.');
        setSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during submission.');
      setSubmitting(false);
    }
  };

  const handlePreSubmit = (e) => {
    e.preventDefault();
    const unanswered = [];
    answers.forEach((ans, idx) => {
      if (ans === null) {
        unanswered.push(idx);
      }
    });
    setUnansweredList(unanswered);
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = () => {
    const finalAnswers = answers.map((ans) => (ans === null ? -1 : ans));
    submitQuiz(finalAnswers);
  };

  const handleAutoSubmit = () => {
    alert("Time's up! Your quiz will now be submitted automatically.");
    const finalAnswers = answers.map((ans) => (ans === null ? -1 : ans));
    submitQuiz(finalAnswers);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return <Loading message="Preparing quiz questions..." />;
  }

  if (error) {
    return (
      <div className="premium-card text-center max-w-lg mx-auto my-12 p-8 rounded-xl border border-zinc-200">
        <LuTriangleAlert size={36} className="text-brand-error mx-auto mb-4" />
        <h3 className="font-title font-bold text-lg text-zinc-900 mb-2">Error Loading Quiz</h3>
        <p className="text-xs text-zinc-500 mb-6">{error}</p>
        <button
          onClick={() => navigate('/quizzes')}
          className="rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white px-5 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-sm"
        >
          Back to Browse
        </button>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentIdx];
  const isLastQuestion = currentIdx === quiz.questions.length - 1;
  const isAnswered = answers[currentIdx] !== null;
  const isMarked = markedForReview[currentIdx];

  const totalAnsweredCount = answers.filter((ans) => ans !== null).length;

  return (
    <div className="mx-auto max-w-5xl w-full px-4 py-2 animate-fade-in text-zinc-900">
      
      {/* Header Info */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="font-title text-base sm:text-lg font-bold text-zinc-900 leading-tight">{quiz.title}</h2>
          <span className="text-[10px] text-zinc-400 mt-1 block font-semibold uppercase tracking-wider">
            Creator: {quiz.creator?.username || 'Anonymous'}
          </span>
        </div>

        {timeLeft !== null && (
          <div className={`flex items-center gap-1.5 rounded bg-zinc-100 border border-zinc-255 px-3.5 py-1.5 text-xs font-semibold text-zinc-750 select-none ${timeLeft < 30 ? 'animate-pulse-timer text-brand-error border-brand-error/20 bg-red-50' : ''}`}>
            <LuClock size={13} className={timeLeft < 30 ? 'text-brand-error' : 'text-zinc-450'} />
            <span>Time Left: <strong className="font-mono text-xs">{formatTime(timeLeft)}</strong></span>
          </div>
        )}
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Question Canvas */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Question Navigator Grid for Mobile Viewports (visible only on mobile) */}
          <div className="lg:hidden bg-white border border-zinc-200 p-4 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
            <span className="text-[9px] text-zinc-455 font-bold uppercase tracking-wider block mb-2">
              Progress ({totalAnsweredCount} / {quiz.questions.length} Answered)
            </span>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {quiz.questions.map((_, idx) => {
                const isActive = currentIdx === idx;
                const isItemAnswered = answers[idx] !== null;
                const isItemMarked = markedForReview[idx];

                let cellClass = "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-all cursor-pointer ";
                
                if (isActive) {
                  cellClass += "bg-zinc-900 text-white ring-2 ring-zinc-900 ring-offset-2";
                } else if (isItemMarked) {
                  cellClass += "bg-amber-50 border border-amber-300 text-amber-700";
                } else if (isItemAnswered) {
                  cellClass += "bg-indigo-50 border border-indigo-200 text-brand-primary";
                } else {
                  cellClass += "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={cellClass}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Question Card */}
          <div className="premium-card p-6 sm:p-8 rounded-xl relative">
            <ProgressBar current={currentIdx + 1} total={quiz.questions.length} />

            <div className="my-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] text-zinc-455 font-bold uppercase tracking-widest block">Question {currentIdx + 1}</span>
                
                {/* Mark for Review Button */}
                <button
                  type="button"
                  onClick={toggleMarkForReview}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    isMarked 
                      ? 'bg-amber-50 border border-amber-255 text-amber-700 shadow-sm'
                      : 'text-zinc-450 hover:text-zinc-800'
                  }`}
                  title="Mark this question to review it later (Shortcut: M)"
                >
                  <LuFlag size={11} className={isMarked ? "fill-amber-600 text-amber-600" : ""} />
                  <span>{isMarked ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>

              <h3 className="font-title text-sm sm:text-base font-bold text-zinc-800 leading-relaxed">
                {currentQuestion.questionText}
              </h3>
            </div>

            {/* Options List */}
            <div className="flex flex-col gap-2.5 my-6">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = answers[currentIdx] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleOptionSelect(idx)}
                    className={`w-full text-left flex items-center gap-4 rounded-lg border px-4 py-3.5 text-xs transition-all duration-155 cursor-pointer ${
                      isSelected
                        ? 'border-brand-primary bg-indigo-50/40 text-brand-primary shadow-sm shadow-indigo-500/5'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:translate-x-1'
                    }`}
                    disabled={submitting}
                  >
                    <div
                      className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isSelected ? 'bg-brand-primary text-white' : 'bg-zinc-100 text-zinc-400'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <div className="flex-grow font-semibold">{option}</div>
                  </button>
                );
              })}
            </div>

            {/* Navigations */}
            <div className="flex justify-between items-center gap-4 mt-8 pt-6 border-t border-zinc-150">
              <button
                type="button"
                onClick={handlePrevious}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 px-4 py-2.5 text-xs font-bold text-zinc-550 hover:text-zinc-800 transition-all cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed"
                disabled={currentIdx === 0 || submitting}
              >
                <LuArrowLeft size={13} />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-2">
                {/* Keyboard Helper Tag */}
                <div className="hidden sm:flex items-center gap-1 rounded bg-zinc-100/80 px-2 py-1 text-[9px] font-semibold text-zinc-400 select-none border border-zinc-200/50">
                  <LuKeyboard size={10} />
                  <span>Use arrows / numbers</span>
                </div>

                {!isLastQuestion ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 px-5 py-2.5 text-xs font-bold text-white transition-all active:scale-95 cursor-pointer"
                    disabled={submitting}
                  >
                    <span>Next</span>
                    <LuArrowRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePreSubmit}
                    className="flex items-center gap-1.5 rounded-lg bg-brand-success hover:bg-emerald-650 px-5 py-2.5 text-xs font-bold text-white shadow shadow-brand-success/15 transition-all active:scale-95 cursor-pointer"
                    disabled={submitting}
                  >
                    <span>{submitting ? 'Submitting...' : 'Finish Quiz'}</span>
                    <LuSend size={12} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Question Navigator Grid for Desktop (hidden on mobile) */}
        <div className="hidden lg:block lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 shadow-sm sticky top-[90px]">
          <h3 className="font-title font-bold text-xs text-zinc-800 mb-4 flex items-center gap-1.5">
            <span>Deck Navigator</span>
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
          </h3>
          
          <div className="mb-4 text-[10px] text-zinc-500 font-semibold flex justify-between">
            <span>Progress:</span>
            <span>{totalAnsweredCount} / {quiz.questions.length} answered</span>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-6">
            {quiz.questions.map((_, idx) => {
              const isActive = currentIdx === idx;
              const isItemAnswered = answers[idx] !== null;
              const isItemMarked = markedForReview[idx];

              let cellClass = "w-full aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer relative ";
              
              if (isActive) {
                cellClass += "bg-zinc-900 text-white ring-2 ring-zinc-900 ring-offset-2 scale-102";
              } else if (isItemMarked) {
                cellClass += "bg-amber-50 border border-amber-300 text-amber-700 hover:border-amber-400";
              } else if (isItemAnswered) {
                cellClass += "bg-indigo-50 border border-indigo-200 text-brand-primary hover:border-indigo-300";
              } else {
                cellClass += "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-350";
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={cellClass}
                >
                  <span>{idx + 1}</span>
                  {isItemMarked && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-550" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Navigator Legend */}
          <div className="border-t border-zinc-100 pt-4 flex flex-col gap-2.5">
            <span className="text-[9px] text-zinc-405 font-bold uppercase tracking-wider block">Legend</span>
            
            <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-600 font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-zinc-900" />
                <span>Current</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-indigo-50 border border-indigo-200" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-50 border border-amber-300" />
                <span>Flagged</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-white border border-zinc-200" />
                <span>Empty</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Submit Warning & Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm px-4 animate-fade-in">
          <div className="bg-white border border-zinc-200 w-full max-w-md rounded-2xl p-6 shadow-2xl relative animate-fade-in">
            <button
              onClick={() => setShowConfirmModal(false)}
              className="absolute top-4 right-4 rounded-lg p-1 text-zinc-400 hover:bg-zinc-55 hover:text-zinc-700 transition-all cursor-pointer"
            >
              <LuX size={16} />
            </button>

            {unansweredList.length > 0 ? (
              // Warning state: Unanswered questions exist
              <div className="text-left">
                <div className="flex items-center gap-2 text-amber-600 font-title font-bold mb-3.5">
                  <LuTriangleAlert size={20} className="shrink-0" />
                  <span className="text-sm uppercase tracking-wide">Unanswered Questions</span>
                </div>
                
                <p className="text-xs text-zinc-555 leading-relaxed mb-4">
                  You have left <strong className="text-zinc-900">{unansweredList.length}</strong> out of <strong className="text-zinc-900">{quiz.questions.length}</strong> questions unanswered. You can jump back to them directly:
                </p>

                {/* Clickable unresolved indices */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {unansweredList.map((idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentIdx(idx);
                        setShowConfirmModal(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-indigo-50/50 hover:border-brand-primary text-[10px] font-bold text-zinc-700 hover:text-brand-primary transition-all cursor-pointer"
                    >
                      Question {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3 justify-end border-t border-zinc-100 pt-4">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="px-4 py-2.5 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                  >
                    Go Back & Complete
                  </button>
                  <button
                    onClick={handleConfirmSubmit}
                    className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white shadow shadow-red-650/10 cursor-pointer"
                  >
                    Submit Anyway
                  </button>
                </div>
              </div>
            ) : (
              // Success state: All questions answered
              <div className="text-center py-4">
                <div className="w-12 h-12 rounded-full bg-brand-success/10 border border-brand-success/20 flex items-center justify-center text-brand-success mx-auto mb-4">
                  <LuCheck size={24} />
                </div>
                
                <h3 className="font-title font-bold text-sm text-zinc-900 mb-2">Submit Quiz Answers?</h3>
                <p className="text-xs text-zinc-555 max-w-xs mx-auto leading-relaxed mb-6">
                  All {quiz.questions.length} questions have been answered. Are you sure you are ready to finish and submit your deck for grading?
                </p>

                <div className="flex gap-3 justify-center border-t border-zinc-100 pt-4">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="px-5 py-2.5 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmSubmit}
                    className="px-5 py-2.5 rounded-lg bg-brand-success hover:bg-emerald-650 text-xs font-bold text-white shadow shadow-brand-success/10 cursor-pointer"
                  >
                    Yes, Submit Quiz
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizTake;
