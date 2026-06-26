import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import QuizCard from '../components/QuizCard.jsx';
import Loading from '../components/Loading.jsx';
import { LuBookOpen, LuCirclePlus, LuHistory, LuAward, LuFlame, LuPercent, LuGraduationCap, LuSearch, LuFilter, LuListFilter } from 'react-icons/lu';

const Dashboard = () => {
  const { token, user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('quizzes'); // 'quizzes' or 'history'
  const [error, setError] = useState('');

  // Computed dashboard statistics
  const [stats, setStats] = useState({
    avgScore: 0,
    perfectAttempts: 0,
    totalAnsweredQuestions: 0,
  });

  // Animated statistics counters
  const [animatedStats, setAnimatedStats] = useState({
    avgScore: 0,
    createdCount: 0,
    perfectAttempts: 0
  });

  // Search & Filter & Sort states
  const [quizSearch, setQuizSearch] = useState('');
  const [quizSort, setQuizSort] = useState('newest');

  const [historySearch, setHistorySearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState('all');
  const [historySort, setHistorySort] = useState('newest');

  // Stats count-up animation
  useEffect(() => {
    if (loading) return;
    
    const duration = 800; // ms
    const startTime = performance.now();
    
    const targetAvg = stats.avgScore || 0;
    const targetCreated = quizzes.length || 0;
    const targetPerfects = stats.perfectAttempts || 0;
    
    let frameId;
    
    const updateCount = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress * (2 - progress); // outQuad easing
      
      setAnimatedStats({
        avgScore: Math.round(easeProgress * targetAvg),
        createdCount: Math.round(easeProgress * targetCreated),
        perfectAttempts: Math.round(easeProgress * targetPerfects)
      });
      
      if (progress < 1) {
        frameId = requestAnimationFrame(updateCount);
      }
    };
    
    frameId = requestAnimationFrame(updateCount);
    return () => cancelAnimationFrame(frameId);
  }, [stats, quizzes.length, loading]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch user's quizzes
      const quizzesRes = await fetch('/api/quizzes/my-quizzes', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const quizzesData = await quizzesRes.json();

      // Fetch user's history
      const historyRes = await fetch('/api/quizzes/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const historyData = await historyRes.json();

      if (quizzesRes.ok && historyRes.ok) {
        setQuizzes(quizzesData);
        setHistory(historyData);
        calculateStats(historyData);
      } else {
        setError('Failed to fetch dashboard data.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while loading your dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (attemptsList) => {
    if (!attemptsList || attemptsList.length === 0) return;

    let scoreSum = 0;
    let perfects = 0;
    let questionsSum = 0;

    attemptsList.forEach(att => {
      scoreSum += att.percentage;
      questionsSum += att.totalQuestions;
      if (att.percentage === 100) perfects++;
    });

    setStats({
      avgScore: Math.round(scoreSum / attemptsList.length),
      perfectAttempts: perfects,
      totalAnsweredQuestions: questionsSum
    });
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/quizzes/${quizId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setQuizzes(quizzes.filter((q) => q._id !== quizId));
        // Refresh history too as responses are deleted cascadingly on backend
        const updatedHistory = history.filter((h) => h.quiz?._id !== quizId);
        setHistory(updatedHistory);
        calculateStats(updatedHistory);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete quiz.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while deleting the quiz.');
    }
  };

  // Filtered and Sorted Created Quizzes
  const filteredSortedQuizzes = quizzes
    .filter(quiz => quiz.title.toLowerCase().includes(quizSearch.toLowerCase()))
    .sort((a, b) => {
      if (quizSort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (quizSort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (quizSort === 'title') return a.title.localeCompare(b.title);
      if (quizSort === 'questions') return (b.questions?.length || 0) - (a.questions?.length || 0);
      return 0;
    });

  // Filtered and Sorted History Attempts
  const filteredSortedHistory = history
    .filter(attempt => {
      const title = attempt.quiz ? attempt.quiz.title : 'Deleted Quiz';
      const matchesSearch = title.toLowerCase().includes(historySearch.toLowerCase());
      
      const percent = attempt.percentage;
      if (historyFilter === 'perfect') return matchesSearch && percent === 100;
      if (historyFilter === 'passed') return matchesSearch && percent >= 70 && percent < 100;
      if (historyFilter === 'review') return matchesSearch && percent < 70;
      return matchesSearch;
    })
    .sort((a, b) => {
      if (historySort === 'newest') return new Date(b.completedAt) - new Date(a.completedAt);
      if (historySort === 'oldest') return new Date(a.completedAt) - new Date(b.completedAt);
      if (historySort === 'scoreHigh') return b.percentage - a.percentage;
      if (historySort === 'scoreLow') return a.percentage - b.percentage;
      return 0;
    });

  if (loading) {
    return <Loading message="Loading dashboard statistics..." />;
  }

  return (
    <div className="py-2 animate-fade-in max-w-6xl mx-auto">
      {/* Profile summary header */}
      <section className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 sm:p-8 rounded-2xl mb-10 gap-6 bg-white border border-zinc-200/80 shadow-sm shadow-zinc-100/10">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center text-lg font-bold text-zinc-700 shrink-0">
            {user?.username?.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-title text-xl font-bold text-zinc-900 tracking-tight">{user?.username}</h2>
              <span className="inline-flex items-center gap-1 rounded bg-brand-primary/10 px-2 py-0.5 text-[9px] font-bold text-brand-primary uppercase tracking-wider">
                Member
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-1">{user?.email}</p>
          </div>
        </div>

        {/* Real-world streaks / stats indicators */}
        <div className="grid grid-cols-3 gap-6 sm:gap-10 border-t border-zinc-105 md:border-t-0 pt-6 md:pt-0 w-full md:w-auto">
          <div className="text-left md:text-center">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">Pass rate</span>
            <div className="flex items-baseline justify-start md:justify-center gap-1">
              <LuPercent size={12} className="text-brand-accent self-center" />
              <span className="text-xl sm:text-2xl font-extrabold text-zinc-900 font-title leading-none">
                {history.length > 0 ? `${animatedStats.avgScore}` : '--'}
              </span>
            </div>
          </div>
          <div className="text-left md:text-center">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">Created</span>
            <div className="flex items-baseline justify-start md:justify-center gap-1">
              <LuGraduationCap size={14} className="text-brand-primary self-center" />
              <span className="text-xl sm:text-2xl font-extrabold text-zinc-900 font-title leading-none">{animatedStats.createdCount}</span>
            </div>
          </div>
          <div className="text-left md:text-center">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">Perfect score</span>
            <div className="flex items-baseline justify-start md:justify-center gap-1">
              <LuFlame size={14} className="text-amber-500 self-center" />
              <span className="text-xl sm:text-2xl font-extrabold text-zinc-900 font-title leading-none">{animatedStats.perfectAttempts}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Selector */}
      <div className="flex border-b border-zinc-200/80 mb-8 gap-2">
        <button
          onClick={() => setActiveTab('quizzes')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'quizzes'
              ? 'border-brand-primary text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <LuBookOpen size={14} />
          <span>Created challenges</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'border-brand-primary text-zinc-900'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <LuHistory size={14} />
          <span>Attempts history</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-brand-error/10 text-brand-error border border-brand-error/15 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Quizzes Tab */}
      {activeTab === 'quizzes' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-title font-bold text-lg text-zinc-900">Quizzes published by you</h3>
            <Link
              to="/create-quiz"
              className="flex items-center gap-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition-all active:scale-95 shadow"
            >
              <LuCirclePlus size={14} />
              <span>Create Challenge</span>
            </Link>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6 select-none">
            <div className="flex-grow bg-white border border-zinc-205 rounded-xl px-4 py-2.5 flex items-center gap-3">
              <LuSearch size={16} className="text-zinc-400 shrink-0" />
              <input
                type="text"
                placeholder="Search your quizzes..."
                value={quizSearch}
                onChange={(e) => setQuizSearch(e.target.value)}
                className="w-full bg-transparent border-none text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
            </div>
            
            <div className="bg-white border border-zinc-205 rounded-xl px-4 py-2 flex items-center gap-2 shrink-0">
              <LuListFilter size={14} className="text-zinc-400" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Sort:</span>
              <select
                value={quizSort}
                onChange={(e) => setQuizSort(e.target.value)}
                className="bg-transparent border-none text-xs text-zinc-800 font-bold focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title A-Z</option>
                <option value="questions">Questions Count</option>
              </select>
            </div>
          </div>

          {filteredSortedQuizzes.length === 0 ? (
            <div className="premium-card text-center py-20 px-6 rounded-xl flex flex-col items-center justify-center border border-dashed border-zinc-205 bg-white">
              <LuBookOpen size={40} className="text-zinc-400 mb-4 stroke-[1.25]" />
              <h4 className="font-title font-bold text-base text-zinc-800 mb-2">No challenges found</h4>
              <p className="text-xs text-zinc-500 max-w-sm mb-6 leading-relaxed">
                {quizSearch ? `We couldn't find any quizzes matching "${quizSearch}"` : 'Build customized multiple-choice quizzes and share the access links with other learners.'}
              </p>
              {!quizSearch && (
                <Link
                  to="/create-quiz"
                  className="rounded-lg bg-zinc-900 hover:bg-zinc-850 px-5 py-2.5 text-xs font-bold text-white transition-all cursor-pointer shadow-sm"
                >
                  Create a quiz
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredSortedQuizzes.map((quiz) => (
                <QuizCard
                  key={quiz._id}
                  quiz={quiz}
                  onDelete={handleDeleteQuiz}
                  isCreatorView={true}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div>
          <h3 className="font-title font-bold text-lg text-zinc-900 mb-6">Attempt Logs</h3>

          {/* Search, Filter & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6 select-none">
            <div className="flex-grow bg-white border border-zinc-205 rounded-xl px-4 py-2.5 flex items-center gap-3">
              <LuSearch size={16} className="text-zinc-400 shrink-0" />
              <input
                type="text"
                placeholder="Search attempts by title..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full bg-transparent border-none text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
            </div>

            <div className="flex gap-4 flex-wrap sm:flex-nowrap shrink-0">
              <div className="bg-white border border-zinc-205 rounded-xl px-4 py-2 flex items-center gap-2">
                <LuFilter size={14} className="text-zinc-400" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Status:</span>
                <select
                  value={historyFilter}
                  onChange={(e) => setHistoryFilter(e.target.value)}
                  className="bg-transparent border-none text-xs text-zinc-800 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="perfect">Perfect (100%)</option>
                  <option value="passed">Passed (&gt;=70%)</option>
                  <option value="review">Review Needed (&lt;70%)</option>
                </select>
              </div>

              <div className="bg-white border border-zinc-205 rounded-xl px-4 py-2 flex items-center gap-2">
                <LuListFilter size={14} className="text-zinc-400" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Sort:</span>
                <select
                  value={historySort}
                  onChange={(e) => setHistorySort(e.target.value)}
                  className="bg-transparent border-none text-xs text-zinc-800 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="scoreHigh">Score: High-Low</option>
                  <option value="scoreLow">Score: Low-High</option>
                </select>
              </div>
            </div>
          </div>

          {filteredSortedHistory.length === 0 ? (
            <div className="premium-card text-center py-20 px-6 rounded-xl flex flex-col items-center justify-center border border-dashed border-zinc-205 bg-white">
              <LuAward size={40} className="text-zinc-400 mb-4 stroke-[1.25]" />
              <h4 className="font-title font-bold text-base text-zinc-800 mb-2">No attempts found</h4>
              <p className="text-xs text-zinc-500 max-w-sm mb-6 leading-relaxed">
                {historySearch || historyFilter !== 'all' 
                  ? "We couldn't find any attempts matching your query filters." 
                  : "Take quiz challenges from the community to test your capabilities and see your logs populate."}
              </p>
              {!historySearch && historyFilter === 'all' && (
                <Link
                  to="/quizzes"
                  className="rounded-lg bg-zinc-900 hover:bg-zinc-850 px-5 py-2.5 text-xs font-bold text-white transition-all cursor-pointer shadow-sm"
                >
                  Browse quizzes
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredSortedHistory.map((attempt) => {
                const isPerfect = attempt.percentage === 100;
                const isPassed = attempt.percentage >= 70;
                
                return (
                  <div
                    key={attempt._id}
                    className="premium-card flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-xl gap-4 border border-zinc-205 shadow-sm animate-fade-in"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-title font-bold text-sm text-zinc-800">
                          {attempt.quiz ? attempt.quiz.title : 'Deleted Quiz'}
                        </h4>
                        
                        {isPerfect ? (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-100 px-1.5 py-0.2 text-[8px] font-bold text-amber-700 uppercase tracking-wider">
                            Perfect
                          </span>
                        ) : isPassed ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-100 px-1.5 py-0.2 text-[8px] font-bold text-emerald-700 uppercase tracking-wider">
                            Passed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-100 px-1.5 py-0.2 text-[8px] font-bold text-red-650 uppercase tracking-wider">
                            Review needed
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] text-zinc-405">
                        Completed on{' '}
                        {new Date(attempt.completedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        at{' '}
                        {new Date(attempt.completedAt).toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t border-zinc-100 sm:border-none pt-3 sm:pt-0">
                      <div className="flex flex-col items-start sm:items-end">
                        <span
                          className={`text-base font-extrabold ${
                            isPerfect
                              ? 'text-amber-600'
                              : isPassed
                              ? 'text-brand-success'
                              : 'text-brand-error'
                          }`}
                        >
                          {attempt.percentage}%
                        </span>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          {attempt.score} / {attempt.totalQuestions} Correct
                        </span>
                      </div>

                      {attempt.quiz && (
                        <Link
                          to={`/quizzes/${attempt.quiz._id}`}
                          className="rounded-lg bg-zinc-105 border border-zinc-200 hover:bg-zinc-200 text-zinc-700 px-3.5 py-2 text-[11px] font-bold tracking-wide transition-all cursor-pointer"
                        >
                          Retake
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
