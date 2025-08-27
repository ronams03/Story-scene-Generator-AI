
import React, { useState, useCallback } from 'react';
import { GeneratorForm } from './components/GeneratorForm';
import { StoryDisplay } from './components/StoryDisplay';
import { Loader } from './components/Loader';
import { generateStoryFromPrompt, generateImageForScene } from './services/geminiService';
import { Scene } from './types';
import { Genre } from './constants';
import { LogoIcon } from './components/icons';

const App: React.FC = () => {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState<string>('');

  const handleGenerateStory = useCallback(async (prompt: string, genre: Genre, sceneCount: number) => {
    setIsLoading(true);
    setError(null);
    setScenes([]);
    setProgressMessage('Crafting your story narrative...');

    try {
      const initialScenes = await generateStoryFromPrompt(prompt, genre, sceneCount);
      setScenes(initialScenes.map(s => ({ ...s, imageBase64: null, videoUrl: null, audioUrl: null, isGeneratingImage: true, isGeneratingVideo: false, isGeneratingAudio: false, videoStatus: null })));

      setProgressMessage(`Generating images for ${initialScenes.length} scenes...`);

      const imagePromises = initialScenes.map((scene, index) =>
        generateImageForScene(scene.imagePrompt).then(imageBase64 => {
          setScenes(prevScenes => {
            const newScenes = [...prevScenes];
            if(newScenes[index]) {
              newScenes[index] = { ...newScenes[index], imageBase64, isGeneratingImage: false };
            }
            return newScenes;
          });
        }).catch(err => {
          console.error(`Failed to generate image for scene ${index + 1}:`, err);
          setScenes(prevScenes => {
            const newScenes = [...prevScenes];
            if (newScenes[index]) {
                newScenes[index] = { ...newScenes[index], isGeneratingImage: false, imageBase64: 'error' };
            }
            return newScenes;
          });
        })
      );
      
      await Promise.all(imagePromises);

    } catch (err) {
      console.error(err);
      setError('An error occurred while generating the story. Please try again.');
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-slate-800 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-7xl">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <LogoIcon className="h-10 w-10 text-cyan-400" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">AI Story Scene Generator</h1>
          </div>
        </header>

        <main>
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl ring-1 ring-white/10 mb-8">
            <GeneratorForm onGenerate={handleGenerateStory} isLoading={isLoading} />
          </div>
          
          {isLoading && (
            <div className="flex flex-col items-center justify-center text-center p-8">
              <Loader />
              <p className="mt-4 text-lg text-cyan-300 animate-pulse">{progressMessage}</p>
            </div>
          )}

          {error && <div className="text-center p-4 my-4 bg-red-900/50 text-red-300 rounded-lg">{error}</div>}
          
          <StoryDisplay scenes={scenes} setScenes={setScenes} />

        </main>
      </div>
    </div>
  );
};

export default App;
