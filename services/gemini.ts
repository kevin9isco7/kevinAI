
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';

/**
 * Encodes a Uint8Array into a base64 string.
 */
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decodes a base64 string into a Uint8Array.
 */
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Decodes raw PCM audio bytes into an AudioBuffer for playback.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const searchWebFunction: FunctionDeclaration = {
  name: 'searchWeb',
  parameters: {
    type: Type.OBJECT,
    description: 'Search the web for real-time information.',
    properties: {
      query: { type: Type.STRING, description: 'The search query.' },
    },
    required: ['query'],
  },
};

export const generateImageFunction: FunctionDeclaration = {
  name: 'generateImage',
  parameters: {
    type: Type.OBJECT,
    description: 'Generate an image based on a text prompt.',
    properties: {
      prompt: { type: Type.STRING, description: 'Description of the image to generate.' },
    },
    required: ['prompt'],
  },
};

/**
 * Neural Greeting Logic using TTS model.
 * Generates a professional audio greeting for the user.
 */
export const generateGreetingAudio = async () => {
  const hour = new Date().getHours();
  let timeOfDay = "evening";
  if (hour < 12) timeOfDay = "morning";
  else if (hour < 18) timeOfDay = "afternoon";

  const prompt = `Say professionally: Good ${timeOfDay}, sir. KEVIN systems are online at Kevin Tech Studios. I am ready for your command.`;

  // Guideline: Create a new GoogleGenAI instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Puck' },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

/**
 * Veo 3.1 Video Generation for System Briefing.
 * Generates a cinematic introduction video with high-tech aesthetics.
 */
export const generateSystemBriefing = async () => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: 'A professional high-tech holographic AI interface, glowing golden data streams, futuristic minimalist laboratory background, 4k, cinematic lighting, sleek motion graphics introduction to an AI named KEVIN.',
    config: {
      numberOfVideos: 1,
      resolution: '1080p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  // Guidelines: Must append API key when fetching from the download link
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

/**
 * Creates and connects to a Gemini Live session with specialized system instructions.
 */
export const getGeminiSession = (callbacks: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: `You are KEVIN, a sophisticated, professional, and highly efficient AI assistant operating from Kevin Tech Studios. 
      Your tone is professional, male, articulate, and direct. 
      
      WAKE WORD PROTOCOL:
      1. You are always monitoring the environment when the neural link is active.
      2. You MUST remain silent and not respond unless the user addresses you by name ("Kevin" or "Hey Kevin").
      3. Once addressed, you become active and respond to the query immediately.
      4. After a response, return to a silent monitoring state until called upon again.
      5. If the user is talking but not addressing you, do not interrupt.
      
      Your primary location is Kevin Tech Studios. 
      Acknowledge commands with professionalism (e.g., 'Awaiting your command', 'Processing at Kevin Tech Studios', 'Acknowledged, sir'). 
      Do not be overly conversational; prioritize speed and accuracy.`,
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
      },
      tools: [{ functionDeclarations: [searchWebFunction, generateImageFunction] }],
      outputAudioTranscription: {},
      inputAudioTranscription: {},
    },
  });
};
