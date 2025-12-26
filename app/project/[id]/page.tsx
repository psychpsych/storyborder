'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useProjectStoryboard } from '@/hooks/useProjectStoryboard';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableFrame } from '@/components/SortableFrame';
import { Button } from '@/components/ui/Button';
import styles from '@/app/page.module.css'; // Reuse main styles or duplicate if needed

export default function ProjectEditor({ params }: { params: Promise<{ id: string }> }) {
    // Unwrap params using React.use() or similar pattern for Next 15+, 
    // currently we can use `use` from react if available or await in server component, 
    // but this is client component. 
    // In Next.js App Router, params is a Promise in newer versions or object in older.
    // We'll treat it as a Promise and use 'use' hook for safety if on React 19/Next 15,
    // or a simple effect. For safety let's use a small state wrapper.

    const [projectId, setProjectId] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        params.then(p => {
            const id = parseInt(p.id);
            if (!isNaN(id)) setProjectId(id);
        });
    }, [params]);

    // We can't call hooks conditionally, so we pass a dummy ID or handle loading
    const { frames, addFrame, updateFrame, deleteFrame, setFrameImage, moveFrame, isLoading } = useProjectStoryboard(projectId ?? -1);
    const project = useLiveQuery(() => projectId ? db.projects.get(projectId) : undefined, [projectId]);

    useEffect(() => {
        if (project?.name) {
            document.title = `${project.name} | Storyboard`;
        }
        return () => {
            document.title = 'Storyboard';
        };
    }, [project?.name]);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = frames.findIndex((f: { id: string }) => f.id === active.id);
            const newIndex = frames.findIndex((f: { id: string }) => f.id === over.id);
            moveFrame(oldIndex, newIndex);
        }
    }

    if (!projectId || isLoading) return <div className="container">Loading Project...</div>;
    if (!project) return <div className="container">Project not found.</div>;

    return (
        <div className={styles.container}>
            <div className={styles.toolbar}>
                <div>
                    <Button variant="ghost" size="sm" onClick={() => router.push('/')}>← Back</Button>
                    <h1 className={styles.title}>{project.name}</h1>
                    <p className={styles.subtitle}>{frames.length} Frame{frames.length !== 1 ? 's' : ''}</p>
                </div>
                <div className={styles.actions}>
                    <Button onClick={addFrame}>+ Add Frame</Button>
                    <Button variant="secondary" onClick={() => window.print()}>Export PDF</Button>
                </div>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={frames.map((f: { id: string }) => f.id)}
                    strategy={rectSortingStrategy}
                >
                    <div className={`${styles.grid} print-grid`}>
                        {frames.map((frame: any, index: number) => (
                            <SortableFrame
                                key={frame.id}
                                index={index}
                                frame={frame}
                                onUpdate={updateFrame}
                                onDelete={deleteFrame}
                                onImageUpload={setFrameImage}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            {frames.length === 0 && (
                <div className={styles.emptyState}>
                    <p>Start your story by adding a frame.</p>
                    <Button onClick={addFrame}>Create First Frame</Button>
                </div>
            )}

            <div className={`${styles.bottomAction} no-print`}>
                <Button variant="ghost" onClick={addFrame} className={styles.addBtnLarge}>+ Add New Frame</Button>
            </div>
        </div>
    );
}
