import React, { useState, useEffect } from 'react';

const AffirmationSortGame = ({ onBack }) => {
  const [currentWord, setCurrentWord] = useState(null);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  const allWords = [
    { text: 'I am capable', isPositive: true },
    { text: 'I will fail', isPositive: false },
    { text: 'Today is a new opportunity', isPositive: true },
    { text: 'I am not good enough', isPositive: false },
    { text: 'I can learn from my mistakes', isPositive: true },
    { text: 'Everyone is better than me', isPositive: false },
    { text: 'I deserve happiness', isPositive: true },
    { text: 'I always mess things up', isPositive: false },
    { text: 'I am growing and improving', isPositive: true },
    { text: 'Nothing ever goes right for me', isPositive: false },
    { text: 'I choose to focus on the positive', isPositive: true },
    { text: 'I am a burden to others', isPositive: false },
    { text: 'I have unique strengths and talents', isPositive: true },
    { text: 'I am powerless to change', isPositive: false },
    { text: 'Every challenge is an opportunity', isPositive: true },
    { text: 'I am not worthy of love', isPositive: false },
    { text: 'I trust in my ability to overcome obstacles', isPositive: true },
    { text: 'I am stuck and hopeless', isPositive: false }
  ];

  useEffect(() => {
    showNewWord();
  }, []);

  const showNewWord = () => {
    const randomIndex = Math.floor(Math.random() * allWords.length);
    setCurrentWord(allWords[randomIndex]);
    setShowFeedback(false);
    setFeedback('');
  };

  const handleChoice = (choice) => {
    if (!currentWord) return;

    const isCorrect = choice === currentWord.isPositive;
    setTotalQuestions(totalQuestions + 1);

    if (isCorrect) {
      setScore(score + 1);
      setFeedback('Correct! Well done recognizing that thought pattern. ✨');
    } else {
      setFeedback(`That's okay! This ${currentWord.isPositive ? 'positive' : 'negative'} thought is good practice. Keep learning! 💭`);
    }

    setShowFeedback(true);

    // Show next word after 2 seconds
    setTimeout(() => {
      showNewWord();
    }, 2000);
  };

  const resetGame = () => {
    setScore(0);
    setTotalQuestions(0);
    setShowFeedback(false);
    setFeedback('');
    showNewWord();
  };

  const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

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
        <div className="flex items-center space-x-4">
          <span className="text-lg font-semibold text-gray-700">
            Score: {score}/{totalQuestions}
          </span>
          {totalQuestions > 0 && (
            <span className="text-lg font-semibold text-gray-700">
              Accuracy: {accuracy}%
            </span>
          )}
          <button
            onClick={resetGame}
            className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Reset Game
          </button>
        </div>
      </div>

      {/* Game Title and Instructions */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Affirmation Sort</h2>
        <p className="text-gray-600 mb-4">
          Read each thought and decide if it's positive/helpful or negative/unhelpful. 
          Train your brain to recognize positive thinking patterns.
        </p>
      </div>

      {/* Current Word Display */}
      {currentWord && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-8 mb-8 shadow-inner">
          <div className="text-center">
            <div className={`text-2xl md:text-3xl p-8 md:p-12 bg-white rounded-lg shadow-md mb-6 transition-all duration-300 ${
              showFeedback ? 'transform scale-95 opacity-75' : ''
            }`}>
              <p className="font-medium text-gray-800 leading-relaxed">
                "{currentWord.text}"
              </p>
            </div>

            {/* Feedback Display */}
            {showFeedback && (
              <div className={`p-4 rounded-lg mb-6 animate-fadeIn ${
                feedback.includes('Correct') 
                  ? 'bg-green-100 border border-green-300 text-green-800'
                  : 'bg-blue-100 border border-blue-300 text-blue-800'
              }`}>
                <p className="font-medium">{feedback}</p>
              </div>
            )}

            {/* Choice Buttons */}
            {!showFeedback && (
              <div className="flex flex-col md:flex-row gap-4 justify-center">
                <button
                  onClick={() => handleChoice(true)}
                  className="bg-green-500 hover:bg-green-600 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  ✨ Positive / Helpful
                </button>
                <button
                  onClick={() => handleChoice(false)}
                  className="bg-red-500 hover:bg-red-600 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  ⚠️ Negative / Unhelpful
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Progress Stats */}
      {totalQuestions > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Your Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{totalQuestions}</div>
              <div className="text-sm text-blue-700">Questions Answered</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{score}</div>
              <div className="text-sm text-green-700">Correct Answers</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{accuracy}%</div>
              <div className="text-sm text-purple-700">Accuracy Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* Encouragement Messages */}
      {totalQuestions > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-800 mb-2">🌟 Keep Going!</h4>
          {accuracy >= 80 && (
            <p className="text-yellow-700">Excellent work! You're getting great at recognizing positive thought patterns.</p>
          )}
          {accuracy >= 60 && accuracy < 80 && (
            <p className="text-yellow-700">Good progress! You're developing stronger awareness of your thinking patterns.</p>
          )}
          {accuracy < 60 && totalQuestions >= 5 && (
            <p className="text-yellow-700">Every attempt helps! Keep practicing to strengthen your positive thinking awareness.</p>
          )}
          {totalQuestions < 5 && (
            <p className="text-yellow-700">You're just getting started! The more you practice, the better you'll become at recognizing helpful thoughts.</p>
          )}
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <h4 className="font-semibold text-indigo-800 mb-2">💡 Tips for Success:</h4>
        <ul className="text-sm text-indigo-700 space-y-1">
          <li>• Look for words like "always," "never," "can't" - often signs of negative thinking</li>
          <li>• Positive thoughts usually focus on growth, possibility, and self-compassion</li>
          <li>• Notice if the thought empowers or discourages you</li>
          <li>• Practice replacing negative thoughts with more balanced, helpful ones</li>
        </ul>
      </div>
    </div>
  );
};

export default AffirmationSortGame;