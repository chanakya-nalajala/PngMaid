// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const codeEditor = document.getElementById('codeEditor');
    const preview = document.getElementById('preview');
    const previewContainer = document.getElementById('previewContainer');
    const renderBtn = document.getElementById('renderBtn');
    const exportBtn = document.getElementById('exportBtn');
    const clearBtn = document.getElementById('clearBtn');
    const themeToggle = document.getElementById('themeToggle');
    const zoomInBtn = document.getElementById('zoomIn');
    const zoomOutBtn = document.getElementById('zoomOut');
    const resetViewBtn = document.getElementById('resetView');
    const panUpBtn = document.getElementById('panUp');
    const panDownBtn = document.getElementById('panDown');
    const panLeftBtn = document.getElementById('panLeft');
    const panRightBtn = document.getElementById('panRight');
    const copyCodeBtn = document.getElementById('copyCode');
    const toggleFullscreenBtn = document.getElementById('toggleFullscreen');
    const zoomLevelDisplay = document.getElementById('zoomLevel');
    const status = document.getElementById('status');
    const resizer = document.querySelector('.resizer');
    const leftPane = document.querySelector('.pane-left');

    // Zoom and Pan state
    let zoomLevel = 1;
    let panX = 0;
    let panY = 0;
    const zoomStep = 0.1;
    const panStep = 50;
    const minZoom = 0.25;
    const maxZoom = 4;

    // Initialize theme
    initTheme();

    // Auto-render on load
    renderDiagram();

    // Event Listeners
    renderBtn.addEventListener('click', renderDiagram);
    exportBtn.addEventListener('click', exportToPNG);
    clearBtn.addEventListener('click', clearEditor);
    themeToggle.addEventListener('click', toggleTheme);
    zoomInBtn.addEventListener('click', () => zoom(zoomStep));
    zoomOutBtn.addEventListener('click', () => zoom(-zoomStep));
    resetViewBtn.addEventListener('click', resetView);
    panUpBtn.addEventListener('click', () => pan(0, -panStep));
    panDownBtn.addEventListener('click', () => pan(0, panStep));
    panLeftBtn.addEventListener('click', () => pan(-panStep, 0));
    panRightBtn.addEventListener('click', () => pan(panStep, 0));
    copyCodeBtn.addEventListener('click', copyCodeToClipboard);
    toggleFullscreenBtn.addEventListener('click', toggleFullscreen);
    codeEditor.addEventListener('input', debounce(renderDiagram, 1000));

    // Mouse wheel zoom
    previewContainer.addEventListener('wheel', handleWheel, { passive: false });

    // Keyboard shortcuts for zoom
    document.addEventListener('keydown', handleKeyboardZoom);

    // Fullscreen change event
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
    document.addEventListener('mozfullscreenchange', updateFullscreenButton);
    document.addEventListener('MSFullscreenChange', updateFullscreenButton);

    // Render Diagram Function
    async function renderDiagram() {
        const code = codeEditor.value.trim();
        
        if (!code) {
            preview.innerHTML = '<p style="color: #6c757d; text-align: center;">Enter Mermaid code to see preview</p>';
            updateStatus('', '');
            return;
        }

        try {
            // Clear previous diagram
            preview.innerHTML = '';
            
            // Generate unique ID for this render
            const id = 'mermaid-' + Date.now();
            
            // Render the diagram
            const { svg } = await window.mermaid.render(id, code);
            
            // Insert the SVG
            preview.innerHTML = svg;
            
            updateStatus('Rendered successfully', 'success');
        } catch (error) {
            console.error('Mermaid render error:', error);
            preview.innerHTML = `<div style="color: #dc3545; padding: 1rem;">
                <strong>Error rendering diagram:</strong><br>
                <pre style="margin-top: 0.5rem; font-size: 0.9rem;">${error.message}</pre>
            </div>`;
            updateStatus('Render failed', 'error');
        }
    }

    // Export to PNG Function
    async function exportToPNG() {
        const svgElement = preview.querySelector('svg');

        if (!svgElement) {
            alert('Please render a diagram first!');
            return;
        }

        try {
            // Clone the SVG to avoid modifying the original
            const clonedSvg = svgElement.cloneNode(true);

            // Get SVG dimensions
            const svgBox = svgElement.getBoundingClientRect();
            const scale = 4; // Maximum quality - 4x resolution

            // Set explicit dimensions on the cloned SVG
            clonedSvg.setAttribute('width', svgBox.width);
            clonedSvg.setAttribute('height', svgBox.height);

            // Serialize the SVG with inline styles
            const svgData = new XMLSerializer().serializeToString(clonedSvg);

            // Create a data URL with proper encoding
            const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);

            // Create canvas with maximum quality settings
            const canvas = document.createElement('canvas');
            canvas.width = svgBox.width * scale;
            canvas.height = svgBox.height * scale;
            const ctx = canvas.getContext('2d', { alpha: true });

            // Enable high-quality rendering
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Create image
            const img = new Image();

            img.onload = function() {
                try {
                    // Don't fill background - leave it transparent
                    // ctx.fillStyle = 'white';
                    // ctx.fillRect(0, 0, canvas.width, canvas.height);

                    // Scale and draw the image
                    ctx.scale(scale, scale);
                    ctx.drawImage(img, 0, 0);

                    // Convert to PNG and download
                    canvas.toBlob(function(blob) {
                        if (!blob) {
                            throw new Error('Failed to create blob');
                        }

                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'mermaid-diagram-' + Date.now() + '.png';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);

                        updateStatus('Exported successfully', 'success');
                        setTimeout(() => updateStatus('', ''), 2000);
                    }, 'image/png');
                } catch (error) {
                    console.error('Canvas error:', error);
                    fallbackExportSVG(svgElement);
                }
            };

            img.onerror = function(error) {
                console.error('Error loading SVG:', error);
                fallbackExportSVG(svgElement);
            };

            img.src = svgDataUrl;
        } catch (error) {
            console.error('Export error:', error);
            fallbackExportSVG(svgElement);
        }
    }

    // Fallback: Export as SVG if PNG fails
    function fallbackExportSVG(svgElement) {
        try {
            const svgData = new XMLSerializer().serializeToString(svgElement);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'mermaid-diagram-' + Date.now() + '.svg';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            updateStatus('Exported as SVG (PNG unavailable)', 'success');
            setTimeout(() => updateStatus('', ''), 3000);
        } catch (error) {
            alert('Export failed: ' + error.message);
        }
    }

    // Clear Editor Function
    function clearEditor() {
        if (confirm('Are you sure you want to clear the editor?')) {
            codeEditor.value = '';
            preview.innerHTML = '<p style="color: #6c757d; text-align: center;">Enter Mermaid code to see preview</p>';
            updateStatus('', '');
        }
    }

    // Update Status Function
    function updateStatus(message, type) {
        status.textContent = message;
        status.className = 'status ' + type;
    }

    // Debounce Function
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Resizer Functionality
    let isResizing = false;

    resizer.addEventListener('mousedown', function(e) {
        isResizing = true;
        document.body.style.cursor = 'col-resize';
    });

    document.addEventListener('mousemove', function(e) {
        if (!isResizing) return;

        const containerWidth = document.querySelector('.main-content').offsetWidth;
        const newLeftWidth = (e.clientX / containerWidth) * 100;

        // Set boundaries (20% to 80%)
        if (newLeftWidth >= 20 && newLeftWidth <= 80) {
            leftPane.style.flex = `0 0 ${newLeftWidth}%`;
        }
    });

    document.addEventListener('mouseup', function() {
        isResizing = false;
        document.body.style.cursor = 'default';
    });

    // Zoom and Pan Management
    function zoom(delta) {
        zoomLevel = Math.max(minZoom, Math.min(maxZoom, zoomLevel + delta));
        applyTransform();
    }

    function pan(deltaX, deltaY) {
        panX += deltaX;
        panY += deltaY;
        applyTransform();
    }

    function resetView() {
        zoomLevel = 1;
        panX = 0;
        panY = 0;
        applyTransform();
    }

    function applyTransform() {
        preview.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
        zoomLevelDisplay.textContent = `${Math.round(zoomLevel * 100)}%`;

        // Update button states
        zoomInBtn.disabled = zoomLevel >= maxZoom;
        zoomOutBtn.disabled = zoomLevel <= minZoom;
    }

    function handleWheel(e) {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -zoomStep : zoomStep;
            zoom(delta);
        }
    }

    function handleKeyboardZoom(e) {
        if ((e.ctrlKey || e.metaKey)) {
            if (e.key === '+' || e.key === '=') {
                e.preventDefault();
                zoom(zoomStep);
            } else if (e.key === '-' || e.key === '_') {
                e.preventDefault();
                zoom(-zoomStep);
            } else if (e.key === '0') {
                e.preventDefault();
                resetView();
            }
        }
    }

    // Copy Code to Clipboard
    async function copyCodeToClipboard() {
        const code = codeEditor.value.trim();

        if (!code) {
            updateStatus('No code to copy', 'error');
            setTimeout(() => updateStatus('', ''), 2000);
            return;
        }

        try {
            await navigator.clipboard.writeText(code);
            updateStatus('Code copied to clipboard!', 'success');
            setTimeout(() => updateStatus('', ''), 2000);

            // Visual feedback on button
            copyCodeBtn.style.background = 'var(--accent-secondary)';
            copyCodeBtn.style.color = 'white';
            setTimeout(() => {
                copyCodeBtn.style.background = '';
                copyCodeBtn.style.color = '';
            }, 300);
        } catch (error) {
            console.error('Failed to copy:', error);
            updateStatus('Failed to copy code', 'error');
            setTimeout(() => updateStatus('', ''), 2000);
        }
    }

    // Toggle Fullscreen for Preview Pane Only
    function toggleFullscreen() {
        const previewPane = document.querySelector('.preview-container');

        if (!document.fullscreenElement &&
            !document.webkitFullscreenElement &&
            !document.mozFullScreenElement &&
            !document.msFullscreenElement) {
            // Enter fullscreen
            if (previewPane.requestFullscreen) {
                previewPane.requestFullscreen();
            } else if (previewPane.webkitRequestFullscreen) {
                previewPane.webkitRequestFullscreen();
            } else if (previewPane.mozRequestFullScreen) {
                previewPane.mozRequestFullScreen();
            } else if (previewPane.msRequestFullscreen) {
                previewPane.msRequestFullscreen();
            }
        } else {
            // Exit fullscreen
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }

    // Update fullscreen button icon/state
    function updateFullscreenButton() {
        const isFullscreen = document.fullscreenElement ||
                            document.webkitFullscreenElement ||
                            document.mozFullScreenElement ||
                            document.msFullscreenElement;

        // Update button icon to show exit fullscreen when in fullscreen mode
        if (isFullscreen) {
            toggleFullscreenBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M5.5 0a.5.5 0 0 1 .5.5v4A1.5 1.5 0 0 1 4.5 6h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5zm5 0a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 10 4.5v-4a.5.5 0 0 1 .5-.5zM0 10.5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 6 11.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5zm10 1a1.5 1.5 0 0 1 1.5-1.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4z"/>
                </svg>
            `;
            toggleFullscreenBtn.title = 'Exit Fullscreen';
        } else {
            toggleFullscreenBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4A1.5 1.5 0 0 1 1.5 0h4a.5.5 0 0 1 0 1h-4zM10 .5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 16 1.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5zM.5 10a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 0 14.5v-4a.5.5 0 0 1 .5-.5zm15 0a.5.5 0 0 1 .5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5z"/>
                </svg>
            `;
            toggleFullscreenBtn.title = 'Toggle Fullscreen';
        }
    }

    // Theme Management
    function initTheme() {
        const savedTheme = localStorage.getItem('pngmaid-theme') || 'light';
        setTheme(savedTheme);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
    }

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('pngmaid-theme', theme);

        // Update Mermaid theme
        const mermaidTheme = theme === 'dark' ? 'dark' : 'default';
        window.mermaid.initialize({
            startOnLoad: false,
            theme: mermaidTheme,
            securityLevel: 'loose'
        });

        // Re-render diagram with new theme
        if (codeEditor.value.trim()) {
            renderDiagram();
        }
    }
});
