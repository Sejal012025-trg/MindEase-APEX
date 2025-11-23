import React, { useState, useRef, useEffect } from 'react';

const BubblePopGame = ({ onBack }) => {
  const [popped, setPopped] = useState(Array(100).fill(false));
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContextRef = useRef(null);

  // Initialize Web Audio API for sound effects
  useEffect(() => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
      console.log('Web Audio API not supported');
    }
  }, []);

  // Play bubble pop sound
  const playPopSound = () => {
    if (!soundEnabled || !audioContextRef.current) return;

    try {
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Create a pleasant "pop" sound
      oscillator.frequency.setValueAtTime(800, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.1);
    } catch (error) {
      console.log('Sound playback failed');
    }
  };

  const handlePop = (index) => {
    playPopSound();
    setPopped(prev => {
      const newPopped = [...prev];
      newPopped[index] = true;
      return newPopped;
    });
  };

  const resetBubbles = () => {
    setPopped(Array(100).fill(false));
  };

  const poppedCount = popped.filter(Boolean).length;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          ← Back to Hub
        </button>
        <div className="flex items-center space-x-4">
          <span className="text-lg font-semibold text-gray-700">
            Popped: {poppedCount}/100
          </span>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              soundEnabled ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
            }`}
          >
            {soundEnabled ? '🔊 Sound On' : '🔇 Sound Off'}
          </button>
          <button
            onClick={resetBubbles}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Reset Bubbles
          </button>
        </div>
      </div>

      {/* Game Title and Instructions */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Mindful Bubble Pop</h2>
        <p className="text-gray-600">
          Click the bubbles to pop them. Focus on the satisfying action and let your mind relax.
        </p>
      </div>

      {/* Bubble Grid */}
      <div className="grid grid-cols-10 gap-2 justify-items-center bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-xl shadow-inner">
        {popped.map((isPoppedBubble, index) => (
          <div
            key={index}
            onClick={() => !isPoppedBubble && handlePop(index)}
            className={`
              w-12 h-12 rounded-full transition-all duration-200 transform
              ${isPoppedBubble 
                ? 'bg-white border-2 border-blue-400 scale-75 opacity-50' 
                : 'bg-blue-400 cursor-pointer hover:bg-blue-500 hover:scale-110 shadow-lg'
              }
            `}
            style={{
              background: isPoppedBubble 
                ? 'transparent' 
                : `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), rgba(59,130,246,0.9))`
            }}
          />
        ))}
      </div>

      {/* Completion Message */}
      {poppedCount === 100 && (
        <div className="mt-6 text-center p-4 bg-green-100 border border-green-300 rounded-lg">
          <h3 className="text-xl font-bold text-green-800 mb-2">
            🎉 All Bubbles Popped!
          </h3>
          <p className="text-green-700">
            Great job! You've completed the bubble popping exercise. How do you feel?
          </p>
        </div>
      )}
    </div>
  );
};

export default BubblePopGame;