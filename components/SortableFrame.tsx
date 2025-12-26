import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StoryCard } from './StoryCard';
import { StoryFrame } from '@/types';
import styles from './SortableFrame.module.css';

interface SortableFrameProps {
    frame: StoryFrame;
    index: number;
    onUpdate: (id: string, field: keyof StoryFrame, value: string) => void;
    onDelete: (id: string) => void;
    onImageUpload: (id: string, base64: string) => void;
}

export function SortableFrame(props: SortableFrameProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: props.frame.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 999 : 'auto',
        position: 'relative' as const,
    };

    return (
        <div ref={setNodeRef} style={style} className={styles.wrapper}>
            {/* Drag Handle Overlay or integrated into Card Header */}
            <div className={styles.dragHandle} {...attributes} {...listeners}>
                ⠿
            </div>
            <StoryCard {...props} />
        </div>
    );
}
