import React, { useState, useRef, useEffect } from 'react';

const ZenGardenGame = ({ onBack }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [patterns, setPatterns] = useState([]);
  const [selectedTool, setSelectedTool] = useState('rake');
  const [stones, setStones] = useState([]);
  const canvasRef = useRef(null);
  const lastPointRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      // Set canvas size
      canvas.width = 600;
      canvas.height = 400;
      
      // Fill with sand color
      ctx.fillStyle = '#f4e4bc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add some texture
      for (let i = 0; i < 1000; i++) {
        ctx.fillStyle = `rgba(218, 165, 32, ${Math.random() * 0.1})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
      }
    }
  }, []);

  const resetSand = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f4e4bc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add texture again
      for (let i = 0; i < 1000; i++) {
        ctx.fillStyle = `rgba(218, 165, 32, ${Math.random() * 0.1})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
      }
    }
    setPatterns([]);
    setStones([]);
  };

  const getMousePos = (canvas, e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const drawRakePattern = (ctx, x, y, prevX, prevY) => {
    // Create rake lines pattern
    ctx.strokeStyle = '#daa520';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    
    for (let i = -6; i <= 6; i += 3) {
      ctx.beginPath();
      ctx.moveTo(prevX + i, prevY + i);
      ctx.lineTo(x + i, y + i);
      ctx.stroke();
    }
  };

  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    const pos = getMousePos(canvas, e);
    
    if (selectedTool === 'stone') {
      // Add a stone
      const newStone = {
        x: pos.x,
        y: pos.y,
        size: Math.random() * 20 + 10,
        color: `hsl(${Math.random() * 30 + 30}, 20%, ${Math.random() * 20 + 40}%)`
      };
      setStones(prev => [...prev, newStone]);
      
      // Draw the stone on canvas
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = newStone.color;
      ctx.beginPath();
      ctx.arc(newStone.x, newStone.y, newStone.size, 0, Math.PI * 2);
      ctx.fill();
      
    } else if (selectedTool === 'rake') {
      setIsDrawing(true);
      lastPointRef.current = pos;
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || selectedTool !== 'rake') return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getMousePos(canvas, e);
    
    if (lastPointRef.current) {
      drawRakePattern(ctx, pos.x, pos.y, lastPointRef.current.x, lastPointRef.current.y);
      lastPointRef.current = pos;
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    lastPointRef.current = null;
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
          onClick={resetSand}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Reset Sand
        </button>
      </div>

      {/* Game Title */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Virtual Zen Garden</h2>
        <p className="text-gray-600">
          Create peaceful patterns in your digital sand garden.
        </p>
      </div>

      {/* Tool Selection */}
      <div className="mb-4 flex justify-center space-x-4">
        <button
          onClick={() => setSelectedTool('rake')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            selectedTool === 'rake' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
          }`}
        >
          🌾 Rake Tool
        </button>
        <button
          onClick={() => setSelectedTool('stone')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            selectedTool === 'stone' ? 'bg-gray-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          🪨 Add Stone
        </button>
      </div>

      {/* Sandbox Area */}
      <div className="bg-gradient-to-br from-yellow-50 to-amber-100 border-2 border-yellow-300 rounded-lg p-6 mb-6">
        <div className="w-full flex justify-center">
          <canvas
            ref={canvasRef}
            className="border-2 border-yellow-400 rounded-lg shadow-inner cursor-crosshair bg-yellow-100"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ maxWidth: '100%', height: 'auto' }}
          />
        </div>
        
        <div className="mt-4 text-center text-gray-600">
          <p className="text-sm">
            {selectedTool === 'rake' ? 'Click and drag to rake patterns in the sand' : 'Click to place decorative stones'}
          </p>
        </div>
      </div>

      {/* Instructions and Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Instructions */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="font-semibold text-amber-800 mb-2">🌸 How to Use:</h4>
          <ul className="text-sm text-amber-700 space-y-1">
            <li>• Select the Rake Tool and drag to create sand patterns</li>
            <li>• Switch to Stone Tool and click to place decorative stones</li>
            <li>• Create flowing lines and geometric patterns</li>
            <li>• Use Reset Sand to start fresh anytime</li>
            <li>• Focus on the meditative process of creation</li>
          </ul>
        </div>

        {/* Benefits */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-semibold text-green-800 mb-2">🍃 Benefits of Zen Gardens:</h4>
          <ul className="text-sm text-green-700 space-y-1">
            <li>• Promotes mindfulness and focus</li>
            <li>• Reduces stress through repetitive motion</li>
            <li>• Encourages creative expression</li>
            <li>• Provides meditative relaxation</li>
          </ul>
        </div>
      </div>

      {/* Zen Quotes */}
      <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4 text-center">
        <h4 className="font-semibold text-green-800 mb-2">🍃 Meditation Reflection</h4>
        <p className="text-sm text-green-700 italic">
          "In the garden of the mind, every rake stroke is a moment of presence, every stone a point of focus. 
          Let your creativity flow like water, shaping the sand of consciousness into patterns of peace."
        </p>
      </div>
    </div>
  );
};

export default ZenGardenGame;