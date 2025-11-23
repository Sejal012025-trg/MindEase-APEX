import React, { useState } from 'react';
import BubblePopGame from './BubblePopGame';
import ZenGardenGame from './ZenGardenGame';
import BoxBreathingGame from './BoxBreathingGame';
import GratitudeJarGame from './GratitudeJarGame';
import MindfulMatchGame from './MindfulMatchGame';
import AffirmationSortGame from './AffirmationSortGame';
import CalmConnectGame from './CalmConnectGame';
import WorryShredderGame from './WorryShredderGame';
import MoodBoardGame from './MoodBoardGame';

const GamificationHub = () => {
  const [activeGame, setActiveGame] = useState(null);

  const handleBack = () => setActiveGame(null);

  // Game Selection Menu Component
  const GameSelectionMenu = ({ onSelectGame }) => {
    const games = [
      {
        id: 'bubblePop',
        title: 'Mindful Bubble Pop',
        description: 'A simple, satisfying game where you pop bubbles through repetitive action to help calm your mind and reduce stress.',
        color: 'bg-blue-100 border-blue-300'
      },
      {
        id: 'boxBreathing',
        title: 'Box Breathing Guide',
        description: 'Follow the animated guide to practice box breathing technique - a powerful method to reduce anxiety and improve focus.',
        color: 'bg-green-100 border-green-300'
      },
      {
        id: 'gratitudeJar',
        title: 'Gratitude Jar',
        description: 'Write down things you\'re grateful for and watch them fill up your virtual jar, promoting positive thinking and mindfulness.',
        color: 'bg-purple-100 border-purple-300'
      },
      {
        id: 'zenGarden',
        title: 'Virtual Zen Garden',
        description: 'Create peaceful patterns in your digital sand garden, promoting relaxation and meditative focus through creative expression.',
        color: 'bg-yellow-100 border-yellow-300'
      },
      {
        id: 'mindfulMatch',
        title: 'Mindful Match',
        description: 'A classic memory game. Find the matching pairs to help clear your mind and improve focus.',
        color: 'bg-pink-100 border-pink-300'
      },
      {
        id: 'affirmationSort',
        title: 'Affirmation Sort',
        description: 'Read a thought or phrase and quickly decide if it\'s a positive/helpful thought or a negative/unhelpful one. Train your brain to recognize positivity.',
        color: 'bg-indigo-100 border-indigo-300'
      },
      {
        id: 'calmConnect',
        title: 'Calm Connect',
        description: 'Connect the matching colored dots on the grid without any of the lines crossing. A simple puzzle to enter a state of flow.',
        color: 'bg-teal-100 border-teal-300'
      },
      {
        id: 'worryShredder',
        title: 'Worry Shredder',
        description: 'Write down a worry, and then watch it get shredded. A simple way to externalize and let go of negative thoughts.',
        color: 'bg-orange-100 border-orange-300'
      },
      {
        id: 'moodBoard',
        title: 'Mood Board Creator',
        description: 'Create a visual collage of positive images, quotes, and colors. Click items from the palette to build a board that makes you happy.',
        color: 'bg-violet-100 border-violet-300'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
        {games.map((game) => (
          <div
            key={game.id}
            className={`${game.color} border-2 rounded-lg shadow-md text-center p-6 transform transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-xl cursor-pointer`}
          >
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              {game.title}
            </h3>
            <p className="text-gray-700 mb-6 leading-relaxed">
              {game.description}
            </p>
            <button
              onClick={() => onSelectGame(game.id)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200"
            >
              Start Game
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Gamification Hub
        </h1>
        {activeGame === null && (
          <p className="text-lg text-gray-600">
            A space to relax, refocus, and recharge. Try these simple exercises.
          </p>
        )}
      </div>

      {/* Main Content - Conditional Rendering */}
      {activeGame === null && <GameSelectionMenu onSelectGame={setActiveGame} />}
      {activeGame === 'bubblePop' && <BubblePopGame onBack={handleBack} />}
      {activeGame === 'zenGarden' && <ZenGardenGame onBack={handleBack} />}
      {activeGame === 'boxBreathing' && <BoxBreathingGame onBack={handleBack} />}
      {activeGame === 'gratitudeJar' && <GratitudeJarGame onBack={handleBack} />}
      {activeGame === 'mindfulMatch' && <MindfulMatchGame onBack={handleBack} />}
      {activeGame === 'affirmationSort' && <AffirmationSortGame onBack={handleBack} />}
      {activeGame === 'calmConnect' && <CalmConnectGame onBack={handleBack} />}
      {activeGame === 'worryShredder' && <WorryShredderGame onBack={handleBack} />}
      {activeGame === 'moodBoard' && <MoodBoardGame onBack={handleBack} />}
    </div>
  );
};

export default GamificationHub;