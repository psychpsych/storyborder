import Dexie, { Table } from 'dexie';
import { Project, StoryFrame } from '@/types';

export class StoryboardDatabase extends Dexie {
    projects!: Table<Project, number>;
    frames!: Table<StoryFrame, string>;

    constructor() {
        super('StoryboardDB');
        this.version(1).stores({
            projects: '++id, name, createdAt, updatedAt',
            frames: 'id, projectId, order'
        });
    }
}

export const db = new StoryboardDatabase();
