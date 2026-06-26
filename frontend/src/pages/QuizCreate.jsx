import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LuPlus, LuTrash, LuSave, LuX, LuCirclePlus, LuCheck, LuArrowUp, LuArrowDown, LuCopy } from 'react-icons/lu';

const QuizCreate = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timer, setTimer] = useState(''); // Empty string for no timer, or positive integer minutes
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: 0, // Index of correct option (0-indexed)
    },
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle changes in general quiz metadata
  const handleMetaChange = (value, setter) => {
    setter(value);
    if (error) setError('');
  };

  // Handle changing question text
  const handleQuestionTextChange = (qIndex, text) => {
    const updated = [...questions];
    updated[qIndex].questionText = text;
    setQuestions(updated);
    if (error) setError('');
  };

  // Handle changing option text
  const handleOptionTextChange = (qIndex, oIndex, text) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = text;
    setQuestions(updated);
    if (error) setError('');
  };

  // Set which option is correct
  const handleCorrectAnswerSelect = (qIndex, oIndex) => {
    const updated = [...questions];
    updated[qIndex].correctAnswer = oIndex;
    setQuestions(updated);
  };

  // Add a new question slot
  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
      },
    ]);
  };

  // Remove a question slot
  const removeQuestion = (qIndex) => {
    if (questions.length <= 1) {
      setError('A quiz must contain at least one question.');
      return;
    }
    const updated = questions.filter((_, idx) => idx !== qIndex);
    setQuestions(updated);
  };

  // Move question order (up or down)
  const moveQuestion = (qIndex, direction) => {
    if (direction === 'up' && qIndex === 0) return;
    if (direction === 'down' && qIndex === questions.length - 1) return;

    const updated = [...questions];
    const targetIdx = direction === 'up' ? qIndex - 1 : qIndex + 1;
    
    // Swap
    const temp = updated[qIndex];
    updated[qIndex] = updated[targetIdx];
    updated[targetIdx] = temp;
    
    setQuestions(updated);
  };

  // Duplicate a question slot
  const duplicateQuestion = (qIndex) => {
    const updated = [...questions];
    const original = updated[qIndex];
    
    const clone = {
      questionText: original.questionText ? `${original.questionText} (Copy)` : '',
      options: [...original.options],
      correctAnswer: original.correctAnswer
    };
    
    updated.splice(qIndex + 1, 0, clone);
    setQuestions(updated);
    if (error) setError('');
  };

  // Question validation state checker for top tabs
  const isQuestionValid = (q) => {
    if (!q.questionText.trim()) return false;
    const nonEmptyOptions = q.options.filter(o => o.trim() !== '');
    if (nonEmptyOptions.length < 2) return false;
    if (q.options.some(o => o.trim() === '')) return false;
    if (q.correctAnswer < 0 || q.correctAnswer >= q.options.length) return false;
    return true;
  };

  // Add an option to a specific question
  const addOption = (qIndex) => {
    const updated = [...questions];
    if (updated[qIndex].options.length >= 6) {
      setError('A question can have a maximum of 6 options.');
      return;
    }
    updated[qIndex].options.push('');
    setQuestions(updated);
  };

  // Remove an option from a specific question
  const removeOption = (qIndex, oIndex) => {
    const updated = [...questions];
    if (updated[qIndex].options.length <= 2) {
      setError('A question must have at least 2 options.');
      return;
    }
    updated[qIndex].options.splice(oIndex, 1);
    // If the correct answer index was removed, reset it to 0. Else adjust it
    if (updated[qIndex].correctAnswer === oIndex) {
      updated[qIndex].correctAnswer = 0;
    } else if (updated[qIndex].correctAnswer > oIndex) {
      updated[qIndex].correctAnswer -= 1;
    }
    setQuestions(updated);
  };

  // Submit quiz to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!title.trim()) {
      setError('Please enter a quiz title.');
      window.scrollTo(0, 0);
      return;
    }

    if (questions.length === 0) {
      setError('Please add at least one question.');
      window.scrollTo(0, 0);
      return;
    }

    // Validate each question
    for (let qIdx = 0; qIdx < questions.length; qIdx++) {
      const q = questions[qIdx];
      if (!q.questionText.trim()) {
        setError(`Question ${qIdx + 1} cannot have empty text.`);
        window.scrollTo(0, 0);
        return;
      }

      // Check options
      const emptyOptions = q.options.filter(o => o.trim() === '');
      if (emptyOptions.length > 0) {
        setError(`All option fields in Question ${qIdx + 1} must be filled.`);
        window.scrollTo(0, 0);
        return;
      }

      if (q.correctAnswer < 0 || q.correctAnswer >= q.options.length) {
        setError(`Please select a valid correct answer for Question ${qIdx + 1}.`);
        window.scrollTo(0, 0);
        return;
      }
    }

    try {
      setLoading(true);
      setError('');

      const body = {
        title: title.trim(),
        description: description.trim(),
        timer: timer ? parseInt(timer) : null,
        questions: questions.map(q => ({
          questionText: q.questionText.trim(),
          options: q.options.map(o => o.trim()),
          correctAnswer: q.correctAnswer
        }))
      };

      const response = await fetch('/api/quizzes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (response.ok) {
        navigate('/dashboard');
      } else {
        setError(data.message || 'Failed to save quiz.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while uploading your quiz.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl w-full px-4 py-2 animate-fade-in text-zinc-900">
      <h2 className="font-title text-2xl font-extrabold text-zinc-900 tracking-tight mb-1.5">Create a challenge</h2>
      <p className="text-xs text-zinc-500 mb-8 leading-relaxed">Configure general info, write questions, and select option toggles to publish your quiz.</p>

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg bg-red-50 border border-red-100 p-3.5 text-xs text-red-700 mb-6 leading-relaxed">
          <LuX size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Question Navigation Tabs */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 mb-8 shadow-sm sticky top-[73px] z-30">
          <span className="text-[10px] font-bold text-zinc-550 mb-2.5 uppercase tracking-wider block">Builder Navigator</span>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => {
              const isValid = isQuestionValid(q);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(`question-card-${idx}`);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    isValid 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/50' 
                      : 'bg-red-50 border-red-150 text-red-650 hover:bg-red-100/40'
                  }`}
                >
                  <span>Q{idx + 1}</span>
                  {isValid ? (
                    <LuCheck size={11} className="text-emerald-600" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={addQuestion}
              className="flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-650 cursor-pointer"
              title="Add Question"
            >
              <LuPlus size={14} />
            </button>
          </div>
        </div>

        {/* Meta Section Card */}
        <div className="premium-card p-6 sm:p-8 rounded-xl mb-8">
          <div className="mb-5">
            <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-wider" htmlFor="quiz-title">
              Quiz Title *
            </label>
            <input
              type="text"
              id="quiz-title"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="e.g. JavaScript Arrays, World History 101"
              value={title}
              onChange={(e) => handleMetaChange(e.target.value, setTitle)}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-5">
            <label className="block text-[10px] font-bold text-zinc-400 mb-2 uppercase tracking-wider" htmlFor="quiz-desc">
              Description
            </label>
            <textarea
              id="quiz-desc"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="Provide context or rules for quiz takers..."
              value={description}
              onChange={(e) => handleMetaChange(e.target.value, setDescription)}
              disabled={loading}
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="mb-1">
            <label className="block text-[10px] font-bold text-zinc-400 mb-2 uppercase tracking-wider" htmlFor="quiz-timer">
              Timer Limit (Minutes)
            </label>
            <input
              type="number"
              id="quiz-timer"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="e.g. 5 (leave empty for no limit)"
              value={timer}
              onChange={(e) => handleMetaChange(e.target.value, setTimer)}
              disabled={loading}
              min="1"
            />
          </div>
        </div>

        {/* Questions Section */}
        <h3 className="font-title font-bold text-base text-zinc-850 border-b border-zinc-200 pb-3 mb-6">
          Questions
        </h3>

        {questions.map((q, qIndex) => (
          <div key={qIndex} id={`question-card-${qIndex}`} className="premium-card p-6 rounded-xl mb-6 scroll-mt-28 animate-fade-in">
            <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="font-title font-bold text-xs text-brand-primary uppercase tracking-wider">Question {qIndex + 1}</span>
                {isQuestionValid(q) ? (
                  <span className="inline-flex items-center rounded bg-emerald-50 text-[9px] font-bold text-emerald-700 px-2 py-0.5 border border-emerald-100">Ready</span>
                ) : (
                  <span className="inline-flex items-center rounded bg-red-50 text-[9px] font-bold text-red-655 px-2 py-0.5 border border-red-100/50">Incomplete</span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => moveQuestion(qIndex, 'up')}
                  disabled={qIndex === 0}
                  className="p-1.5 rounded border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-505 hover:text-zinc-800 disabled:opacity-20 cursor-pointer transition-colors"
                  title="Move Question Up"
                >
                  <LuArrowUp size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => moveQuestion(qIndex, 'down')}
                  disabled={qIndex === questions.length - 1}
                  className="p-1.5 rounded border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-550 hover:text-zinc-800 disabled:opacity-20 cursor-pointer transition-colors"
                  title="Move Question Down"
                >
                  <LuArrowDown size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateQuestion(qIndex)}
                  className="flex items-center gap-1 text-[10px] font-bold text-indigo-650 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 px-3 py-1.5 rounded transition-all cursor-pointer"
                  title="Duplicate Question"
                >
                  <LuCopy size={11} />
                  <span>Duplicate</span>
                </button>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIndex)}
                    className="flex items-center gap-1 text-[10px] font-bold text-red-655 bg-red-50 border border-red-100 hover:bg-red-100 px-3 py-1.5 rounded transition-all cursor-pointer"
                    title="Delete Question"
                  >
                    <LuTrash size={11} />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-[10px] font-bold text-zinc-400 mb-2 uppercase tracking-wider">
                Question Text *
              </label>
              <input
                type="text"
                className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
                placeholder="Write the question prompt..."
                value={q.questionText}
                onChange={(e) => handleQuestionTextChange(qIndex, e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-center mb-2.5">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Options (Click choice tag to mark it as the Correct answer) *
                </label>
                <span className="text-[9px] text-zinc-400 font-semibold uppercase">Min 2 / Max 6</span>
              </div>

              <div className="grid grid-cols-1 gap-3 mb-4">
                {q.options.map((option, oIndex) => {
                  const isCorrect = q.correctAnswer === oIndex;
                  return (
                    <div
                      key={oIndex}
                      className={`flex items-center gap-3 bg-zinc-50/10 rounded-lg border transition-all px-4 py-2 ${
                        isCorrect
                          ? 'border-brand-success/40 bg-brand-success/5 text-brand-success'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleCorrectAnswerSelect(qIndex, oIndex)}
                        className={`w-6 h-6 rounded-full text-[9px] font-bold flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                          isCorrect 
                            ? 'bg-brand-success text-white' 
                            : 'bg-zinc-150 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-600'
                        }`}
                        title="Mark as correct option"
                      >
                        {isCorrect ? <LuCheck size={12} /> : String.fromCharCode(65 + oIndex)}
                      </button>
                      <input
                        type="text"
                        className="w-full bg-transparent border-none py-1.5 text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
                        placeholder={`Choice ${String.fromCharCode(65 + oIndex)}`}
                        value={option}
                        onChange={(e) => handleOptionTextChange(qIndex, oIndex, e.target.value)}
                        disabled={loading}
                        required
                      />
                      {q.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(qIndex, oIndex)}
                          className="text-zinc-400 hover:text-red-500 transition-colors cursor-pointer p-1.5 shrink-0"
                          title="Delete option"
                        >
                          <LuTrash size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {q.options.length < 6 && (
              <button
                type="button"
                onClick={() => addOption(qIndex)}
                className="inline-flex items-center gap-1 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 px-3.5 py-1.5 text-[10px] font-bold text-zinc-655 cursor-pointer transition-all"
                disabled={loading}
              >
                <LuCirclePlus size={12} />
                <span>Add Choice</span>
              </button>
            )}
          </div>
        ))}

        <div className="flex gap-4 mt-8 mb-16">
          <button
            type="button"
            onClick={addQuestion}
            className="flex-grow flex items-center justify-center gap-1.5 rounded-lg bg-zinc-100 border border-zinc-250 py-3.5 text-xs font-bold text-zinc-650 hover:bg-zinc-200 cursor-pointer transition-all active:scale-95"
            disabled={loading}
          >
            <LuPlus size={14} />
            <span>Add Question Slot</span>
          </button>

          <button
            type="submit"
            className="flex-grow flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 py-3.5 text-xs font-bold text-white shadow shadow-zinc-900/10 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            disabled={loading}
          >
            <LuSave size={14} />
            <span>{loading ? 'Saving Challenge...' : 'Publish Challenge'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuizCreate;
