/**
 * Timeline per il posizionamento animazioni
 */

import { state, getCurrentSlide, timelineState } from '../core/state.js';
import { visualSelect } from '../interactions/selection.js';
import { updatePropertiesPanel } from '../ui/properties-panel.js';
import { renderCanvas } from '../ui/renderer.js';

// Elementi DOM
let timelineRuler = null;
let timelineTracks = null;

/**
 * Inizializza il componente timeline
 */
export function initTimeline() {
    timelineRuler = document.getElementById('timeline-ruler');
    timelineTracks = document.getElementById('timeline-tracks');
}

/**
 * Renderizza la timeline
 */
export function renderTimeline() {
    const slide = getCurrentSlide();
    const elements = slide.elements.filter(el => el.animation && el.animation !== 'none');

    // Clear timeline
    timelineRuler.innerHTML = '';
    timelineTracks.innerHTML = '';

    // Render ruler
    const totalWidth = timelineState.duration * timelineState.pixelsPerSecond;
    timelineRuler.style.width = totalWidth + 'px';
    timelineTracks.style.width = totalWidth + 'px';

    // Add ticks
    for (let i = 0; i <= timelineState.duration; i++) {
        const tick = document.createElement('div');
        tick.className = 'timeline-tick' + (i % 2 === 0 ? ' major' : '');
        tick.style.left = (i * timelineState.pixelsPerSecond) + 'px';
        timelineRuler.appendChild(tick);

        if (i % 2 === 0) {
            const label = document.createElement('span');
            label.className = 'timeline-tick-label';
            label.innerText = i + 's';
            label.style.left = (i * timelineState.pixelsPerSecond) + 'px';
            timelineRuler.appendChild(label);
        }
    }

    // Render tracks and blocks
    elements.forEach((el) => {
        const track = document.createElement('div');
        track.className = 'timeline-track';
        track.style.width = totalWidth + 'px';

        const delay = el.animationDelay || 0;
        const leftPos = delay * timelineState.pixelsPerSecond;
        const blockWidth = Math.max(40, timelineState.pixelsPerSecond);

        const block = document.createElement('div');
        block.className = `timeline-block ${el.type}${state.selectedElementId === el.id ? ' selected' : ''}`;
        block.style.left = leftPos + 'px';
        block.style.width = blockWidth + 'px';
        block.dataset.elementId = el.id;

        let label = el.type;
        if (el.type === 'text') label = el.text.substring(0, 15) || 'Testo';
        else if (el.type === 'image') label = 'Immagine';
        else if (el.type === 'video') label = 'Video';
        else if (el.type === 'shape') label = 'Forma';

        block.innerHTML = `<span>${label}</span>`;

        block.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            e.stopPropagation();

            state.selectedElementId = el.id;
            visualSelect(el.id);
            updatePropertiesPanel();

            // Aggiorna solo il block selezionato
            document.querySelectorAll('.timeline-block').forEach(b => b.classList.remove('selected'));
            block.classList.add('selected');

            timelineState.isDragging = true;
            timelineState.draggedElementId = el.id;
            timelineState.dragStartX = e.clientX;
            timelineState.dragStartDelay = el.animationDelay || 0;

            document.addEventListener('mousemove', onTimelineDrag);
            document.addEventListener('mouseup', onTimelineDragEnd);
        });

        track.appendChild(block);
        timelineTracks.appendChild(track);
    });
}

/**
 * Gestisce il drag sulla timeline
 */
function onTimelineDrag(e) {
    if (!timelineState.isDragging) return;

    const deltaX = e.clientX - timelineState.dragStartX;
    const delayDelta = deltaX / timelineState.pixelsPerSecond;
    const newDelay = Math.max(0, Math.min(timelineState.duration - 1, timelineState.dragStartDelay + delayDelta));

    const slide = getCurrentSlide();
    const el = slide.elements.find(e => e.id === timelineState.draggedElementId);
    if (el) {
        el.animationDelay = parseFloat(newDelay.toFixed(2));
        updatePropertiesPanel();
        renderTimeline();
    }
}

/**
 * Finalizza il drag sulla timeline
 */
function onTimelineDragEnd() {
    timelineState.isDragging = false;
    timelineState.draggedElementId = null;
    document.removeEventListener('mousemove', onTimelineDrag);
    document.removeEventListener('mouseup', onTimelineDragEnd);
}

/**
 * Aggiorna l'animazione di un elemento
 */
export function updateElementAnimation(value) {
    const slide = getCurrentSlide();
    const el = slide.elements.find(e => e.id === state.selectedElementId);
    if (el) {
        el.animation = value;
        renderCanvas();
        renderTimeline();
    }
}

/**
 * Aggiorna il ritardo di animazione di un elemento
 */
export function updateElementAnimationDelay(value) {
    const slide = getCurrentSlide();
    const el = slide.elements.find(e => e.id === state.selectedElementId);
    if (el) {
        el.animationDelay = parseFloat(value);
        renderCanvas();
        renderTimeline();
    }
}
