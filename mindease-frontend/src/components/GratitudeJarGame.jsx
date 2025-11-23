import React, { useState } from 'react';

const GratitudeJarGame = ({ onBack }) => {
  const [note, setNote] = useState('');
  const [notesInJar, setNotesInJar] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (note.trim()) {
      setNotesInJar(prev => [...prev, note.trim()]);
      setNote('');
    }
  };

  const clearJar = () => {
    setNotesInJar([]);
  };

  const getMarbleColor = (index) => {
    const colors = [
      'bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-yellow-400', 
      'bg-purple-400', 'bg-pink-400', 'bg-indigo-400', 'bg-teal-400'
    ];
    return colors[index % colors.length];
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
        <div className="flex items-center space-x-4">
          <span className="text-lg font-semibold text-gray-700">
            Notes in jar: {notesInJar.length}
          </span>
          <button
            onClick={clearJar}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Clear Jar
          </button>
        </div>
      </div>

      {/* Game Title and Instructions */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Gratitude Jar</h2>
        <p className="text-gray-600">
          Write down things you're grateful for and watch them fill up your virtual jar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="gratitude-note" className="block text-sm font-medium text-gray-700 mb-2">
                What are you grateful for today?
              </label>
              <textarea
                id="gratitude-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="I'm grateful for..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 resize-none"
                maxLength={200}
              />
              <div className="text-sm text-gray-500 text-right mt-1">
                {note.length}/200 characters
              </div>
            </div>
            <button
              type="submit"
              disabled={!note.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Add to Jar
            </button>
          </form>

          {/* Recent Notes */}
          {notesInJar.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Recent Gratitudes:</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notesInJar.slice(-5).reverse().map((gratitudeNote, index) => (
                  <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                    <p className="text-sm text-gray-700">"{gratitudeNote}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Jar Visualization */}
        <div className="flex flex-col items-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Your Gratitude Jar</h3>
          
          {/* The Jar Container */}
          <div className="relative">
            {/* Jar Body */}
            <div 
              className="w-80 h-96 bg-gradient-to-b from-blue-100 to-blue-200 border-4 border-blue-300 rounded-t-full shadow-lg relative overflow-hidden"
              style={{ borderBottomLeftRadius: '2rem', borderBottomRightRadius: '2rem' }}
            >
              {/* Jar Neck */}
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-16 h-8 bg-blue-200 border-4 border-blue-300 border-b-0 rounded-t-lg"></div>
              
              {/* Gratitude Marbles */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex flex-wrap justify-center items-end" style={{ minHeight: '320px' }}>
                  {notesInJar.map((_, index) => (
                    <div
                      key={index}
                      className={`w-8 h-8 ${getMarbleColor(index)} rounded-full m-1 shadow-md animate-bounce`}
                      style={{
                        animationDelay: `${index * 100}ms`,
                        animationDuration: '2s',
                        animationIterationCount: '1'
                      }}
                      title={notesInJar[index]}
                    />
                  ))}
                </div>
              </div>

              {/* Jar Label */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-90 px-3 py-1 rounded-full shadow-sm">
                <span className="text-xs font-medium text-gray-700">Gratitude</span>
              </div>
            </div>
          </div>

          {/* Jar Status */}
          <div className="mt-4 text-center">
            {notesInJar.length === 0 && (
              <p className="text-gray-500 italic">Your jar is empty. Add some gratitude to get started!</p>
            )}
            {notesInJar.length > 0 && notesInJar.length < 10 && (
              <p className="text-blue-600">Keep adding! Your jar is filling up nicely. ✨</p>
            )}
            {notesInJar.length >= 10 && notesInJar.length < 25 && (
              <p className="text-green-600">Wonderful! Your gratitude jar is getting full! 🌟</p>
            )}
            {notesInJar.length >= 25 && (
              <p className="text-purple-600">Amazing! Your jar is overflowing with gratitude! 🎉</p>
            )}
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
        <h4 className="font-semibold text-purple-800 mb-2">🌈 Benefits of Gratitude Practice:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-purple-700">
          <div>
            <p>• Improves mood and emotional well-being</p>
            <p>• Reduces stress and anxiety</p>
            <p>• Enhances sleep quality</p>
          </div>
          <div>
            <p>• Strengthens relationships</p>
            <p>• Increases life satisfaction</p>
            <p>• Boosts immune system</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GratitudeJarGame;