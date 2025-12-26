export interface Project {
    id?: number;
    name: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface StoryFrame {
    id: string; // UUID
    projectId?: number;
    order: number;

    // Header
    name?: string;
    sceneNumber: string; // e.g. "1A"
    shotNumber: string;  // e.g. "1"

    // Visual
    imageUrl: string | null;

    // Professional Shot Info
    shotType: string;
    shotAngle: string;
    movement: string;
    duration: string;

    // Veo 3.1 Prompts
    subject: string;
    action: string;
    environment: string;
    mood: string;
    audio: string;
    voiceover: string;
}

export type ViewMode = 'grid' | 'list';
