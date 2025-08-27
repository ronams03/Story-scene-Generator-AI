
import React, { useState } from 'react';
import { GENRES, MAX_SCENES, Genre } from '../constants';
import { SparklesIcon } from './icons';

interface GeneratorFormProps {
  onGenerate: (prompt: string, genre: Genre, sceneCount: number) => void;
  isLoading: boolean;
}

export const GeneratorForm: React.FC<GeneratorFormProps> = ({ onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [genre, setGenre] = useState<Genre>(Genre.Fantasy);
  const [sceneCount, setSceneCount] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt, genre, sceneCount);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-cyan-200 mb-2">
          Your Story Idea
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A lone astronaut discovers an ancient alien library on a forgotten moon."
          rows={3}
          className="w-full bg-gray-900/50 border border-gray-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 transition duration-150 text-gray-100 placeholder-gray-500 px-4 py-2"
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="genre" className="block text-sm font-medium text-cyan-200 mb-2">
            Genre
          </label>
          <select
            id="genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value as Genre)}
            className="w-full bg-gray-900/50 border border-gray-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 transition duration-150 px-4 py-3"
            disabled={isLoading}
          >
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sceneCount" className="block text-sm font-medium text-cyan-200 mb-2">
            Number of Scenes ({sceneCount})
          </label>
          <input
            id="sceneCount"
            type="range"
            min="1"
            max={MAX_SCENES}
            value={sceneCount}
            onChange={(e) => setSceneCount(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="text-center pt-2">
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full shadow-lg text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-500 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          {isLoading ? 'Generating...' : 'Generate Story'}
        </button>
      </div>
    </form>
  );
};
