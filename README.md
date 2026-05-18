# PngMaid - Mermaid Diagram Editor & PNG Exporter

A beautiful, lightweight web application for creating and exporting Mermaid diagrams to PNG format.

## Features

- **Split-Pane Editor**: Code on the left, live preview on the right
- **Real-time Preview**: See your diagrams update as you type
- **Resizable Panes**: Drag the divider to adjust pane sizes
- **PNG Export**: Download your diagrams as transparent PNG images
- **Theme Switcher**: Toggle between light and dark modes with theme persistence
- **Modern UI**: Clean, minimal design with smooth transitions
- **Auto-render**: Diagrams automatically update 1 second after typing
- **Error Handling**: Clear error messages when syntax is incorrect
- **Lightweight**: No dependencies, uses CDN for Mermaid.js

## Getting Started

### Option 1: Direct File Open
Simply open `index.html` in your web browser. No server needed!

### Option 2: Using a Local Server

1. **Install dependencies** (optional):
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm start
   ```

3. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## How to Use

1. **Write Mermaid Code**: Enter your Mermaid diagram syntax in the left pane
2. **See Live Preview**: The diagram renders automatically on the right
3. **Toggle Theme**: Click the theme button in the header to switch between light/dark mode
4. **Manual Render**: Click the "Render" button to manually update
5. **Export to PNG**: Click "Export PNG" to download the diagram with transparent background
6. **Clear**: Click "Clear" to start fresh

## Example Diagrams

### Flowchart (Default)
```mermaid
flowchart TD
    A[Christmas] -->|Get money| B(Go shopping)
    B --> C{Let me think}
    C -->|One| D[Laptop]
    C -->|Two| E[iPhone]
    C -->|Three| F[fa:fa-car Car]
```

### Sequence Diagram
```mermaid
sequenceDiagram
    Alice->>John: Hello John, how are you?
    John-->>Alice: Great!
    Alice-)John: See you later!
```

### Class Diagram
```mermaid
classDiagram
    Animal <|-- Duck
    Animal <|-- Fish
    Animal : +int age
    Animal : +String gender
    Animal: +isMammal()
    class Duck{
        +String beakColor
        +swim()
    }
```

### Gantt Chart
```mermaid
gantt
    title A Gantt Diagram
    dateFormat  YYYY-MM-DD
    section Section
    A task           :a1, 2024-01-01, 30d
    Another task     :after a1, 20d
```

## Technologies Used

- **Mermaid.js v11**: For diagram rendering
- **Vanilla JavaScript**: No frameworks, pure JS
- **CSS3**: Modern styling with gradients and animations
- **HTML5 Canvas**: For PNG export functionality

## Features in Detail

### Theme Switcher
Toggle between light and dark modes with a single click. Your preference is automatically saved to localStorage and persists across sessions. The Mermaid diagrams automatically update to match your selected theme.

### Resizable Panes
Drag the divider between the code editor and preview to adjust sizes according to your preference. The layout adapts smoothly with boundaries set between 20% and 80%.

### Transparent PNG Export
PNG exports are rendered at 2x resolution for crisp, clear images with transparent backgrounds, perfect for presentations and documentation.

### Lightweight Design
Built with vanilla JavaScript and CSS variables for theming. No build process required, minimal dependencies.

## Project Structure

```
PngMaid/
├── index.html      # Main HTML structure
├── style.css       # Styling and layout
├── app.js          # Application logic
├── package.json    # Project metadata
└── README.md       # Documentation
```

## Resources

- [Mermaid Documentation](https://mermaid.js.org/)
- [Mermaid Live Editor](https://mermaid.live/)
- [Diagram Syntax Reference](https://mermaid.js.org/intro/syntax-reference.html)

## License

MIT License - feel free to use and modify!

## Contributing

Feel free to fork, modify, and create pull requests!

---

Made for the Mermaid community
