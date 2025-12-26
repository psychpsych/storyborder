import React, { useState } from 'react';
import { StoryFrame } from '@/types';
import { DropZone } from '@/components/DropZone';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import styles from './StoryCard.module.css';

interface StoryCardProps {
    frame: StoryFrame;
    index: number;
    onUpdate: (id: string, field: keyof StoryFrame, value: string) => void;
    onDelete: (id: string) => void;
    onImageUpload: (id: string, base64: string) => void;
}

export function StoryCard({ frame, index, onUpdate, onDelete, onImageUpload }: StoryCardProps) {
    const [copied, setCopied] = useState(false);

    const handleCopyJson = () => {
        // User requested JSON to start with shotType for prompting flow
        const dataToCopy = {
            shotType: frame.shotType,
            shotAngle: frame.shotAngle,
            movement: frame.movement,
            duration: frame.duration,
            subject: frame.subject,
            action: frame.action,
            environment: frame.environment,
            mood: frame.mood
        };
        navigator.clipboard.writeText(JSON.stringify(dataToCopy, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <div className={styles.headerInputs}>
                    <div className={styles.metaGroup}>
                        <Input
                            className={styles.metaInput}
                            placeholder="SC"
                            title="Scene Number"
                            value={frame.sceneNumber || ''}
                            onChange={(e) => onUpdate(frame.id, 'sceneNumber', e.target.value)}
                        />
                        <Input
                            className={styles.metaInput}
                            placeholder="SH"
                            title="Shot Number"
                            value={frame.shotNumber || ''}
                            onChange={(e) => onUpdate(frame.id, 'shotNumber', e.target.value)}
                        />
                    </div>
                    <input
                        className={styles.nameInput}
                        value={frame.name || `Frame ${index + 1}`}
                        onChange={(e) => onUpdate(frame.id, 'name', e.target.value)}
                        placeholder="Frame Name"
                    />
                </div>

                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={handleCopyJson} className={styles.copyBtn}>
                        {copied ? '✓' : 'JSON'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onDelete(frame.id)} className={styles.deleteBtn}>
                        ×
                    </Button>
                </div>
            </div>

            <div className={styles.body}>
                <div className={styles.imageCol}>
                    <div className={styles.imageArea}>
                        {frame.imageUrl ? (
                            <div className={styles.imageContainer}>
                                <img src={frame.imageUrl} alt={frame.name} className={styles.image} />
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className={styles.changeImageBtn}
                                    onClick={() => onImageUpload(frame.id, '')}
                                >
                                    Change
                                </Button>
                            </div>
                        ) : (
                            <DropZone onImageSelected={(base64) => onImageUpload(frame.id, base64)} />
                        )}
                    </div>

                    <div className={styles.shotInfoGrid}>
                        <Input
                            placeholder="Shot (MCU)"
                            value={frame.shotType || ''}
                            onChange={e => onUpdate(frame.id, 'shotType', e.target.value)}
                            className={styles.compactInput}
                        />
                        <Input
                            placeholder="Angle (Low)"
                            value={frame.shotAngle || ''}
                            onChange={e => onUpdate(frame.id, 'shotAngle', e.target.value)}
                            className={styles.compactInput}
                        />
                        <Input
                            placeholder="Move (Pan)"
                            value={frame.movement || ''}
                            onChange={e => onUpdate(frame.id, 'movement', e.target.value)}
                            className={styles.compactInput}
                        />
                        <Input
                            placeholder="Dur (2s)"
                            value={frame.duration || ''}
                            onChange={e => onUpdate(frame.id, 'duration', e.target.value)}
                            className={styles.compactInput}
                        />
                    </div>
                </div>

                <div className={styles.contentCol}>
                    <div className={styles.fieldRow}>
                        <label className={styles.fieldLabel}>Subject</label>
                        <Textarea
                            className={styles.inlineInput}
                            placeholder="Character/Object details (e.g. 'A futuristic robot with glowing blue eyes')"
                            value={frame.subject || ''}
                            onChange={(e) => onUpdate(frame.id, 'subject', e.target.value)}
                        />
                    </div>
                    <div className={styles.fieldRow}>
                        <label className={styles.fieldLabel}>Action</label>
                        <Textarea
                            className={styles.inlineInput}
                            placeholder="Movement/Activity (e.g. 'Walking swiftly through a crowded cyberpunk market')"
                            value={frame.action || ''}
                            onChange={(e) => onUpdate(frame.id, 'action', e.target.value)}
                        />
                    </div>
                    <div className={styles.fieldRow}>
                        <label className={styles.fieldLabel}>Env</label>
                        <Textarea
                            className={styles.inlineInput}
                            placeholder="Setting/Lighting (e.g. 'Rainy night, neon lights reflecting on wet pavement')"
                            value={frame.environment || ''}
                            onChange={(e) => onUpdate(frame.id, 'environment', e.target.value)}
                        />
                    </div>
                    <div className={styles.fieldRow}>
                        <label className={styles.fieldLabel}>Mood</label>
                        <Textarea
                            className={styles.inlineInput}
                            placeholder="Style/Tone (e.g. 'Cinematic, noir atmosphere, high contrast')"
                            value={frame.mood || ''}
                            onChange={(e) => onUpdate(frame.id, 'mood', e.target.value)}
                        />
                    </div>
                    <div className={styles.fieldRow}>
                        <label className={styles.fieldLabel}>Audio</label>
                        <Textarea
                            className={styles.inlineInput}
                            placeholder="Sound/Music..."
                            value={frame.audio || ''}
                            onChange={(e) => onUpdate(frame.id, 'audio', e.target.value)}
                        />
                    </div>
                    <div className={styles.fieldRow}>
                        <label className={styles.fieldLabel}>VO</label>
                        <Textarea
                            className={styles.inlineInput}
                            placeholder="Voiceover/Dialogue..."
                            value={frame.voiceover || ''}
                            onChange={(e) => onUpdate(frame.id, 'voiceover', e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
