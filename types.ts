
import { Genre } from './constants';

export interface Scene {
  id: number;
  text: string;
  imagePrompt: string;
  imageBase64: string | null | 'error';
  videoUrl: string | null;
  audioUrl: string | null;
  isGeneratingImage: boolean;
  isGeneratingVideo: boolean;
  isGeneratingAudio: boolean;
  videoStatus: string | null;
}
