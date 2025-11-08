
import React from 'react';
import type { Chapter } from '../types';
import { Volume2, VolumeX, Loader } from 'lucide-react';

interface StoryPageProps {
  chapter: Chapter;
  image: string | null;
  onChoice: (choice: string) => void;
  onToggleAudio: () => void;
  audioEnabled: boolean;
  isNarrating: boolean;
}

const StoryPage: React.FC<StoryPageProps> = ({ chapter, image, onChoice, onToggleAudio, audioEnabled, isNarrating }) => {
  const hasDialogue = chapter.dialogue && chapter.dialogue.trim() !== '';

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 md:p-8 overflow-hidden">
      <style>{`
        @keyframes slow-pan {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-slow-pan {
          animation: slow-pan 90s ease-in-out infinite;
        }
      `}</style>

      {image && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out animate-slow-pan"
          style={{ backgroundImage: `url(${image})`, transform: 'scale(1.1)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40"></div>
        </div>
      )}
      
      <div className="relative z-10 text-white max-w-4xl w-full flex flex-col items-center animate-fadeIn text-center">
        <div className="bg-black/60 backdrop-blur-sm p-6 md:p-10 rounded-lg shadow-2xl shadow-black/50 border border-gray-800">
          <h2 className="text-4xl md:text-5xl font-marhey mb-6 text-red-600">
            {chapter.title}
          </h2>
          <p className="text-lg md:text-xl font-cairo mb-6 leading-relaxed whitespace-pre-line">
            {chapter.scene}
          </p>
          {hasDialogue && (
            <div className="border-t-2 border-red-800/50 pt-6 mt-6">
                <p className="text-lg md:text-xl font-cairo italic text-red-300 leading-relaxed whitespace-pre-line">
                    "{chapter.dialogue}"
                </p>
            </div>
          )}

          <div className="mt-10 space-y-4 flex flex-col items-center">
            {chapter.isFinal ? (
              <p className="text-3xl font-marhey text-red-500 animate-pulse">النهاية</p>
            ) : (
              chapter.choices.map((choice, index) => (
                <button
                  key={index}
                  onClick={() => onChoice(choice)}
                  className="w-full max-w-md bg-gray-900/70 hover:bg-red-900/80 border border-gray-700 hover:border-red-700 text-white font-cairo py-3 px-6 rounded-lg text-lg transition-all duration-300 ease-in-out transform hover:-translate-y-1"
                >
                  {choice}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <button
        onClick={onToggleAudio}
        className="absolute top-4 right-4 z-20 p-3 bg-black/50 rounded-full text-white hover:bg-red-800/70 transition-colors flex items-center justify-center"
        aria-label="Toggle narration"
      >
        {isNarrating ? <Loader size={24} className="animate-spin" /> : (audioEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />)}
      </button>
    </div>
  );
};

export default StoryPage;
