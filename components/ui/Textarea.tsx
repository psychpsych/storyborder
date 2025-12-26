import React, { TextareaHTMLAttributes } from 'react';
import styles from './Input.module.css'; // Reusing Input styles for consistency

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className = '', label, error, ...props }, ref) => {
        return (
            <div className={styles.container}>
                {label && <label className={styles.label}>{label}</label>}
                <textarea
                    ref={ref}
                    className={`${styles.input} ${styles.textarea} ${error ? styles.hasError : ''} ${className}`}
                    {...props}
                />
                {error && <span className={styles.error}>{error}</span>}
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';
