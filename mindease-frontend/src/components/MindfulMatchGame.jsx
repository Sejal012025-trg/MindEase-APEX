import React, { useState, useEffect } from 'react';

const MindfulMatchGame = ({ onBack }) => {
  const [cards, setCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [moves, setMoves] = useState(0);

  // Card symbols array
  const cardSymbols = ['🌸', '🌿', '🦋', '🌺', '🍃', '🌙', '⭐', '🌈'];

  useEffect(() => {
    shuffleCards();
  }, []);

  const shuffleCards = () => {
    // Create pairs of cards (8 symbols x 2 = 16 cards)
    const cardPairs = [...cardSymbols, ...cardSymbols];
    
    // Shuffle the array
    const shuffled = cardPairs
      .map((symbol, index) => ({ symbol, id: index, isFlipped: false, isMatched: false }))
      .sort(() => Math.random() - 0.5);
    
    setCards(shuffled);
    setFlippedCards([]);
    setMatchedPairs([]);
    setMoves(0);
    setGameStarted(false);
  };

  const handleCardClick = (clickedIndex) => {
    if (!gameStarted) setGameStarted(true);

    // Don't do anything if card is already flipped or matched
    if (cards[clickedIndex].isFlipped || cards[clickedIndex].isMatched) return;
    
    // Don't allow more than 2 cards to be flipped
    if (flippedCards.length >= 2) return;

    // Flip the card
    const newCards = [...cards];
    newCards[clickedIndex].isFlipped = true;
    setCards(newCards);

    const newFlippedCards = [...flippedCards, clickedIndex];
    setFlippedCards(newFlippedCards);
    setMoves(moves + 1);

    // Check for match when 2 cards are flipped
    if (newFlippedCards.length === 2) {
      const [firstIndex, secondIndex] = newFlippedCards;
      const firstCard = newCards[firstIndex];
      const secondCard = newCards[secondIndex];

      if (firstCard.symbol === secondCard.symbol) {
        // Match found!
        setTimeout(() => {
          const updatedCards = [...newCards];
          updatedCards[firstIndex].isMatched = true;
          updatedCards[secondIndex].isMatched = true;
          setCards(updatedCards);
          setMatchedPairs([...matchedPairs, firstCard.symbol]);
          setFlippedCards([]);
        }, 500);
      } else {
        // No match - flip cards back after 1 second
        setTimeout(() => {
          const updatedCards = [...newCards];
          updatedCards[firstIndex].isFlipped = false;
          updatedCards[secondIndex].isFlipped = false;
          setCards(updatedCards);
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const isGameComplete = matchedPairs.length === cardSymbols.length;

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
            Moves: {moves}
          </span>
          <span className="text-lg font-semibold text-gray-700">
            Pairs: {matchedPairs.length}/{cardSymbols.length}
          </span>
          <button
            onClick={shuffleCards}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            New Game
          </button>
        </div>
      </div>

      {/* Game Title and Instructions */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Mindful Match</h2>
        <p className="text-gray-600">
          Find matching pairs by flipping cards. Focus on the patterns and let your mind relax.
        </p>
      </div>

      {/* Game Board */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl shadow-inner">
        <div className="grid grid-cols-4 gap-4 max-w-2xl mx-auto">
          {cards.map((card, index) => (
            <div
              key={card.id}
              onClick={() => handleCardClick(index)}
              className={`
                w-24 h-32 rounded-lg flex items-center justify-center text-4xl cursor-pointer transition-all duration-300 transform
                ${card.isFlipped || card.isMatched
                  ? 'bg-white border-2 border-purple-300 shadow-md'
                  : 'bg-purple-500 hover:bg-purple-600 shadow-lg hover:scale-105'
                }
                ${card.isMatched ? 'opacity-75 scale-95' : ''}
              `}
            >
              {(card.isFlipped || card.isMatched) && (
                <span className="animate-fadeIn">{card.symbol}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Game Status */}
      {!gameStarted && (
        <div className="mt-6 text-center p-4 bg-blue-100 border border-blue-300 rounded-lg">
          <p className="text-blue-800">
            Click on any card to start the game! 🧘‍♀️
          </p>
        </div>
      )}

      {/* Completion Message */}
      {isGameComplete && (
        <div className="mt-6 text-center p-4 bg-green-100 border border-green-300 rounded-lg">
          <h3 className="text-xl font-bold text-green-800 mb-2">
            🎉 Congratulations! 
          </h3>
          <p className="text-green-700">
            You've matched all pairs in {moves} moves! Your mind is sharp and focused. 🌟
          </p>
          <button
            onClick={shuffleCards}
            className="mt-3 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Play Again
          </button>
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-semibold text-purple-800 mb-2">🧠 Memory Tips:</h4>
        <ul className="text-sm text-purple-700 space-y-1">
          <li>• Try to remember the positions of cards you've seen</li>
          <li>• Take your time - this is about mindful focus, not speed</li>
          <li>• Notice patterns and group similar symbols mentally</li>
          <li>• Each game helps improve your concentration and memory</li>
        </ul>
      </div>
    </div>
  );
};

export default MindfulMatchGame;