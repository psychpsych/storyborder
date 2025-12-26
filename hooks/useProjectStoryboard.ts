import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { StoryFrame } from '@/types';

export function useProjectStoryboard(projectId: number) {
    // useLiveQuery makes the component reactive to DB changes
    const frames = useLiveQuery(
        () => db.frames.where('projectId').equals(projectId).sortBy('order'),
        [projectId]
    );

    const addFrame = async () => {
        const count = await db.frames.where('projectId').equals(projectId).count();

        const newFrame: StoryFrame = {
            id: crypto.randomUUID(),
            projectId: projectId,
            order: count,
            imageUrl: null,
            name: `Frame ${count + 1}`,
            sceneNumber: '',
            shotNumber: '',

            // Shot Info
            shotType: '',
            shotAngle: '',
            movement: '',
            duration: '',

            // Veo Prompt
            subject: '',
            action: '',
            environment: '',
            mood: '', // Replaces standalone "cinematography" field in UI group
            audio: '',
            voiceover: ''
        };
        await db.frames.add(newFrame);
    };

    const updateFrame = async (id: string, field: keyof StoryFrame, value: string) => {
        await db.frames.update(id, { [field]: value });
    };

    const deleteFrame = async (id: string) => {
        await db.frames.delete(id);
    };

    const setFrameImage = async (id: string, base64: string) => {
        await db.frames.update(id, { imageUrl: base64 || null });
    };

    const moveFrame = async (fromIndex: number, toIndex: number) => {
        if (!frames) return;

        const items = Array.from(frames);
        const [removed] = items.splice(fromIndex, 1);
        items.splice(toIndex, 0, removed);

        // Update orders in DB
        await db.transaction('rw', db.frames, async () => {
            for (let i = 0; i < items.length; i++) {
                const frame = items[i];
                const newShotNumber = (i + 1).toString();

                // Smart rename: if name is "Frame X", update to "Frame Y"
                let newName = frame.name;
                const namePattern = /^Frame \d+$/;
                if (frame.name && namePattern.test(frame.name)) {
                    newName = `Frame ${i + 1}`;
                }

                await db.frames.update(frame.id, {
                    order: i,
                    shotNumber: newShotNumber,
                    name: newName
                });
            }
        });
    };

    return {
        frames: frames || [],
        addFrame,
        updateFrame,
        deleteFrame,
        setFrameImage,
        moveFrame,
        isLoading: !frames
    };
}
