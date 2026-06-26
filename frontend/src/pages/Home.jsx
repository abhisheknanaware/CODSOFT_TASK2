import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LuBrain, LuCircleHelp, LuClock, LuChartColumn, LuArrowRight, LuCheck, LuX, LuShield, LuArrowUpRight } from 'react-icons/lu';

const Home = () => {
  const { user } = useAuth();
  
  // Interactive demo state for the hero preview
  const [selectedDemoIdx, setSelectedDemoIdx] = useState(null);
  const correctDemoIdx = 1; // <svg> is correct

  const demoOptions = [
    { text: '<canvas>', note: 'Used for raster graphics/scripting' },
    { text: '<svg>', note: 'Correct! Native XML-based vector graphics' },
    { text: '<vector>', note: 'Not a valid HTML5 element' },
    { text: '<paint>', note: 'Not a valid HTML5 element' }
  ];

  return (
    <div className="py-2 sm:py-6 max-w-6xl mx-auto text-zinc-900">
      {/* Hero Grid Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24 mt-6">
        <div className="lg:col-span-7 text-left flex flex-col items-start">
          <div className="inline-flex items-center gap-2 rounded-full bg-zinc-100 border border-zinc-200 px-3.5 py-1.5 text-[10px] font-bold text-zinc-650 mb-6 uppercase tracking-wider">
            <LuBrain size={13} className="text-brand-primary" />
            <span>Open & Free Quiz Platform</span>
          </div>

          <h1 className="font-title text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-[1.08] text-zinc-900">
            Welcome to <br />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-pink-600 bg-clip-text text-transparent">
              QuizQuest Creator.
            </span>
          </h1>

          <p className="text-zinc-650 text-sm sm:text-base max-w-lg mb-8 leading-relaxed">
            Create custom multiple-choice quizzes, test your knowledge, and review your scores instantly. Add timers to test your speed under pressure.
          </p>

          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <Link
              to="/quizzes"
              className="flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-3.5 text-xs font-bold transition-all hover:-translate-y-0.5 w-full sm:w-auto cursor-pointer shadow shadow-zinc-900/10 active:scale-95"
            >
              <span>Browse & Take Quizzes</span>
              <LuArrowRight size={14} />
            </Link>
            {user ? (
              <Link
                to="/create-quiz"
                className="flex items-center justify-center gap-1.5 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-600 px-6 py-3.5 text-xs font-bold transition-all w-full sm:w-auto cursor-pointer active:scale-95"
              >
                <span>Create a Quiz</span>
              </Link>
            ) : (
              <Link
                to="/register"
                className="flex items-center justify-center gap-1.5 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-600 px-6 py-3.5 text-xs font-bold transition-all w-full sm:w-auto cursor-pointer active:scale-95"
              >
                <span>Sign Up to Create Quizzes</span>
              </Link>
            )}
          </div>
        </div>

        {/* Live Hero Demo Card */}
        <div className="lg:col-span-5 w-full">
          <div className="premium-card p-6 rounded-2xl relative shadow-md">
            <div className="absolute -top-3 left-6 bg-brand-primary text-white font-title text-[9px] font-bold uppercase px-2.5 py-0.5 rounded tracking-widest shadow-md">
              Try It Out
            </div>

            <div className="flex justify-between items-center mb-6 mt-2">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Sample Question</span>
              <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded font-bold tracking-wide">Timed Quiz</span>
            </div>

            <h3 className="font-title font-bold text-sm text-zinc-800 mb-5 leading-snug">
              Which HTML5 element is specifically designed for rendering scale-invariant vector graphics?
            </h3>

            <div className="flex flex-col gap-2.5 mb-4">
              {demoOptions.map((opt, idx) => {
                const isSelected = selectedDemoIdx === idx;
                const isCorrect = idx === correctDemoIdx;
                let btnStyle = 'w-full text-left flex items-center justify-between rounded-lg border px-4 py-3.5 text-xs transition-all duration-150 cursor-pointer ';
                let icon = null;

                if (selectedDemoIdx !== null) {
                  if (isSelected) {
                    if (isCorrect) {
                      btnStyle += 'border-brand-success bg-brand-success/5 text-brand-success';
                      icon = <LuCheck size={14} className="text-brand-success" />;
                    } else {
                      btnStyle += 'border-brand-error bg-brand-error/5 text-brand-error';
                      icon = <LuX size={14} className="text-brand-error" />;
                    }
                  } else if (isCorrect) {
                    btnStyle += 'border-brand-success bg-brand-success/5 text-brand-success';
                    icon = <LuCheck size={14} className="text-brand-success" />;
                  } else {
                    btnStyle += 'opacity-40 border-zinc-200 text-zinc-400';
                  }
                } else {
                  btnStyle += 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectedDemoIdx === null && setSelectedDemoIdx(idx)}
                    className={btnStyle}
                  >
                    <div className="flex flex-col text-left">
                      <span className="font-semibold">{opt.text}</span>
                      {selectedDemoIdx !== null && isCorrect && (
                        <span className="text-[9px] text-zinc-400 mt-0.5">{opt.note}</span>
                      )}
                    </div>
                    {icon}
                  </button>
                );
              })}
            </div>

            <div className="text-center pt-2 border-t border-zinc-100">
              <span className="text-[10px] text-zinc-500 font-medium">
                {selectedDemoIdx === null 
                  ? 'Select an option to test the grading interface' 
                  : selectedDemoIdx === correctDemoIdx 
                    ? '🎉 Correct! That was a simple demonstration.' 
                    : '😅 Incorrect! The correct answer is <svg>.'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Slim stats summary banner */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 px-8 bg-white border border-zinc-200/80 rounded-2xl mb-24 relative overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <div className="text-center md:text-left md:border-r border-zinc-100 last:border-r-0 last:pr-0 py-1">
          <span className="block text-2xl sm:text-3xl font-extrabold text-zinc-950 font-title tracking-tight leading-none">12k+</span>
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-2 block">Attempts Graded</span>
        </div>
        <div className="text-center md:text-left md:border-r border-zinc-100 last:border-r-0 last:pr-0 py-1">
          <span className="block text-2xl sm:text-3xl font-extrabold text-zinc-950 font-title tracking-tight leading-none">840+</span>
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-2 block">Creators Active</span>
        </div>
        <div className="text-center md:text-left md:border-r border-zinc-100 last:border-r-0 last:pr-0 py-1">
          <span className="block text-2xl sm:text-3xl font-extrabold text-zinc-950 font-title tracking-tight leading-none">&lt; 100ms</span>
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-2 block">Grading Speed</span>
        </div>
        <div className="text-center md:text-left py-1 flex flex-col items-center md:items-start justify-center">
          <span className="inline-flex items-center gap-1 text-sm font-extrabold text-brand-success font-title tracking-tight">
            <LuShield size={14} />
            <span>Secure Checks</span>
          </span>
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-2 block">Anti-Cheat Active</span>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mb-16 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-92 h-92 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

        <div className="text-center max-w-lg mx-auto mb-16">
          <span className="text-[10px] font-bold text-brand-primary uppercase tracking-widest block mb-2">Capabilities</span>
          <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            Built for modern learning
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-md mx-auto mt-2">
            Create custom learning checks, practice exam material, or just challenge friends with trivia collections.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to={user ? "/create-quiz" : "/register"} className="premium-card p-8 rounded-2xl flex flex-col items-start text-left group hover:-translate-y-1.5 transition-all">
            <div className="w-11 h-11 rounded-xl bg-white border border-zinc-150 shadow-sm flex items-center justify-center text-brand-primary mb-6 transition-all group-hover:border-zinc-200">
              <LuCircleHelp size={22} />
            </div>
            <h3 className="font-title font-bold text-base text-zinc-900 mb-2 group-hover:text-brand-primary transition-colors">Quiz Creation</h3>
            <p className="text-xs text-zinc-500 leading-relaxed mb-6">
              Add multiple questions, toggle options, edit configurations dynamically, and select the correct answer key in a unified builder.
            </p>
            <div className="mt-auto pt-4 border-t border-zinc-100/60 w-full flex items-center gap-1.5 text-[10px] font-bold text-brand-primary uppercase tracking-wider group-hover:text-brand-primary-hover">
              <span>Get started</span>
              <LuArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link to="/quizzes" className="premium-card p-8 rounded-2xl flex flex-col items-start text-left group hover:-translate-y-1.5 transition-all">
            <div className="w-11 h-11 rounded-xl bg-white border border-zinc-150 shadow-sm flex items-center justify-center text-brand-accent mb-6 transition-all group-hover:border-zinc-200">
              <LuClock size={22} />
            </div>
            <h3 className="font-title font-bold text-base text-zinc-900 mb-2 group-hover:text-brand-primary transition-colors">Quiz Taking</h3>
            <p className="text-xs text-zinc-500 leading-relaxed mb-6">
              Display questions one at a time under pressure. Timers automatically submit your selected options once the countdown reaches zero.
            </p>
            <div className="mt-auto pt-4 border-t border-zinc-100/60 w-full flex items-center gap-1.5 text-[10px] font-bold text-brand-primary uppercase tracking-wider group-hover:text-brand-primary-hover">
              <span>Browse decks</span>
              <LuArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link to={user ? "/dashboard" : "/login"} className="premium-card p-8 rounded-2xl flex flex-col items-start text-left group hover:-translate-y-1.5 transition-all">
            <div className="w-11 h-11 rounded-xl bg-white border border-zinc-150 shadow-sm flex items-center justify-center text-brand-success mb-6 transition-all group-hover:border-zinc-200">
              <LuChartColumn size={22} />
            </div>
            <h3 className="font-title font-bold text-base text-zinc-900 mb-2 group-hover:text-brand-primary transition-colors">Quiz Results</h3>
            <p className="text-xs text-zinc-500 leading-relaxed mb-6">
              Review correct keys immediately. See your past attempt history, percentage progress, and pass status rates directly in your dashboard.
            </p>
            <div className="mt-auto pt-4 border-t border-zinc-100/60 w-full flex items-center gap-1.5 text-[10px] font-bold text-brand-primary uppercase tracking-wider group-hover:text-brand-primary-hover">
              <span>View scorecard</span>
              <LuArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
