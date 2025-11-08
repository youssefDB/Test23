
import React from 'react';

const Spinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-red-500 animate-fadeIn">
      <div className="w-24 h-24 border-8 border-gray-900 border-t-red-700 rounded-full animate-spin mb-6"></div>
      <h2 className="text-2xl font-marhey tracking-widest">الظلال تتهامس...</h2>
    </div>
  );
};

export default Spinner;
