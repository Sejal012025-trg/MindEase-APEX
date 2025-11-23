import React, { useState, useRef, useEffect } from 'react';

const CalmConnectGame = ({ onBack }) => {
  const [level, setLevel] = useState(1);
  const [connections, setConnections] = useState([]);
  const [activeConnection, setActiveConnection] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const canvasRef = useRef(null);
  const [dots, setDots] = useState([]);

  // Level configurations
  const levels = {
    1: { size: 6, pairs: 3 },
    2: { size: 6, pairs: 4 },
    3: { size: 8, pairs: 5 }
  };

  useEffect(() => {
    initializeLevel();
  }, [level]);

  const initializeLevel = () => {
    const { size, pairs } = levels[level];
    const colors = ['red', 'blue', 'green', 'purple', 'orange', 'pink', 'yellow', 'cyan'];
    const newDots = [];
    
    // Create pairs of dots
    for (let i = 0; i < pairs; i++) {
      const color = colors[i];
      
      // Generate random positions for each pair
      for (let j = 0; j < 2; j++) {
        let x, y, attempts = 0;
        do {
          x = Math.floor(Math.random() * size);
          y = Math.floor(Math.random() * size);
          attempts++;
        } while (newDots.some(dot => dot.x === x && dot.y === y) && attempts < 50);
        
        newDots.push({ x, y, color, id: `${color}_${j}` });
      }
    }
    
    setDots(newDots);
    setConnections([]);
    setGameComplete(false);
    clearCanvas();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const resetBoard = () => {
    initializeLevel();
  };

  const getCellSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    return Math.min(canvas.width, canvas.height) / levels[level].size;
  };

  const getMousePos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const cellSize = getCellSize();
    
    return {
      x: Math.floor((e.clientX - rect.left) / cellSize),
      y: Math.floor((e.clientY - rect.top) / cellSize)
    };
  };

  const findDotAt = (x, y) => {
    return dots.find(dot => dot.x === x && dot.y === y);
  };

  const isValidConnection = (dot1, dot2) => {
    if (dot1.color !== dot2.color) return false;
    
    // Check if this would cross existing connections
    for (const conn of connections) {
      if (doLinesIntersect(dot1, dot2, conn.start, conn.end)) {
        return false;
      }
    }
    
    return true;
  };

  const doLinesIntersect = (line1Start, line1End, line2Start, line2End) => {
    // Simple line intersection check
    const x1 = line1Start.x, y1 = line1Start.y;
    const x2 = line1End.x, y2 = line1End.y;
    const x3 = line2Start.x, y3 = line2Start.y;
    const x4 = line2End.x, y4 = line2End.y;

    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (denom === 0) return false;

    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
    const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

    return t > 0 && t < 1 && u > 0 && u < 1;
  };

  const handleMouseDown = (e) => {
    const pos = getMousePos(e);
    const dot = findDotAt(pos.x, pos.y);
    
    if (dot) {
      setActiveConnection(dot);
      setIsDrawing(true);
    }
  };

  const handleMouseUp = (e) => {
    if (!isDrawing || !activeConnection) return;
    
    const pos = getMousePos(e);
    const targetDot = findDotAt(pos.x, pos.y);
    
    if (targetDot && targetDot !== activeConnection && isValidConnection(activeConnection, targetDot)) {
      const newConnection = { start: activeConnection, end: targetDot, color: activeConnection.color };
      setConnections(prev => [...prev, newConnection]);
      
      // Check if game is complete
      const totalPairs = levels[level].pairs;
      if (connections.length + 1 === totalPairs) {
        setGameComplete(true);
      }
    }
    
    setActiveConnection(null);
    setIsDrawing(false);
  };

  const nextLevel = () => {
    if (level < 3) {
      setLevel(level + 1);
    } else {
      setLevel(1); // Reset to level 1
    }
  };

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
        <button
          onClick={resetBoard}
          className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Reset Board
        </button>
      </div>

      {/* Game Title */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Calm Connect</h2>
        <p className="text-gray-600">
          Connect matching colored dots without crossing lines to enter a peaceful state of flow.
        </p>
      </div>

      {/* Game Stats */}
      <div className="mb-4 flex justify-center items-center space-x-6">
        <div className="bg-white px-4 py-2 rounded-lg shadow">
          <span className="text-sm font-medium">Level: {level}</span>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg shadow">
          <span className="text-sm font-medium">Connected: {connections.length}/{levels[level].pairs}</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="bg-gradient-to-br from-teal-50 to-cyan-100 border-2 border-teal-300 rounded-lg p-6 mb-6">
        <div className="w-full flex justify-center">
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="border-2 border-teal-400 rounded-lg shadow-inner cursor-pointer bg-gray-100"
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              style={{ maxWidth: '100%', height: 'auto' }}
            />
            
            {/* Render dots */}
            <svg
              className="absolute top-0 left-0 pointer-events-none"
              width={400}
              height={400}
              viewBox="0 0 400 400"
            >
              {/* Render connections */}
              {connections.map((conn, index) => {
                const cellSize = getCellSize();
                return (
                  <line
                    key={index}
                    x1={conn.start.x * cellSize + cellSize / 2}
                    y1={conn.start.y * cellSize + cellSize / 2}
                    x2={conn.end.x * cellSize + cellSize / 2}
                    y2={conn.end.y * cellSize + cellSize / 2}
                    stroke={conn.color}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                );
              })}
              
              {/* Render dots */}
              {dots.map((dot, index) => {
                const cellSize = getCellSize();
                return (
                  <circle
                    key={index}
                    cx={dot.x * cellSize + cellSize / 2}
                    cy={dot.y * cellSize + cellSize / 2}
                    r="12"
                    fill={dot.color}
                    stroke="white"
                    strokeWidth="2"
                    className="pointer-events-none"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Game Instructions */}
        <div className="mt-4 text-center">
          <p className="text-gray-600">
            Click and drag from one colored dot to its matching pair. Lines cannot cross!
          </p>
        </div>
      </div>

      {/* Game Complete Message */}
      {gameComplete && (
        <div className="mb-6 text-center p-4 bg-green-100 border border-green-300 rounded-lg">
          <h3 className="text-xl font-bold text-green-800 mb-2">
            🎉 Level Complete!
          </h3>
          <p className="text-green-700 mb-3">
            Excellent work! You've successfully connected all pairs without crossing lines.
          </p>
          <button
            onClick={nextLevel}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            {level < 3 ? `Next Level (${level + 1})` : 'Play Again (Level 1)'}
          </button>
        </div>
      )}

      {/* Instructions and Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Instructions */}
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
          <h4 className="font-semibold text-teal-800 mb-2">🎮 How to Play:</h4>
          <ul className="text-sm text-teal-700 space-y-1">
            <li>• Click and drag from one colored dot to its matching pair</li>
            <li>• Draw paths that don't cross any existing lines</li>
            <li>• Connect all pairs to complete the level</li>
            <li>• Level 1: 3 pairs, Level 2: 4 pairs, Level 3: 5 pairs</li>
            <li>• Find your flow state through mindful puzzle solving</li>
          </ul>
        </div>

        {/* Benefits */}
        <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
          <h4 className="font-semibold text-cyan-800 mb-2">🧘 Benefits of Flow Puzzles:</h4>
          <ul className="text-sm text-cyan-700 space-y-1">
            <li>• Promotes deep focus and concentration</li>
            <li>• Induces a meditative flow state</li>
            <li>• Enhances spatial reasoning and planning</li>
            <li>• Provides calming, repetitive problem-solving</li>
            <li>• Reduces anxiety through mindful engagement</li>
          </ul>
        </div>
      </div>

      {/* Level Progress */}
      <div className="mt-6 bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-800 mb-3 text-center">🎯 Level Progress</h4>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(levelNum => (
            <div
              key={levelNum}
              className={`text-center p-3 rounded-lg ${
                levelNum === level
                  ? 'bg-teal-100 border-2 border-teal-400'
                  : levelNum < level
                  ? 'bg-green-100 border border-green-300'
                  : 'bg-gray-100 border border-gray-300'
              }`}
            >
              <div className="text-lg font-bold">
                {levelNum < level ? '✅' : levelNum === level ? '🎯' : '🔒'}
              </div>
              <div className="text-sm">Level {levelNum}</div>
              <div className="text-xs text-gray-600">{levels[levelNum].pairs} pairs</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalmConnectGame;