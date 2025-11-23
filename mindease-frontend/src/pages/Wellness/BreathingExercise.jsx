import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BreathingExercise = () => {
  const navigate = useNavigate();
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('ready'); // ready, inhale, hold, exhale, complete
  const [seconds, setSeconds] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [technique, setTechnique] = useState('4-7-8'); // 4-7-8, box, relax
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalCycles, setTotalCycles] = useState(5);
  const audioRef = useRef(null);

  const techniques = {
    '4-7-8': {
      name: '4-7-8 Breathing',
      description: 'Inhale for 4 seconds, hold for 7, exhale for 8. Great for anxiety and sleep.',
      phases: [
        { name: 'inhale', duration: 4, instruction: 'Breathe in through your nose' },
        { name: 'hold', duration: 7, instruction: 'Hold your breath' },
        { name: 'exhale', duration: 8, instruction: 'Exhale slowly through your mouth' }
      ]
    },
    'box': {
      name: 'Box Breathing',
      description: 'Equal 4-second intervals. Used by Navy SEALs for focus and calm.',
      phases: [
        { name: 'inhale', duration: 4, instruction: 'Breathe in slowly' },
        { name: 'hold', duration: 4, instruction: 'Hold your breath' },
        { name: 'exhale', duration: 4, instruction: 'Breathe out slowly' },
        { name: 'hold', duration: 4, instruction: 'Hold your breath' }
      ]
    },
    'relax': {
      name: 'Relaxation Breathing',
      description: 'Simple 5-5 pattern for quick stress relief.',
      phases: [
        { name: 'inhale', duration: 5, instruction: 'Breathe in deeply' },
        { name: 'exhale', duration: 5, instruction: 'Breathe out completely' }
      ]
    }
  };

  const currentTechnique = techniques[technique];
  const currentPhaseIndex = useRef(0);

  useEffect(() => {
    let interval = null;

    if (isActive && phase !== 'ready' && phase !== 'complete') {
      interval = setInterval(() => {
        setSeconds((prevSeconds) => {
          const currentPhase = currentTechnique.phases[currentPhaseIndex.current];
          
          if (prevSeconds >= currentPhase.duration) {
            // Move to next phase
            currentPhaseIndex.current += 1;
            
            if (currentPhaseIndex.current >= currentTechnique.phases.length) {
              // Completed one cycle
              currentPhaseIndex.current = 0;
              setCycle((prevCycle) => {
                const newCycle = prevCycle + 1;
                
                if (newCycle >= totalCycles) {
                  // Completed all cycles
                  setIsActive(false);
                  setPhase('complete');
                  playSound('complete');
                } else {
                  setPhase(currentTechnique.phases[0].name);
                  playSound('transition');
                }
                
                return newCycle;
              });
              
              return 0;
            } else {
              // Move to next phase in cycle
              setPhase(currentTechnique.phases[currentPhaseIndex.current].name);
              playSound('transition');
              return 0;
            }
          }
          
          return prevSeconds + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, phase, currentTechnique, totalCycles]);

  const playSound = (type) => {
    if (!soundEnabled) return;
    
    // Create simple beep sounds using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'transition') {
      oscillator.frequency.value = 440; // A4 note
      gainNode.gain.value = 0.1;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === 'complete') {
      oscillator.frequency.value = 523; // C5 note
      gainNode.gain.value = 0.15;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
    }
  };

  const startExercise = () => {
    setIsActive(true);
    setPhase(currentTechnique.phases[0].name);
    setSeconds(0);
    setCycle(0);
    currentPhaseIndex.current = 0;
    playSound('transition');
  };

  const pauseExercise = () => {
    setIsActive(false);
  };

  const resetExercise = () => {
    setIsActive(false);
    setPhase('ready');
    setSeconds(0);
    setCycle(0);
    currentPhaseIndex.current = 0;
  };

  const getCircleScale = () => {
    if (phase === 'ready' || phase === 'complete') return 1;
    
    const currentPhase = currentTechnique.phases[currentPhaseIndex.current];
    const progress = seconds / currentPhase.duration;
    
    if (phase === 'inhale') {
      return 1 + progress * 0.5; // Scale from 1 to 1.5
    } else if (phase === 'exhale') {
      return 1.5 - progress * 0.5; // Scale from 1.5 to 1
    } else {
      return 1.5; // Hold phase
    }
  };

  const getCircleColor = () => {
    switch (phase) {
      case 'inhale':
        return 'from-blue-400 to-indigo-500';
      case 'hold':
        return 'from-purple-400 to-pink-500';
      case 'exhale':
        return 'from-green-400 to-teal-500';
      case 'complete':
        return 'from-yellow-400 to-orange-500';
      default:
        return 'from-gray-300 to-gray-400';
    }
  };

  const getCurrentInstruction = () => {
    if (phase === 'ready') return 'Press play to begin';
    if (phase === 'complete') return 'Exercise complete! Well done.';
    
    const currentPhase = currentTechnique.phases[currentPhaseIndex.current];
    return currentPhase.instruction;
  };

  const getTimeRemaining = () => {
    if (phase === 'ready' || phase === 'complete') return '';
    
    const currentPhase = currentTechnique.phases[currentPhaseIndex.current];
    const remaining = currentPhase.duration - seconds;
    return remaining;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </button>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Breathing Exercise</h1>
          <p className="text-gray-600">Find your calm through guided breathing</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Exercise Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
              {/* Technique Info */}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentTechnique.name}
                </h2>
                <p className="text-gray-600">{currentTechnique.description}</p>
              </div>

              {/* Breathing Circle */}
              <div className="flex items-center justify-center mb-8" style={{ height: '400px' }}>
                <div className="relative">
                  <div
                    className={`w-64 h-64 rounded-full bg-gradient-to-br ${getCircleColor()} shadow-2xl flex items-center justify-center transition-all duration-1000 ease-in-out`}
                    style={{
                      transform: `scale(${getCircleScale()})`,
                      boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
                    }}
                  >
                    <div className="text-center text-white">
                      {phase !== 'ready' && phase !== 'complete' && (
                        <>
                          <div className="text-6xl font-bold mb-2">
                            {getTimeRemaining()}
                          </div>
                          <div className="text-xl font-medium uppercase tracking-wide">
                            {phase}
                          </div>
                        </>
                      )}
                      {phase === 'ready' && (
                        <div className="text-2xl font-medium">Ready</div>
                      )}
                      {phase === 'complete' && (
                        <div className="text-2xl font-medium">Complete!</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Instruction Text */}
              <div className="text-center mb-8">
                <p className="text-xl text-gray-700 font-medium">
                  {getCurrentInstruction()}
                </p>
                {phase !== 'ready' && phase !== 'complete' && (
                  <p className="text-gray-500 mt-2">
                    Cycle {cycle + 1} of {totalCycles}
                  </p>
                )}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4">
                {!isActive && phase === 'ready' && (
                  <button
                    onClick={startExercise}
                    className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors text-lg font-medium shadow-lg"
                  >
                    <Play className="w-6 h-6" />
                    Start Exercise
                  </button>
                )}
                
                {isActive && phase !== 'complete' && (
                  <button
                    onClick={pauseExercise}
                    className="flex items-center gap-2 px-8 py-4 bg-orange-600 text-white rounded-full hover:bg-orange-700 transition-colors text-lg font-medium shadow-lg"
                  >
                    <Pause className="w-6 h-6" />
                    Pause
                  </button>
                )}
                
                {!isActive && phase !== 'ready' && phase !== 'complete' && (
                  <button
                    onClick={startExercise}
                    className="flex items-center gap-2 px-8 py-4 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors text-lg font-medium shadow-lg"
                  >
                    <Play className="w-6 h-6" />
                    Resume
                  </button>
                )}
                
                {phase !== 'ready' && (
                  <button
                    onClick={resetExercise}
                    className="flex items-center gap-2 px-8 py-4 bg-gray-600 text-white rounded-full hover:bg-gray-700 transition-colors text-lg font-medium shadow-lg"
                  >
                    <RotateCcw className="w-6 h-6" />
                    Reset
                  </button>
                )}

                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-4 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-colors"
                >
                  {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>

          {/* Settings Sidebar */}
          <div className="space-y-6">
            {/* Technique Selection */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Technique</h3>
              <div className="space-y-2">
                {Object.keys(techniques).map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      setTechnique(key);
                      resetExercise();
                    }}
                    disabled={isActive}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                      technique === key
                        ? 'bg-indigo-100 border-2 border-indigo-500 text-indigo-900'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100 text-gray-700'
                    } ${isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="font-medium">{techniques[key].name}</div>
                    <div className="text-xs mt-1 opacity-75">
                      {techniques[key].phases.map(p => p.duration).join('-')} pattern
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Cycles */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Number of Cycles</h3>
              <input
                type="range"
                min="3"
                max="10"
                value={totalCycles}
                onChange={(e) => setTotalCycles(parseInt(e.target.value))}
                disabled={isActive}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-gray-600 mt-2">
                <span>3</span>
                <span className="font-bold text-indigo-600">{totalCycles}</span>
                <span>10</span>
              </div>
            </div>

            {/* Benefits */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-indigo-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Benefits</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Reduces anxiety and stress</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Improves focus and concentration</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Lowers blood pressure</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Promotes better sleep</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">✓</span>
                  <span>Activates parasympathetic nervous system</span>
                </li>
              </ul>
            </div>

            {/* Tips */}
            <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Tips</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Find a quiet, comfortable space</li>
                <li>• Sit or lie down in a relaxed position</li>
                <li>• Close your eyes if it helps you focus</li>
                <li>• Practice daily for best results</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreathingExercise;
