import React, { useRef, useState } from 'react';
import styles from './DropZone.module.css';

interface DropZoneProps {
    onImageSelected: (base64: string) => void;
    className?: string;
}

export function DropZone({ onImageSelected, className = '' }: DropZoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const file = e.dataTransfer.files[0];
        processFile(file);
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const processFile = (file: File) => {
        if (!file || !file.type.startsWith('image/')) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            if (result) onImageSelected(result);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div
            className={`${styles.dropzone} ${isDragOver ? styles.dragover : ''} ${className}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleClick}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleChange}
                accept="image/*"
                className={styles.hiddenInput}
            />
            <div className={styles.content}>
                <span className={styles.icon}>+</span>
                <span className={styles.text}>Upload Image</span>
            </div>
        </div>
    );
}
