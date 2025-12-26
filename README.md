# Storyboarder

An open-source, professional filmmaking storyboard tool built with Next.js and Dexie.js.

## Features

- **Local-First Architecture**: All data is stored in your browser using IndexedDB. No server-side tracking.
- **Project Management**: Create multiple storyboard projects.
- **Professional Shot Metadata**: Track shot type, angle, movement, duration, subject, action, and more.
- **Drag-and-Drop Reordering**: Easily rearrange frames with automatic sequence renumbering.
- **Backup & Restore**: Export your entire workspace to JSON and restore it on any device.
- **PDF Export**: Print-ready layouts for on-set use.
- **JSON Import**: Automate storyboard creation by importing structured JSON data.

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/storyboarder.git
   cd storyboarder
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Privacy Note

This application runs client-side. **Your data never leaves your browser** unless you explicitly choose to "Export Backup". When publishing this repository, ensure you do not commit any personal backup (`.json`) files.

## License

MIT
