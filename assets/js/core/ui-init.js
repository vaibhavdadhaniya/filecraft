// UI helper to initialize icons after DOM loads
import { icons } from './icons.js';

export function initializeIcons() {
    // Replace all <i> tags with class starting with 'ri-' with inline SVG
    document.querySelectorAll('i[class*="ri-"]').forEach(iconEl => {
        const classes = Array.from(iconEl.classList);
        const iconClass = classes.find(c => c.startsWith('ri-'));

        if (iconClass) {
            // Extract icon name from class (e.g., 'ri-file-pdf-2-fill' -> 'file-pdf-2-fill')
            const iconName = iconClass.replace('ri-', '');
            const svgString = icons[iconName];

            if (svgString) {
                // Create a wrapper span to hold the SVG
                const span = document.createElement('span');
                span.className = classes.filter(c => !c.startsWith('ri-')).join(' ');
                span.innerHTML = svgString;
                span.style.display = 'inline-flex';
                span.style.alignItems = 'center';
                span.style.justifyContent = 'center';
                span.style.width = '1em';
                span.style.height = '1em';

                // Copy inline styles from original icon
                if (iconEl.style.cssText) {
                    const originalStyles = iconEl.style.cssText;
                    span.style.cssText = span.style.cssText + '; ' + originalStyles;
                }

                // Get the SVG element and set its size
                const svg = span.querySelector('svg');
                if (svg) {
                    svg.style.width = '100%';
                    svg.style.height = '100%';
                }

                iconEl.replaceWith(span);
            }
        }
    });
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeIcons);
} else {
    initializeIcons();
}
