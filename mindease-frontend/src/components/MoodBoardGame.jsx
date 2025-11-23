import React, { useState } from 'react';
import { 
  FaSmile, 
  FaSun, 
  FaMusic, 
  FaBook, 
  FaTree, 
  FaStar, 
  FaHeart, 
  FaCoffee, 
  FaBicycle, 
  FaCamera,
  FaGamepad,
  FaDog,
  FaCat,
  FaRocket,
  FaGift,
  FaIceCream,
  FaUmbrella,
  FaMountain
} from 'react-icons/fa';

const MoodBoardGame = ({ onBack }) => {
  const [boardItems, setBoardItems] = useState([]);

  // Expanded palette with more mood-boosting icons
  const paletteItems = [
    { icon: <FaSmile />, color: 'text-yellow-500', name: 'Smile' },
    { icon: <FaSun />, color: 'text-yellow-400', name: 'Sunshine' },
    { icon: <FaMusic />, color: 'text-purple-500', name: 'Music' },
    { icon: <FaBook />, color: 'text-blue-600', name: 'Book' },
    { icon: <FaTree />, color: 'text-green-500', name: 'Nature' },
    { icon: <FaStar />, color: 'text-yellow-300', name: 'Star' },
    { icon: <FaHeart />, color: 'text-red-500', name: 'Love' },
    { icon: <FaCoffee />, color: 'text-amber-700', name: 'Coffee' },
    { icon: <FaBicycle />, color: 'text-blue-500', name: 'Adventure' },
    { icon: <FaCamera />, color: 'text-gray-600', name: 'Memories' },
    { icon: <FaGamepad />, color: 'text-indigo-500', name: 'Fun' },
    { icon: <FaDog />, color: 'text-amber-600', name: 'Dog' },
    { icon: <FaCat />, color: 'text-gray-700', name: 'Cat' },
    { icon: <FaRocket />, color: 'text-red-600', name: 'Dreams' },
    { icon: <FaGift />, color: 'text-pink-500', name: 'Surprise' },
    { icon: <FaIceCream />, color: 'text-pink-300', name: 'Treat' },
    { icon: <FaUmbrella />, color: 'text-blue-400', name: 'Comfort' },
    { icon: <FaMountain />, color: 'text-green-700', name: 'Peace' }
  ];

  const handleAddItem = (item) => {
    setBoardItems([...boardItems, { 
      id: Date.now() + Math.random(), 
      icon: item.icon, 
      color: item.color,
      name: item.name
    }]);
  };

  const clearBoard = () => {
    setBoardItems([]);
  };

  const removeItem = (itemId) => {
    setBoardItems(boardItems.filter(item => item.id !== itemId));
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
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
            Items: {boardItems.length}
          </span>
          {boardItems.length > 0 && (
            <button
              onClick={clearBoard}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Clear Board
            </button>
          )}
        </div>
      </div>

      {/* Game Title and Instructions */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">My Mood Board</h2>
        <p className="text-gray-600">
          Create a visual collage of positive symbols and icons. Click items from the palette below to add them to your mood board.
        </p>
      </div>

      {/* The Mood Board */}
      <div className="bg-gradient-to-br from-violet-50 to-purple-50 border-2 border-violet-200 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Your Creative Space</h3>
        <div 
          className="w-full h-96 bg-white rounded-lg shadow-inner p-4 flex flex-wrap gap-4 overflow-y-auto border-2 border-dashed border-gray-200"
          style={{ minHeight: '24rem' }}
        >
          {boardItems.length === 0 ? (
            <div className="w-full flex items-center justify-center h-full">
              <div className="text-center text-gray-400">
                <div className="text-6xl mb-4">🎨</div>
                <p className="text-lg">Your mood board is empty</p>
                <p className="text-sm">Click items from the palette below to start creating!</p>
              </div>
            </div>
          ) : (
            boardItems.map((item) => (
              <div
                key={item.id}
                className="relative group"
                onClick={() => removeItem(item.id)}
                title={`Click to remove ${item.name}`}
              >
                <span 
                  className={`text-5xl ${item.color} cursor-pointer transform transition-all duration-200 hover:scale-110 block`}
                  style={{
                    filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.1))',
                    animation: `fadeIn 0.5s ease-out`
                  }}
                >
                  {item.icon}
                </span>
                <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  ×
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* The Palette */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Icon Palette</h3>
        <div className="grid grid-cols-6 md:grid-cols-9 lg:grid-cols-12 gap-3">
          {paletteItems.map((item, index) => (
            <button
              key={index}
              onClick={() => handleAddItem(item)}
              className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-105 group"
              title={`Add ${item.name} to your mood board`}
            >
              <span className={`text-3xl ${item.color} group-hover:scale-110 transition-transform duration-200 block`}>
                {item.icon}
              </span>
              <span className="text-xs text-gray-600 mt-1 block">{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Progress and Encouragement */}
      {boardItems.length > 0 && (
        <div className="mt-6 bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 rounded-lg p-4">
          <h4 className="font-semibold text-violet-800 mb-2">🎨 Your Creative Progress</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-violet-700">
              <strong>{boardItems.length}</strong> items added to your board
            </div>
            <div className="text-violet-700">
              <strong>{new Set(boardItems.map(item => item.color)).size}</strong> different colors used
            </div>
            <div className="text-violet-700">
              <strong>Mood Level:</strong> {
                boardItems.length < 5 ? 'Getting Started 🌱' :
                boardItems.length < 10 ? 'Creative Flow 🌈' :
                boardItems.length < 15 ? 'Artistic Vibes ✨' :
                'Mood Master 🎭'
              }
            </div>
          </div>
        </div>
      )}

      {/* Tips and Benefits */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Benefits */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h4 className="font-semibold text-purple-800 mb-2">💜 Benefits of Mood Boarding:</h4>
          <ul className="text-sm text-purple-700 space-y-1">
            <li>• Visualizes positive emotions and goals</li>
            <li>• Encourages creative self-expression</li>
            <li>• Helps identify what makes you happy</li>
            <li>• Creates a personal sanctuary of positivity</li>
          </ul>
        </div>

        {/* Tips */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <h4 className="font-semibold text-indigo-800 mb-2">💡 Creative Tips:</h4>
          <ul className="text-sm text-indigo-700 space-y-1">
            <li>• Choose icons that resonate with your feelings</li>
            <li>• Don't overthink - go with your instincts</li>
            <li>• Create patterns or clusters of similar items</li>
            <li>• Take a screenshot to save your creation</li>
          </ul>
        </div>
      </div>

      {/* Inspiration Quotes */}
      <div className="mt-6 bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-lg p-4 text-center">
        <h4 className="font-semibold text-pink-800 mb-2">✨ Inspiration</h4>
        <p className="text-pink-700 italic">
          "Creativity is intelligence having fun. Every icon you add is a step toward visualizing your happiness and dreams."
        </p>
      </div>
    </div>
  );
};

export default MoodBoardGame;