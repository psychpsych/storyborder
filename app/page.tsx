'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from './page.module.css';

export default function Dashboard() {
  const router = useRouter();
  const projects = useLiveQuery(() => db.projects.toArray());
  const [newProjectName, setNewProjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      const id = await db.projects.add({
        name: newProjectName,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      router.push(`/project/${id}`);
    } catch (error) {
      console.error('Failed to create project', error);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project?')) {
      await db.projects.delete(id);
      // Also delete frames
      await db.frames.where('projectId').equals(id).delete();
    }
  }

  const handleCreateExample = async () => {
    try {
      const projectId = await db.projects.add({
        name: "Demo: Electric Car Commercial",
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const framesData: Partial<any>[] = [
        {
          projectId,
          order: 0,
          id: crypto.randomUUID(),
          name: "Opening Tease",
          sceneNumber: "1",
          shotNumber: "1",
          shotType: "Extreme Wide Shot (EWS)",
          shotAngle: "High Angle / Drone",
          movement: "Slow tracking forward",
          duration: "4s",
          subject: "A sleek, silver electric vehicle driving on a winding coastal road.",
          action: "The car moves smoothly through the curve. Sun glints off the ocean.",
          environment: "Big Sur coastline, Golden Hour, warm lighting.",
          mood: "Majestic, freedom, premium.",
          audio: "Wind nose, slow build of cinematic orchestral score (Hans Zimmer style).",
          voiceover: ""
        },
        {
          projectId,
          order: 1,
          id: crypto.randomUUID(),
          name: "Detail Reveal",
          sceneNumber: "1",
          shotNumber: "2",
          shotType: "Macro Close-Up (ECU)",
          shotAngle: "Eye Level",
          movement: "Rack focus",
          duration: "2s",
          subject: "The car's LED headlight matrix design.",
          action: "Light dances across the crystal-like structure of the headlight as it turns on.",
          environment: "Abstract dark luxury studio environment.",
          mood: "Technological, sophisticated, sharp.",
          audio: "Digital activation sound effect (hum + click)."
        },
        {
          projectId,
          order: 2,
          id: crypto.randomUUID(),
          name: "Interior Experience",
          sceneNumber: "2",
          shotNumber: "1",
          shotType: "Medium Shot (MS)",
          shotAngle: "Profile",
          movement: "Handheld stabilized",
          duration: "3s",
          subject: "Review mirror view of a confident driver (30s, diverse).",
          action: "Driver smiles slightly as they accelerate. Hands firm on the leather wheel.",
          environment: "Car interior, passing city lights reflecting on windows.",
          mood: "Confident, serene, controlled.",
          audio: "Muted city ambiance, quiet electric motor hum."
        },
        {
          projectId,
          order: 3,
          id: crypto.randomUUID(),
          name: "Speed Run",
          sceneNumber: "2",
          shotNumber: "2",
          shotType: "Low Angle Wide",
          shotAngle: "Low / Wheel Level",
          movement: "Tracking with car",
          duration: "3s",
          subject: "The car wheels spinning, blurring the asphalt.",
          action: "Car speeds past the camera, kicking up a small dust trail.",
          environment: "Open highway, desert landscape at dusk.",
          mood: "Fast, powerful, dynamic.",
          audio: "Whoosh of air, tire noise on asphalt."
        },
        {
          projectId,
          order: 4,
          id: crypto.randomUUID(),
          name: "Pack Shot",
          sceneNumber: "3",
          shotNumber: "1",
          shotType: "Wide Shot",
          shotAngle: "Eye Level",
          movement: "Static",
          duration: "5s",
          subject: "The car parked at a scenic overlook. Brand Logo overlay.",
          action: "Lights dim slowly. Text appears: 'The Future is Now'.",
          environment: "Overlook with city skyline in distance, Night.",
          mood: "Concluding, iconic, memorable.",
          audio: "Music swells to crescendo and fades.",
          voiceover: "Drive Tomorrow.",
          imageUrl: null
        }
      ];

      await db.frames.bulkAdd(framesData as any);
      router.push(`/project/${projectId}`);

    } catch (error) {
      console.error("Failed to seed example", error);
    }
  };

  const handleExportBackup = async () => {
    try {
      const allProjects = await db.projects.toArray();
      const allFrames = await db.frames.toArray();

      const backupData = {
        meta: {
          version: 1,
          date: new Date().toISOString(),
          type: 'full_backup'
        },
        projects: allProjects,
        frames: allFrames
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `storyboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export backup failed", error);
      alert("Failed to export backup");
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);

        // CHECK FOR FULL BACKUP RESTORE
        if (json.meta?.type === 'full_backup' && Array.isArray(json.projects) && Array.isArray(json.frames)) {
          if (!confirm(`Restore found with ${json.projects.length} projects. Import them?`)) return;

          const idMapping = new Map<number, number>(); // OldProjectID -> NewProjectID

          // Import Projects
          for (const proj of json.projects) {
            const newId = await db.projects.add({
              name: proj.name,
              createdAt: new Date(proj.createdAt),
              updatedAt: new Date(proj.updatedAt)
            });
            if (proj.id) idMapping.set(proj.id, newId as number);
          }

          // Import Frames with remapped IDs
          const framesToAdd = json.frames.map((f: any) => ({
            ...f,
            id: crypto.randomUUID(), // New UUID just in case
            projectId: f.projectId ? idMapping.get(f.projectId) : undefined
          })).filter((f: any) => f.projectId !== undefined);

          await db.frames.bulkAdd(framesToAdd);
          alert("Backup restored successfully!");
          window.location.reload();
          return;
        }

        // STANDARD SINGLE PROJECT IMPORT
        // Basic validation
        if (!json.frames || !Array.isArray(json.frames)) {
          alert("Invalid JSON format: user backup or 'frames' array missing");
          return;
        }

        const projectName = json.film_title || json.name || "Imported Project";

        const projectId = await db.projects.add({
          name: projectName,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        const framesToAdd = json.frames.map((f: any, index: number) => ({
          id: crypto.randomUUID(),
          projectId,
          order: index, // Ensure order is preserved or reset
          name: `Frame ${f.frame_number || index + 1}`,
          sceneNumber: f.scene_number || "1",
          shotNumber: f.frame_number?.toString() || (index + 1).toString(),
          shotType: f.shot_type || "",
          shotAngle: f.shotAngle || f.camera_angle || f.angle || "",
          movement: f.movement || f.camera_movement || f.move || "",
          duration: f.duration || "",
          subject: f.subject || "",
          action: f.action || "",
          environment: f.environment || f.env || "",
          mood: f.mood || "",
          audio: f.audio || f.audio_notes || "",
          voiceover: f.voiceover || f.voice_over || "",
          imageUrl: null // Images not supported in simple import yet
        }));

        await db.frames.bulkAdd(framesToAdd);
        router.push(`/project/${projectId}`);

      } catch (error) {
        console.error("Import failed", error);
        alert("Failed to import JSON");
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title}>My Projects</h1>
        <div className="flex gap-2">

          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            style={{ display: 'none' }}
            ref={fileInputRef}
          />
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>Import / Restore</Button>
          <Button variant="secondary" onClick={handleExportBackup}>Export All Backup</Button>
          <Button variant="secondary" onClick={handleCreateExample}>Load Example Demo</Button>
          <Button onClick={() => setIsCreating(true)}>+ New Project</Button>
        </div>
      </div>

      {isCreating && (
        <div className={styles.createForm}>
          <form onSubmit={handleCreate} className={styles.formInner}>
            <Input
              autoFocus
              placeholder="Project Name..."
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit">Create</Button>
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className={styles.projectGrid}>
        {projects?.map((project: any) => (
          <div
            key={project.id}
            className={styles.projectCard}
            onClick={() => router.push(`/project/${project.id}`)}
          >
            <div className={styles.projectInfo}>
              <h3 className={styles.projectName}>{project.name}</h3>
              <span className={styles.projectDate}>
                {project.createdAt.toLocaleDateString()}
              </span>
            </div>
            <Button variant="ghost" size="sm" className={styles.deleteBtn} onClick={(e) => handleDelete(project.id!, e)}>
              Delete
            </Button>
          </div>
        ))}

        {projects?.length === 0 && !isCreating && (
          <div className={styles.emptyState}>
            <p>No projects yet.</p>
            <Button onClick={() => setIsCreating(true)}>Create Your First Project</Button>
          </div>
        )}
      </div>
    </div>
  );
}
