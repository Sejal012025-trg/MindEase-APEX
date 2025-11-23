import React, { useState } from 'react';
import { FaTrashAlt } from 'react-icons/fa';

const WorryShredderGame = ({ onBack }) => {
  const [worry, setWorry] = useState('');
  const [shredded, setShredded] = useState([]);

  const handleShred = () => {
    if (worry.trim()) {
      setShredded([worry.trim(), ...shredded]);
      setWorry('');
    }
  };

  const clearAllShredded = () => {
    setShredded([]);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          ← Back to Hub
        </button>
        {shredded.length > 0 && (
          <button
            onClick={clearAllShredded}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Game Title and Instructions */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">The Worry Shredder</h2>
        <p className="text-gray-600 mb-4">
          Write down your worries and watch them get shredded away. Sometimes putting worries 
          into words and letting them go can provide relief and perspective.
        </p>
      </div>

      {/* Worry Input Section */}
      <div className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 rounded-lg p-6 mb-6">
        <div className="mb-4">
          <label htmlFor="worry-input" className="block text-sm font-medium text-gray-700 mb-2">
            What's on your mind? Write your worry here:
          </label>
          <textarea
            id="worry-input"
            value={worry}
            onChange={(e) => setWorry(e.target.value)}
            placeholder="Type your worry or anxious thought here..."
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 resize-none text-gray-800"
            maxLength={500}
          />
          <div className="text-sm text-gray-500 text-right mt-1">
            {worry.length}/500 characters
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={handleShred}
            disabled={!worry.trim()}
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed shadow-lg"
          >
            🗑️ Shred It!
          </button>
        </div>
      </div>

      {/* Shredded Worries Section */}
      {shredded.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <FaTrashAlt className="mr-2 text-gray-600" />
            Shredded Worries ({shredded.length})
          </h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {shredded.map((shreddedWorry, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 bg-gray-200 rounded-md border-l-4 border-red-400 animate-fadeIn"
              >
                <span className="text-gray-700 line-through italic flex-1 mr-3">
                  "{shreddedWorry}"
                </span>
                <div className="flex items-center text-red-500">
                  <FaTrashAlt className="text-sm" />
                  <span className="text-xs ml-1 font-medium">SHREDDED</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {shredded.length === 0 && (
        <div className="text-center p-8 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="text-6xl mb-4">📝</div>
          <p className="text-gray-600">
            No worries shredded yet. Write something above and click "Shred It!" to get started.
          </p>
        </div>
      )}

      {/* Tips and Information */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Benefits */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="font-semibold text-orange-800 mb-2">🧠 Benefits of Worry Externalization:</h4>
          <ul className="text-sm text-orange-700 space-y-1">
            <li>• Helps put thoughts into perspective</li>
            <li>• Reduces rumination and mental loops</li>
            <li>• Creates psychological distance from worries</li>
            <li>• Provides sense of control and release</li>
          </ul>
        </div>

        {/* Tips */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="font-semibold text-red-800 mb-2">💡 Tips for Effective Worry Release:</h4>
          <ul className="text-sm text-red-700 space-y-1">
            <li>• Be specific about what you're worried about</li>
            <li>• Don't judge your thoughts, just write them</li>
            <li>• Take a deep breath before and after shredding</li>
            <li>• Remember: thoughts are not facts</li>
          </ul>
        </div>
      </div>

      {/* Encouragement */}
      {shredded.length > 0 && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <h4 className="font-semibold text-green-800 mb-2">🌟 Great Progress!</h4>
          <p className="text-green-700">
            You've shredded {shredded.length} {shredded.length === 1 ? 'worry' : 'worries'}. 
            Each time you externalize a worry, you're taking a step toward mental clarity and peace.
          </p>
        </div>
      )}
    </div>
  );
};

export default WorryShredderGame;