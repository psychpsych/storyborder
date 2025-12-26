import { useState, useEffect } from 'react';
import { StoryFrame } from '@/types';

export function useStoryboard() {
    const [frames, setFrames] = useState<StoryFrame[]>([]);
    const [isInitialized, setIsInitialized] = useState(false);

    // Load from local storage on mount
    useEffect(() => {
        const saved = localStorage.getItem('storyboard-frames');
        if (saved) {
            try {
                setFrames(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse frames', e);
            }
        } else {
            // Start with one empty frame
            addFrame();
        }
        setIsInitialized(true);
    }, []);

    // Save to local storage on change
    useEffect(() => {
        if (isInitialized) {
            localStorage.setItem('storyboard-frames', JSON.stringify(frames));
        }
    }, [frames, isInitialized]);

    const addFrame = () => {
        const newFrame: StoryFrame = {
            id: crypto.randomUUID(),
            order: frames.length,
            imageUrl: null,

            name: `Frame ${frames.length + 1}`,
            sceneNumber: '',
            shotNumber: '',
            shotType: '',
            shotAngle: '',
            movement: '',
            duration: '',

            subject: '',
            action: '',
            environment: '',
            mood: '',
            audio: '',
            voiceover: ''
        };
        setFrames(prev => [...prev, newFrame]);
    };

    const updateFrame = (id: string, field: keyof StoryFrame, value: string) => {
        setFrames(prev => prev.map(f =>
            f.id === id ? { ...f, [field]: value } : f
        ));
    };

    const deleteFrame = (id: string) => {
        if (frames.length <= 1) return; // Prevent deleting last frame
        setFrames(prev => prev.filter(f => f.id !== id));
    };

    const setFrameImage = (id: string, base64: string) => {
        // If empty string, it clears the image
        setFrames(prev => prev.map(f =>
            f.id === id ? { ...f, imageUrl: base64 || null } : f
        ));
    };

    const moveFrame = (fromIndex: number, toIndex: number) => {
        setFrames((items) => {
            const result = Array.from(items);
            const [removed] = result.splice(fromIndex, 1);
            result.splice(toIndex, 0, removed);
            return result;
        });
    };

    return {
        frames,
        addFrame,
        updateFrame,
        deleteFrame,
        setFrameImage,
        moveFrame
    };
}
