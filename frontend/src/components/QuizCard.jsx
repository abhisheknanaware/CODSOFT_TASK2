import React from 'react';
import { Link } from 'react-router-dom';
import { LuCircleHelp, LuClock, LuUser, LuTrash2, LuArrowUpRight } from 'react-icons/lu';

const QuizCard = ({ quiz, onDelete, isCreatorView = false }) => {
  const { _id, title, description, creator, timer, questions } = quiz;

  return (
    <div className="premium-card flex flex-col justify-between p-6 rounded-xl h-full relative group">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
            <LuCircleHelp size={10} className="text-zinc-500" />
            {questions ? `${questions.length} Questions` : 'Quiz'}
          </span>
          {timer && (
            <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 uppercase tracking-wider border border-amber-100">
              <LuClock size={10} className="text-amber-600" />
              {timer} mins
            </span>
          )}
        </div>

        <h3 className="font-title font-bold text-base text-zinc-900 mb-1.5 group-hover:text-brand-primary transition-colors flex items-center gap-1">
          <span>{title}</span>
          <LuArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-brand-primary" />
        </h3>
        <p className="text-xs text-zinc-600 mb-6 line-clamp-2 leading-relaxed">
          {description || 'No description provided.'}
        </p>
      </div>

      <div className="mt-auto">
        <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <div className="w-5 h-5 rounded-full bg-zinc-150 flex items-center justify-center text-[8px] font-bold text-zinc-600 uppercase border border-zinc-200">
              {creator?.username?.substring(0, 2) || 'AN'}
            </div>
            <span>By <strong className="text-zinc-700 font-semibold">{creator?.username || 'Anonymous'}</strong></span>
          </div>

          <div className="flex gap-2 shrink-0">
            <Link
              to={`/quizzes/${_id}`}
              className="rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white px-3.5 py-1.5 text-[11px] font-bold transition-all hover:-translate-y-0.5 cursor-pointer shadow-sm shadow-brand-primary/10"
            >
              Start
            </Link>
            {isCreatorView && onDelete && (
              <button
                onClick={() => onDelete(_id)}
                className="rounded-lg bg-red-50 hover:bg-red-100/80 px-2.5 py-1.5 text-red-650 border border-red-100 transition-all cursor-pointer"
                title="Delete Quiz"
              >
                <LuTrash2 size={12} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizCard;
