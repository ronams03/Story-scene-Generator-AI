
import { GoogleGenAI, Type } from "@google/genai";
import { Genre } from "../constants";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const storySchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: {
        type: Type.NUMBER,
        description: 'The scene number, starting from 1.'
      },
      text: {
        type: Type.STRING,
        description: 'The descriptive text for this scene.'
      },
      imagePrompt: {
        type: Type.STRING,
        description: 'A detailed, vivid prompt for an image generation model to create a picture for this scene. Describe characters, setting, mood, and action. Style: cinematic, photorealistic.'
      }
    },
    required: ['id', 'text', 'imagePrompt']
  }
};


export const generateStoryFromPrompt = async (prompt: string, genre: Genre, sceneCount: number): Promise<{ id: number; text: string; imagePrompt: string; }[]> => {
  const systemInstruction = `You are a master storyteller. Create a compelling story based on the user's prompt.
The story should be in the ${genre} genre.
Divide the story into exactly ${sceneCount} distinct scenes.
For each scene, provide the scene text and a detailed image prompt suitable for an AI image generator.
The final output must be a JSON array of scene objects, adhering to the provided schema.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Create a story about: ${prompt}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: storySchema,
    }
  });
  
  const jsonText = response.text.trim();
  const storyData = JSON.parse(jsonText);

  if (!Array.isArray(storyData) || storyData.length === 0) {
    throw new Error("Failed to generate a valid story structure.");
  }
  
  return storyData;
};

export const generateImageForScene = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: `${prompt}, cinematic lighting, high detail, 8k`,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: '16:9',
    },
  });

  const base64ImageBytes = response.generatedImages[0].image.imageBytes;
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const animateImageToVideo = async (
    base64Image: string,
    prompt: string,
    onProgress: (status: string) => void
  ): Promise<string> => {
    
    onProgress("Initializing animation...");
    const mimeType = base64Image.split(';')[0].split(':')[1];
    const imageBytes = base64Image.split(',')[1];

    let operation = await ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: `Animate this image based on the following scene description: "${prompt}". Create a short, dynamic 3-second video clip. Introduce subtle motion like camera pans, character breathing, or environmental effects (wind, rain).`,
      image: {
        imageBytes: imageBytes,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1,
      }
    });
    
    onProgress("Animation request sent. Waiting for processing...");
    await sleep(5000);

    let pollCount = 0;
    const progressMessages = [
      "Warming up the animation engine...",
      "Rendering initial frames...",
      "Applying motion effects...",
      "Compositing video layers...",
      "Finalizing the video stream...",
      "Almost there, preparing download..."
    ];

    while (!operation.done) {
      onProgress(progressMessages[pollCount % progressMessages.length]);
      await sleep(10000); // Poll every 10 seconds
      operation = await ai.operations.getVideosOperation({ operation: operation });
      pollCount++;
    }

    onProgress("Animation complete!");

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Video generation completed, but no download link was found.");
    }

    // The URI is directly usable for fetching, but we need to append the API key.
    return `${downloadLink}&key=${process.env.API_KEY}`;
};
