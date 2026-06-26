import React from 'react';
import { LuLoaderCircle } from 'react-icons/lu';

const Loading = ({ message = 'Loading content...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 min-h-[40vh]">
      <LuLoaderCircle size={36} className="animate-spin-custom text-brand-primary mb-4" />
      <p className="text-sm text-text-secondary font-medium tracking-wide">{message}</p>
    </div>
  );
};

export default Loading;
