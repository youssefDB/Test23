
import React, { useState, useEffect } from 'react';
import type { CoverData } from '../types';
import * as geminiService from '../services/geminiService';
import { Volume2, VolumeX } from 'lucide-react';

interface CoverPageProps {
  coverData: CoverData;
  onStart: () => void;
  onToggleAudio: () => void;
  audioEnabled: boolean;
  errorMessage: string | null;
}

const CoverPage: React.FC<CoverPageProps> = ({ coverData, onStart, onToggleAudio, audioEnabled, errorMessage }) => {
  const [backgroundImage, setBackgroundImage] = useState<string>('');
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchImage = async () => {
      try {
        const imageUrl = await geminiService.generateImage(coverData.image_prompt);
        if (isMounted) {
          setBackgroundImage(imageUrl);
          setIsLoadingImage(false);
        }
      } catch (error) {
        console.error("Failed to load cover image:", error);
        if (isMounted) {
            setIsLoadingImage(false);
        }
      }
    };

    fetchImage();
    return () => { isMounted = false; };
  }, [coverData.image_prompt]);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out"
        style={{ backgroundImage: `url(${backgroundImage})`, opacity: isLoadingImage ? 0 : 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent"></div>
      </div>

      <div className="relative z-10 text-center text-white max-w-3xl flex flex-col items-center animate-fadeIn">
        <h1 className="text-6xl md:text-8xl font-marhey mb-4 text-red-700 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
          {coverData.title}
        </h1>
        <p className="text-lg md:text-xl font-cairo mb-8 max-w-2xl text-gray-300">
          {coverData.description}
        </p>
        
        {errorMessage && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-md relative mb-6" role="alert">
                <strong className="font-bold">خطأ! </strong>
                <span className="block sm:inline">{errorMessage}</span>
            </div>
        )}

        <button
          onClick={onStart}
          className="bg-red-800 hover:bg-red-700 text-white font-bold py-3 px-12 rounded-lg text-2xl font-marhey transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg shadow-red-900/50"
        >
          ابدأ القصة
        </button>
      </div>

      <button
        onClick={onToggleAudio}
        className="absolute top-4 right-4 z-20 p-3 bg-black/50 rounded-full text-white hover:bg-red-800/70 transition-colors"
        aria-label="Toggle narration"
      >
        {audioEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
      </button>
    </div>
  );
};

export default CoverPage;
