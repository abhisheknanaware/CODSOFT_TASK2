import React, { useState, useEffect } from 'react';
import QuizCard from '../components/QuizCard.jsx';
import Loading from '../components/Loading.jsx';
import { LuSearch, LuCircleHelp } from 'react-icons/lu';

const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch('/api/quizzes');
        const data = await response.json();

        if (response.ok) {
          setQuizzes(data);
        } else {
          setError(data.message || 'Failed to fetch quizzes list.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load quizzes. Please check your network connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const filteredQuizzes = quizzes.filter((quiz) =>
    quiz.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <Loading message="Retrieving quizzes list..." />;
  }

  return (
    <div className="animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col mb-10">
        <h2 className="font-title text-3xl font-extrabold text-zinc-900 tracking-tight mb-2">Explore Quizzes</h2>
        <p className="text-sm text-zinc-500 leading-relaxed">Browse available quizzes created by the community and test your knowledge.</p>
      </div>

      {/* Search Bar Section */}
      <div className="premium-card px-5 py-4 rounded-xl mb-8 flex items-center gap-4">
        <LuSearch size={18} className="text-zinc-400 shrink-0" />
        <input
          type="text"
          className="w-full bg-transparent border-none py-0 text-sm sm:text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
          placeholder="Search quizzes by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {error && (
        <div className="p-4 bg-brand-error/10 text-brand-error border border-brand-error/15 rounded-lg mb-8 text-sm">
          {error}
        </div>
      )}

      {filteredQuizzes.length === 0 ? (
        <div className="premium-card text-center py-20 px-6 rounded-xl flex flex-col items-center justify-center border border-dashed border-zinc-200 bg-white">
          <LuCircleHelp size={40} className="text-zinc-400 mb-4 stroke-[1.25]" />
          <h3 className="font-title font-bold text-base text-zinc-800 mb-2">No Quizzes Found</h3>
          <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
            {searchQuery ? `We couldn't find any quizzes matching "${searchQuery}"` : 'No quizzes have been created yet. Be the first to publish one!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizList;
