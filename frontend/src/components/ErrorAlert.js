import React from 'react';
import { AlertCircle, X } from 'lucide-react';

const ErrorAlert = ({ error, onClose }) => {
  if (!error) return null;

  return (
    <div className="rounded-2xl p-4 mb-4 bg-white/5 border border-red-400/30 text-white backdrop-blur-xl">
      <div className="flex items-start">
        <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 mr-3 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="text-sm font-medium text-white">Error</h3>
          <p className="text-sm text-white/80 mt-1">{error}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-3 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorAlert;

