
import React from 'react';
import { SceneCard } from './SceneCard';
import { Scene } from '../types';

interface StoryDisplayProps {
  scenes: Scene[];
  setScenes: React.Dispatch<React.SetStateAction<Scene[]>>;
}

export const StoryDisplay: React.FC<StoryDisplayProps> = ({ scenes, setScenes }) => {
  if (scenes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {scenes.map((scene, index) => (
        <SceneCard 
            key={scene.id} 
            scene={scene}
            updateScene={(updatedScene) => {
                setScenes(prev => prev.map(s => s.id === updatedScene.id ? updatedScene : s));
            }}
        />
      ))}
    </div>
  );
};
