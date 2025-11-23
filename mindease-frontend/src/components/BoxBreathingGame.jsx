import React, { useState, useEffect } from 'react';

const BoxBreathingGame = ({ onBack }) => {
  const [text, setText] = useState('Get Ready...');
  const [isActive, setIsActive] = useState(false);
  const [dotPosition, setDotPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let interval;
    
    if (isActive) {
      let step = 0;
      interval = setInterval(() => {
        switch (step % 4) {
          case 0:
            setText('Breathe In');
            animateDot('right');
            break;
          case 1:
            setText('Hold');
            animateDot('down');
            break;
          case 2:
            setText('Breathe Out');
            animateDot('left');
            break;
          case 3:
            setText('Hold');
            animateDot('up');
            break;
          default:
            break;
        }
        step++;
      }, 4000);
    }

    return () => clearInterval(interval);
  }, [isActive]);

  const animateDot = (direction) => {
    const boxSize = 320; // Match the updated box size
    setDotPosition(prev => {
      switch (direction) {
        case 'right':
          return { x: boxSize, y: 0 };
        case 'down':
          return { x: boxSize, y: boxSize };
        case 'left':
          return { x: 0, y: boxSize };
        case 'up':
          return { x: 0, y: 0 };
        default:
          return prev;
      }
    });
  };

  const startBreathing = () => {
    setIsActive(true);
    setDotPosition({ x: 0, y: 0 });
    setText('Breathe In');
    animateDot('right');
  };

  const stopBreathing = () => {
    setIsActive(false);
    setText('Get Ready...');
    setDotPosition({ x: 0, y: 0 });
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          ← Back to Hub
        </button>
        <div className="flex space-x-3">
          <button
            onClick={startBreathing}
            disabled={isActive}
            className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Start
          </button>
          <button
            onClick={stopBreathing}
            disabled={!isActive}
            className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Stop
          </button>
        </div>
      </div>

      {/* Game Title and Instructions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Box Breathing Guide</h2>
        <p className="text-gray-600 mb-4">
          Follow the dot as it traces the box. Each side represents 4 seconds of breathing.
        </p>
        <div className="text-sm text-gray-500">
          <p>• Top side: Breathe In (4s)</p>
          <p>• Right side: Hold (4s)</p>
          <p>• Bottom side: Breathe Out (4s)</p>
          <p>• Left side: Hold (4s)</p>
        </div>
      </div>

      {/* Breathing Animation */}
      <div className="flex flex-col items-center mb-8">
        {/* The Box */}
        <div className="relative">
          <div 
            className="border-4 border-blue-400 bg-blue-50 bg-opacity-30 rounded-lg"
            style={{ width: '320px', height: '320px' }}
          >
            {/* The Moving Dot */}
            <div
              className="absolute w-6 h-6 bg-blue-600 rounded-full shadow-lg transition-all duration-[4000ms] ease-linear"
              style={{
                left: `${dotPosition.x}px`,
                top: `${dotPosition.y}px`,
                transform: 'translate(-50%, -50%)'
              }}
            />
            
            {/* Corner markers to show the path */}
            <div className="absolute w-2 h-2 bg-blue-300 rounded-full" style={{ left: '-4px', top: '-4px' }}></div>
            <div className="absolute w-2 h-2 bg-blue-300 rounded-full" style={{ right: '-4px', top: '-4px' }}></div>
            <div className="absolute w-2 h-2 bg-blue-300 rounded-full" style={{ right: '-4px', bottom: '-4px' }}></div>
            <div className="absolute w-2 h-2 bg-blue-300 rounded-full" style={{ left: '-4px', bottom: '-4px' }}></div>
          </div>
        </div>

        {/* Breathing Instructions */}
        <div className="mt-8">
          <h3 className="text-3xl font-bold text-blue-700 mb-2">
            {text}
          </h3>
          {isActive && (
            <div className="text-lg text-gray-600">
              Focus on your breath and follow the rhythm
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
        <h4 className="font-semibold text-blue-800 mb-2">💡 Tips for Box Breathing:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Find a comfortable seated position</li>
          <li>• Place one hand on your chest, one on your stomach</li>
          <li>• Breathe deeply so your stomach rises more than your chest</li>
          <li>• Practice for 5-10 minutes for maximum benefit</li>
        </ul>
      </div>
    </div>
  );
};

export default BoxBreathingGame;