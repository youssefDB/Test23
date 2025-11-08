
import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { GameState, Chapter } from './types';
import { COVER_DATA, INITIAL_CHAPTER } from './constants';
import * as geminiService from './services/geminiService';
import CoverPage from './components/CoverPage';
import StoryPage from './components/StoryPage';
import Spinner from './components/Spinner';

// Helper function to decode base64 string to Uint8Array
function decode(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper function to decode raw PCM audio data into an AudioBuffer
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('cover');
  const [storyHistory, setStoryHistory] = useState<Chapter[]>([INITIAL_CHAPTER]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNarrating, setIsNarrating] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const currentChapter = storyHistory[storyHistory.length - 1];

  const stopNarration = useCallback(() => {
    if (audioSourceRef.current) {
      audioSourceRef.current.stop();
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
      setIsNarrating(false);
    }
  }, []);

  const playNarration = useCallback(async (base64Audio: string) => {
    if (!audioEnabled || !base64Audio) return;

    stopNarration();

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const context = audioContextRef.current;
    if (context.state === 'suspended') {
      await context.resume();
    }
    
    setIsNarrating(true);
    try {
      const audioBytes = decode(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, context, 24000, 1);
      
      const source = context.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(context.destination);
      source.onended = () => {
          setIsNarrating(false);
          audioSourceRef.current = null;
      };
      source.start();
      audioSourceRef.current = source;
    } catch (error) {
      console.error("Failed to play narration:", error);
      setErrorMessage("حدث خطأ أثناء تشغيل السرد الصوتي.");
      setIsNarrating(false);
    }
  }, [audioEnabled, stopNarration]);

  const handleStartGame = useCallback(async () => {
    setGameState('loading');
    setErrorMessage(null);
    try {
      const [imageUrl, audioData] = await Promise.all([
        geminiService.generateImage(INITIAL_CHAPTER.image_prompt),
        geminiService.generateSpeech(INITIAL_CHAPTER)
      ]);
      setCurrentImage(imageUrl);
      setGameState('playing');
      playNarration(audioData);
    } catch (error) {
      console.error(error);
      setErrorMessage("فشل في بدء القصة. الرجاء المحاولة مرة أخرى.");
      setGameState('error');
    }
  }, [playNarration]);

  const handlePlayerChoice = useCallback(async (choice: string) => {
    stopNarration();
    setGameState('loading');
    setErrorMessage(null);
    try {
      const nextChapter = await geminiService.generateNextChapter(storyHistory, choice);
      const newHistory = [...storyHistory, nextChapter];
      setStoryHistory(newHistory);
      
      const [imageUrl, audioData] = await Promise.all([
        geminiService.generateImage(nextChapter.image_prompt),
        geminiService.generateSpeech(nextChapter)
      ]);
      
      setCurrentImage(imageUrl);
      setGameState('playing');
      playNarration(audioData);
    } catch (error) {
      console.error(error);
      setErrorMessage("انقطعت الهمسات... حدث خطأ في إكمال القصة.");
      setGameState('error');
    }
  }, [storyHistory, playNarration, stopNarration]);

  const handleToggleAudio = () => {
    setAudioEnabled(prev => {
      const newState = !prev;
      if (!newState) {
        stopNarration();
      }
      return newState;
    });
  };

  useEffect(() => {
    // Cleanup audio context on unmount
    return () => {
      stopNarration();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, [stopNarration]);
  
  const renderContent = () => {
    switch (gameState) {
      case 'loading':
        return <Spinner />;
      case 'playing':
        return (
          <StoryPage
            chapter={currentChapter}
            image={currentImage}
            onChoice={handlePlayerChoice}
            onToggleAudio={handleToggleAudio}
            audioEnabled={audioEnabled}
            isNarrating={isNarrating}
          />
        );
      case 'error':
        // Fallthrough to cover page to show error message
      case 'cover':
      default:
        return (
          <CoverPage
            coverData={COVER_DATA}
            onStart={handleStartGame}
            onToggleAudio={handleToggleAudio}
            audioEnabled={audioEnabled}
            errorMessage={errorMessage}
          />
        );
    }
  };

  return (
    <main className="bg-black text-gray-300 min-h-screen w-full">
      {renderContent()}
    </main>
  );
};

export default App;
