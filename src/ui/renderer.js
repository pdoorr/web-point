/**
 * Rendering Engine - gestisce il rendering dell'interfaccia
 */

import { state, getCurrentSlide } from '../core/state.js';
import { visualSelect } from '../interactions/selection.js';
import { setCanvasRef as setDragCanvasRef, startDrag } from '../interactions/drag-manager.js';
import { setCanvasRef as setResizeCanvasRef, startResize } from '../interactions/resize-manager.js';
import { setupVideoEventHandlers, updateVideoState, applyCropStyles, createVideoOverlay } from '../elements/base.js';
import { handleVideoClickStart, handleVideoMouseUp, setVideoStateChangedCallback } from '../elements/video.js';
import { updatePropertiesPanel } from './properties-panel.js';
import { renderTimeline } from '../components/timeline.js';

// Riferimenti DOM
let canvas = null;
let slideList = null;
let inpSlideBg = null;

// Funzioni di rendering esterne (settate dall'esterno)
let onRenderCallback = null;

/**
 * Inizializza il renderer
 */
export function initRenderer() {
    canvas = document.getElementById('slide-canvas');
    slideList = document.getElementById('slide-list');
    inpSlideBg = document.getElementById('slide-bg-color');

    // Imposta i riferimenti al canvas per i manager di interazione
    setDragCanvasRef(canvas);
    setResizeCanvasRef(canvas);

    // Imposta callback per aggiornamenti stato video
    setVideoStateChangedCallback((id, isPlaying) => {
        // Opzionale: posso aggiornare altre UI quando lo stato video cambia
    });

    // Aggiunge event listener per deselezionare
    canvas.addEventListener('mousedown', (e) => {
        if (e.target.id === 'slide-canvas') {
            state.selectedElementId = null;
            visualSelect(null);
            updatePropertiesPanel();
        }
    });
}

/**
 * Setta il callback da chiamare dopo ogni render
 */
export function setRenderCallback(callback) {
    onRenderCallback = callback;
}

/**
 * Funzione di rendering dell'interfaccia (senza renderApp per evitare circular dependency)
 */
export function renderInterface() {
    renderSlideList();
    renderCanvas();
    updatePropertiesPanel();
    renderTimeline();

    if (onRenderCallback) {
        onRenderCallback();
    }
}

/**
 * Renderizza la lista delle slide (thumbnail)
 */
export function renderSlideList() {
    const addBtn = slideList.querySelector('.add-slide-btn');
    slideList.innerHTML = '';

    state.slides.forEach((slide, index) => {
        const thumb = document.createElement('div');
        thumb.className = `slide-thumb ${index === state.currentSlideIndex ? 'active' : ''}`;
        thumb.style.background = slide.background;
        thumb.onclick = () => {
            state.currentSlideIndex = index;
            state.selectedElementId = null;
            renderInterface();
        };
        thumb.innerHTML = `<div class="slide-number">${index + 1}</div>`;
        slideList.appendChild(thumb);
    });

    slideList.appendChild(addBtn);
}

/**
 * Renderizza il canvas con gli elementi
 */
export function renderCanvas() {
    const slide = getCurrentSlide();
    canvas.innerHTML = '';
    canvas.style.backgroundColor = slide.background;
    inpSlideBg.value = slide.background;

    slide.elements.forEach(el => {
        const elDiv = document.createElement('div');
        elDiv.className = 'slide-element';

        if (state.selectedElementId === el.id) elDiv.classList.add('selected');
        if (el.type === 'video' && el.isPlaying) elDiv.classList.add('video-playing');

        elDiv.style.left = el.x + 'px';
        elDiv.style.top = el.y + 'px';

        if (el.type === 'text') {
            elDiv.style.width = 'auto';
            elDiv.style.height = 'auto';
        } else {
            elDiv.style.width = (el.width || 100) + 'px';
            elDiv.style.height = (el.height || 100) + 'px';
        }

        elDiv.id = el.id;

        // Render content based on type
        if (el.type === 'text') {
            const span = document.createElement('span');
            span.className = 'element-text';
            span.innerText = el.text;
            span.style.color = el.color;
            span.style.fontSize = el.fontSize + 'px';
            elDiv.appendChild(span);
        } else if (el.type === 'shape') {
            const shape = document.createElement('div');
            shape.className = 'element-shape';
            shape.style.backgroundColor = el.color;
            elDiv.appendChild(shape);
        } else if (el.type === 'image') {
            const img = document.createElement('img');
            img.src = el.src;
            img.className = 'element-img';
            img.draggable = false;
            applyCropStyles(img, el.crop);
            img.style.width = '100%';
            img.style.height = '100%';
            elDiv.appendChild(img);
        } else if (el.type === 'video') {
            const container = document.createElement('div');
            container.className = 'element-video-container';

            const vid = document.createElement('video');
            vid.src = el.src;
            vid.className = 'element-video';
            vid.loop = true;
            applyCropStyles(vid, el.crop);
            vid.style.width = '100%';
            vid.style.height = '100%';

            updateVideoState(vid, el, elDiv);

            const overlay = createVideoOverlay(el.isPlaying);
            setupVideoEventHandlers(elDiv, el.id);

            container.appendChild(vid);
            container.appendChild(overlay);
            elDiv.appendChild(container);
        }

        // Resize Handles (non per testo)
        if (el.type !== 'text') {
            ['nw', 'ne', 'sw', 'se'].forEach(dir => {
                const handle = document.createElement('div');
                handle.className = `resize-handle handle-${dir}`;
                handle.dataset.dir = dir;
                handle.dataset.id = el.id;
                elDiv.appendChild(handle);
            });
        }

        // Event listener per interazioni
        elDiv.onmousedown = (e) => {
            e.stopPropagation();

            if (e.target.classList.contains('resize-handle')) {
                startResize(e, el.id, e.target.dataset.dir);
                // Aggiorna il pannello proprietà quando si seleziona un elemento via resize handle
                updatePropertiesPanel();
                return;
            }

            // Check if video for smart click
            if (el.type === 'video') {
                handleVideoClickStart(e, el.id);
            }

            startDrag(e, el.id);
            // Aggiorna il pannello proprietà quando si seleziona un elemento
            updatePropertiesPanel();
        };

        canvas.appendChild(elDiv);
    });
}

/**
 * Aggiorna solo il colore di sfondo del canvas (ottimizzazione)
 */
export function updateCanvasBackground() {
    const slide = getCurrentSlide();
    canvas.style.backgroundColor = slide.background;
}

/**
 * Finalizza l'interazione drag/resize aggiornando lo stato
 */
export function finalizeInteraction() {
    const el = state.slides[state.currentSlideIndex].elements.find(e => e.id === state.selectedElementId);
    if (el) {
        const dom = document.getElementById(state.selectedElementId);
        if (dom) {
            el.x = parseInt(dom.style.left);
            el.y = parseInt(dom.style.top);
            el.width = parseInt(dom.style.width);
            el.height = parseInt(dom.style.height);
        }
    }
}
