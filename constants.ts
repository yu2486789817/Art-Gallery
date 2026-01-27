import { ArtItem, MediaType } from './types';

export const MOCK_ART: ArtItem[] = [
  {
    id: '1',
    title: 'Neon Samurai',
    type: MediaType.IMAGE,
    url: 'https://images.unsplash.com/photo-1515462277126-2dd0c162007a?auto=format&fit=crop&q=80&w=1000',
    width: 2048,
    height: 3072,
    author: {
      name: 'PixelMaster99',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PixelMaster'
    },
    prompt: '(masterpiece), (best quality), break, raw photo, 8k uhd, cyberpunk street, rain, neon lights, <lora:neon_lighting:0.7>, katana, glowing eyes, cinematic lighting, dramatic shadows, wet pavement reflections, volumetric fog',
    negativePrompt: '(deformed iris, deformed pupils), text, close up, cropped, out of frame, worst quality, low quality, jpeg artifacts, ugly, duplicate, morbid, mutilated, extra fingers, mutated hands',
    tags: ['Cyberpunk', 'Anime', 'Character'],
    createdAt: '2 hours ago',
    generationData: {
      model: 'Midjourney v6',
      sampler: 'DPM++ 2M Karras',
      steps: 30,
      cfgScale: 7.0,
      seed: '3425235212',
      vae: 'vae-ft-mse-840000'
    },
    resources: [
      { name: 'RealisticVision V6.0', type: 'Checkpoint', image: 'https://picsum.photos/seed/res1/50/50' },
      { name: 'NeonLighting_v2', type: 'LoRA', weight: 0.7, image: 'https://picsum.photos/seed/res2/50/50' }
    ],
    isFavorite: true
  },
  {
    id: '2',
    title: 'Fluid Dreams',
    type: MediaType.IMAGE,
    url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1000',
    width: 1024,
    height: 1024,
    author: {
      name: 'ArtGenius',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ArtGenius'
    },
    prompt: 'Abstract liquid metal, flowing purple and pink gradients, 3d render, glossy finish, surrealism',
    tags: ['Abstract', '3D', 'Texture'],
    createdAt: '5 hours ago',
    generationData: {
      model: 'DALL-E 3',
      sampler: 'Standard',
      steps: 25,
      cfgScale: 5.0,
      seed: '98237423',
    },
    isFavorite: false
  },
  {
    id: '3',
    title: 'Bioluminescent Woods',
    type: MediaType.IMAGE,
    url: 'https://images.unsplash.com/photo-1448375240586-dfd8d395ea6c?auto=format&fit=crop&q=80&w=1000',
    width: 1920,
    height: 1080,
    author: {
      name: 'ForestWalker',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Forest'
    },
    prompt: 'Mystic forest, glowing giant mushrooms, fireflies, night time, fantasy atmosphere, unreal engine 5 render',
    tags: ['Landscape', 'Fantasy', 'Nature'],
    createdAt: '1 day ago',
    generationData: {
      model: 'Midjourney v5.2',
      sampler: 'Euler a',
      steps: 40,
      cfgScale: 8.5,
      seed: '123987456',
    },
    isFavorite: false
  },
  {
    id: '4',
    title: 'Star Commander',
    type: MediaType.IMAGE,
    url: 'https://images.unsplash.com/photo-1614728853975-69c9607722eb?auto=format&fit=crop&q=80&w=1000',
    width: 1024,
    height: 1280,
    author: {
      name: 'SpaceCadet',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Space'
    },
    prompt: 'Sci-fi space marine helmet, intricate details, metallic texture, reflections of stars, cinematic shot',
    tags: ['Sci-Fi', 'Portrait', 'Character'],
    createdAt: '3 days ago',
    generationData: {
      model: 'Leonardo AI',
      sampler: 'DPM++ SDE',
      steps: 35,
      cfgScale: 9.0,
      seed: '5647382910',
    },
    isFavorite: true
  },
    {
    id: '5',
    title: 'Neo Tokyo Flight',
    type: MediaType.VIDEO,
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&q=80&w=1000',
    duration: '0:14',
    width: 1920,
    height: 1080,
    author: {
      name: 'MotionMaster',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Motion'
    },
    prompt: 'Aerial view of futuristic neo tokyo city, cyberpunk style, flying cars, neon lights, night, 4k video',
    tags: ['Sci-Fi', 'City', 'Video'],
    createdAt: '4 hours ago',
    generationData: {
      model: 'Runway Gen-2',
      sampler: 'N/A',
      steps: 0,
      cfgScale: 0,
      seed: 'N/A',
    },
    isFavorite: false
  }
];