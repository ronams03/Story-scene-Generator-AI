
import React, { useCallback, useState } from 'react';
import { Scene } from '../types';
import { Loader } from './Loader';
import { animateImageToVideo } from '../services/geminiService';
import { VideoIcon, AudioIcon, DownloadIcon, ErrorIcon } from './icons';

interface SceneCardProps {
  scene: Scene;
  updateScene: (scene: Scene) => void;
}

const ImagePlaceholder: React.FC<{isGenerating: boolean, hasError: boolean}> = ({ isGenerating, hasError }) => (
    <div className="w-full h-full bg-gray-800 flex items-center justify-center rounded-lg">
        {isGenerating && <Loader />}
        {hasError && 
            <div className="text-center text-red-400">
                <ErrorIcon className="w-12 h-12 mx-auto mb-2"/>
                <p>Image failed to load.</p>
            </div>
        }
    </div>
);

export const SceneCard: React.FC<SceneCardProps> = ({ scene, updateScene }) => {
    const [isSpeaking, setIsSpeaking] = useState(false);

    const handleAnimate = useCallback(async () => {
        if (!scene.imageBase64 || scene.imageBase64 === 'error') return;
        
        updateScene({ ...scene, isGeneratingVideo: true, videoStatus: 'Starting animation...' });

        try {
            const url = await animateImageToVideo(scene.imageBase64, scene.text, (status) => {
                 updateScene({ ...scene, isGeneratingVideo: true, videoStatus: status });
            });
            updateScene({ ...scene, videoUrl: url, isGeneratingVideo: false, videoStatus: 'Video ready!' });
        } catch (error) {
            console.error('Error animating video:', error);
            updateScene({ ...scene, isGeneratingVideo: false, videoStatus: 'Animation failed.' });
        }
    }, [scene, updateScene]);

    const handleAudio = () => {
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        const utterance = new SpeechSynthesisUtterance(scene.text);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    return (
    <div className="bg-slate-800/60 backdrop-blur-md rounded-xl shadow-lg overflow-hidden ring-1 ring-white/10 transition-all duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="relative aspect-video">
          {scene.imageBase64 && scene.imageBase64 !== 'error' ? (
             <img src={scene.imageBase64} alt={`Scene ${scene.id}`} className="w-full h-full object-cover" />
          ) : (
            <ImagePlaceholder isGenerating={scene.isGeneratingImage} hasError={scene.imageBase64 === 'error'} />
          )}
           {scene.isGeneratingVideo && (
                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-4 text-center">
                    <Loader />
                    <p className="text-cyan-300 mt-4 animate-pulse">{scene.videoStatus || 'Generating video...'}</p>
                </div>
            )}
        </div>
        <div className="p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-cyan-300 mb-2">Scene {scene.id}</h3>
            <p className="text-gray-300 leading-relaxed">{scene.text}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 items-center">
            
            <button
                onClick={handleAnimate}
                disabled={!scene.imageBase64 || scene.imageBase64 === 'error' || scene.isGeneratingVideo || !!scene.videoUrl}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-purple-600 text-white hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
                <VideoIcon className="w-4 h-4"/>
                {scene.isGeneratingVideo ? 'Animating...' : (scene.videoUrl ? 'Animated' : 'Animate to Video')}
            </button>

            <button
                onClick={handleAudio}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${isSpeaking ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'} text-white`}
            >
                <AudioIcon className="w-4 h-4"/>
                {isSpeaking ? 'Stop' : 'Play Audio'}
            </button>

            {scene.videoUrl && (
                <a
                    href={scene.videoUrl}
                    download={`video-scene${scene.id}.mp4`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                    <DownloadIcon className="w-4 h-4"/>
                    Download Video
                </a>
            )}
            
            <div title="Direct audio download is not supported by browsers. Use a screen recorder to capture audio if needed." className="relative">
                <button
                    disabled
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-gray-600 text-gray-400 cursor-not-allowed"
                >
                    <DownloadIcon className="w-4 h-4"/>
                    Download Audio
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
