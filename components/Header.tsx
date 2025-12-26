import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import styles from './Header.module.css';

export function Header() {
    return (
        <header className={styles.header}>
            <div className={`container ${styles.inner}`}>
                <Link href="/" className={styles.logo}>
                    Storyboarder
                </Link>

                <div className={styles.actions}>
                    <Button variant="ghost" size="sm">Help</Button>
                    <Button variant="secondary" size="sm">Export PDF</Button>
                </div>
            </div>
        </header>
    );
}
