import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { LuCheck, LuX, LuAward, LuRotateCcw, LuHouse, LuBookOpen } from 'react-icons/lu';

const QuizResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  
  // Interactive filter state: 'all' or 'incorrect'
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    // Fetch result from sessionStorage
    const storedResult = sessionStorage.getItem(`quiz_result_${id}`);
    if (storedResult) {
      setResults(JSON.parse(storedResult));
    } else {
      // If no result found in session storage, send back to quiz listing
      navigate('/quizzes', { replace: true });
    }
  }, [id, navigate]);

  if (!results) {
    return null;
  }

  const { score, totalQuestions, percentage, results: questionReviews } = results;

  // Determine message and color theme based on score percentage
  let feedbackMsg = '';
  let feedbackSubText = '';
  if (percentage >= 80) {
    feedbackMsg = 'Outstanding!';
    feedbackSubText = 'You have successfully mastered this challenge. Keep up the amazing progress!';
  } else if (percentage >= 65) {
    feedbackMsg = 'Passed';
    feedbackSubText = 'You have a solid understanding of the concepts. A bit more review and you\'ll hit 100%.';
  } else {
    feedbackMsg = 'Practice Recommended';
    feedbackSubText = 'Review the correct answer keys below, study the material, and attempt again to improve.';
  }

  // Filter reviews
  const filteredReviews = questionReviews.filter((review) => {
    if (filterType === 'incorrect') return !review.isCorrect;
    return true;
  });

  return (
    <div className="mx-auto max-w-2xl w-full px-4 py-2 animate-fade-in text-zinc-900">
      {percentage >= 90 && <ConfettiCanvas />}
      {/* Score Header Card */}
      <div className="premium-card text-center p-8 sm:p-10 rounded-xl mb-10 border border-zinc-200 shadow-sm">
        <LuAward size={40} className="text-amber-600 mx-auto mb-4 stroke-[1.25]" />
        <h2 className="font-title text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight mb-2">{feedbackMsg}</h2>
        <p className="text-xs sm:text-sm text-zinc-500 mb-8 max-w-md mx-auto leading-relaxed">{feedbackSubText}</p>

        {/* Circular Progress Score */}
        <div 
          className="relative w-32 h-32 rounded-full conic-score-circle flex items-center justify-center mx-auto mb-8 shadow-sm"
          style={{ '--percent': percentage }}
        >
          <div className="absolute w-[102px] h-[102px] bg-white rounded-full border border-zinc-100" />
          <div className="relative z-10 text-center flex flex-col items-center">
            <span className="font-title text-2xl font-extrabold text-zinc-900 leading-none">{percentage}%</span>
            <span className="text-[9px] text-zinc-500 mt-1.5 uppercase font-bold tracking-wider">
              {score} / {totalQuestions} Correct
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex justify-center gap-3 flex-wrap pt-2">
          <Link to={`/quizzes/${id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 px-4.5 py-2 text-xs font-bold text-white transition-all active:scale-95 cursor-pointer shadow shadow-zinc-900/10">
            <LuRotateCcw size={13} />
            <span>Retake Challenge</span>
          </Link>
          
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-50 border border-zinc-200 px-4.5 py-2 text-xs font-bold text-zinc-650 hover:bg-zinc-100 transition-all cursor-pointer">
            <LuHouse size={13} />
            <span>Dashboard</span>
          </Link>

          <Link to="/quizzes" className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-50 border border-zinc-200 px-4.5 py-2 text-xs font-bold text-zinc-650 hover:bg-zinc-100 transition-all cursor-pointer">
            <LuBookOpen size={13} />
            <span>Browse Quizzes</span>
          </Link>
        </div>
      </div>

      {/* Review Section */}
      <div className="flex items-center justify-between border-b border-zinc-200 pb-3 mb-6 flex-wrap gap-4">
        <h3 className="font-title font-bold text-base text-zinc-900">
          Review Answers
        </h3>
        
        {/* Toggle Filters */}
        <div className="flex items-center gap-1 bg-zinc-100 border border-zinc-200 p-1 rounded-lg shrink-0">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              filterType === 'all'
                ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            All ({questionReviews.length})
          </button>
          <button
            onClick={() => setFilterType('incorrect')}
            className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              filterType === 'incorrect'
                ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Missed ({questionReviews.filter(r => !r.isCorrect).length})
          </button>
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <div className="premium-card text-center py-12 px-6 rounded-xl border border-zinc-200 text-zinc-500 text-xs">
          {filterType === 'incorrect' 
            ? '🎉 Flawless! You didn\'t miss any questions on this quiz.' 
            : 'No questions available.'}
        </div>
      ) : (
        <div className="premium-card p-6 sm:px-8 rounded-xl border border-zinc-200 flex flex-col gap-6 shadow-sm">
          {filteredReviews.map((review, qIdx) => {
            const { questionText, options, correctAnswer, userAnswer, isCorrect } = review;
            const originalIndex = questionReviews.findIndex(r => r.questionText === questionText);

            return (
              <div key={qIdx} className="border-b border-zinc-100 pb-6 last:border-b-0 last:pb-2">
                <div className="flex justify-between items-start mb-4 gap-4">
                  <h4 className="font-title font-semibold text-xs sm:text-sm text-zinc-800 leading-relaxed max-w-[80%]">
                    {originalIndex !== -1 ? originalIndex + 1 : qIdx + 1}. {questionText}
                  </h4>
                  {userAnswer === -1 ? (
                    <span className="inline-flex items-center rounded bg-amber-50 border border-amber-100 px-2 py-0.5 text-[8px] font-bold text-amber-700 uppercase tracking-wider shrink-0 mt-0.5">
                      Unanswered
                    </span>
                  ) : isCorrect ? (
                    <span className="inline-flex items-center rounded bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[8px] font-bold text-emerald-700 uppercase tracking-wider shrink-0 mt-0.5">
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded bg-red-50 border border-red-100 px-2 py-0.5 text-[8px] font-bold text-red-650 uppercase tracking-wider shrink-0 mt-0.5">
                      Incorrect
                    </span>
                  )}
                </div>

                {/* Options Listing */}
                <div className="flex flex-col gap-2.5">
                  {options.map((option, oIdx) => {
                    let optionClass = 'flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs font-medium border transition-colors ';
                    let icon = null;
                    let indexBg = 'bg-zinc-100 text-zinc-450';

                    if (oIdx === correctAnswer) {
                      optionClass += 'bg-brand-success/5 border-brand-success/20 text-brand-success font-semibold';
                      indexBg = 'bg-brand-success text-white';
                      icon = <LuCheck size={12} className="text-brand-success shrink-0 ml-auto" />;
                    } else if (oIdx === userAnswer && !isCorrect) {
                      optionClass += 'bg-brand-error/5 border-brand-error/20 text-brand-error font-semibold';
                      indexBg = 'bg-brand-error text-white';
                      icon = <LuX size={12} className="text-brand-error shrink-0 ml-auto" />;
                    } else {
                      optionClass += 'bg-zinc-50/20 border-zinc-100 text-zinc-500';
                    }

                    return (
                      <div key={oIdx} className={optionClass}>
                        <div className={`w-5 h-5 rounded-full text-[9px] font-bold flex items-center justify-center shrink-0 ${indexBg}`}>
                          {String.fromCharCode(65 + oIdx)}
                        </div>
                        <div className="flex-grow">{option}</div>
                        {icon}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Confetti Particle Celebration Component
const ConfettiCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const colors = ['#4f46e5', '#db2777', '#0891b2', '#059669', '#d97706', '#a855f7'];
    const particles = [];
    const particleCount = 140;

    // Burst from bottom center and sides
    for (let i = 0; i < particleCount; i++) {
      const isSide = Math.random() > 0.4;
      let startX = canvas.width / 2;
      let startY = canvas.height + 20;
      let vx = (Math.random() - 0.5) * 16;
      let vy = -Math.random() * 16 - 12;

      if (isSide) {
        const leftSide = Math.random() > 0.5;
        startX = leftSide ? -10 : canvas.width + 10;
        startY = canvas.height * 0.75;
        vx = leftSide ? Math.random() * 12 + 4 : -Math.random() * 12 - 4;
        vy = -Math.random() * 12 - 8;
      }

      particles.push({
        x: startX,
        y: startY,
        vx,
        vy,
        color: colors[Math.floor(Math.random() * colors.length)],
        radius: Math.random() * 4 + 3.5,
        gravity: 0.18,
        drag: 0.985,
        opacity: 1,
        fadeSpeed: Math.random() * 0.004 + 0.003
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.opacity -= p.fadeSpeed;

        if (p.opacity > 0 && p.y < canvas.height + 50 && p.x > -50 && p.x < canvas.width + 50) {
          alive = true;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.opacity;
          ctx.fill();
        }
      });

      if (alive) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none w-full h-full"
    />
  );
};

export default QuizResults;
