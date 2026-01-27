export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export interface GenerationData {
  sampler: string;
  steps: number;
  cfgScale: number;
  seed: string;
  clipSkip?: number;
  vae?: string;
  model: string;
}

export interface ArtItem {
  id: string;
  title: string;
  type: MediaType;
  url: string;
  thumbnailUrl?: string; // For videos
  duration?: string; // For videos
  author: {
    name: string;
    avatar: string;
  };
  prompt: string;
  negativePrompt?: string;
  tags: string[];
  width: number;
  height: number;
  createdAt: string;
  generationData: GenerationData;
  resources?: {
    name: string;
    type: 'Checkpoint' | 'LoRA' | 'Embedding';
    weight?: number;
    image?: string;
  }[];
  isFavorite: boolean;
}

export type ViewState = 'FEED' | 'DETAIL' | 'UPLOAD';

export interface GeminiAnalysisResult {
  title: string;
  tags: string[];
  description: string;
  style: string;
}