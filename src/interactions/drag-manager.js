/**
 * Drag & Drop Manager per elementi
 */

import { state, interaction, getCurrentElement, videoClickState } from '../core/state.js';
import { visualSelect } from './selection.js';
import { handleVideoMouseMove } from '../elements/video.js';

// Riferimento al canvas (settato dal modulo renderer)
let canvasRef = null;

/**
 * Imposta il riferimento al canvas
 */
export function setCanvasRef(canvas) {
    canvasRef = canvas;
}

/**
 * Avvia il drag di un elemento
 * @param {MouseEvent} e - Evento mousedown
 * @param {string} id - ID dell'elemento
 */
export function startDrag(e, id) {
    const dom = document.getElementById(id);
    if (!dom) return;

    state.selectedElementId = id;
    visualSelect(id);

    interaction.active = true;
    interaction.type = 'drag';
    interaction.id = id;

    // Calcolo Offset sull'elemento ESISTENTE (non distrutto)
    interaction.offsetX = e.clientX - dom.getBoundingClientRect().left;
    interaction.offsetY = e.clientY - dom.getBoundingClientRect().top;

    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', stopDrag);
}

/**
 * Gestisce il movimento durante il drag
 */
function onDragMove(e) {
    if (!interaction.active || interaction.type !== 'drag') return;
    const dom = document.getElementById(interaction.id);
    if (!dom || !canvasRef) return;

    // Track mouse movement for video click detection
    const el = getCurrentElement();
    if (el && el.type === 'video') {
        handleVideoMouseMove(e, interaction.id);
    }

    const canvasRect = canvasRef.getBoundingClientRect();
    const newX = (e.clientX - canvasRect.left) - interaction.offsetX;
    const newY = (e.clientY - canvasRect.top) - interaction.offsetY;
    dom.style.left = newX + 'px';
    dom.style.top = newY + 'px';
}

/**
 * Ferma il drag e aggiorna lo stato
 */
function stopDrag(e) {
    if (!interaction.active || interaction.type !== 'drag') return;
    const el = getCurrentElement();
    if (el) {
        const dom = document.getElementById(interaction.id);
        if (dom) {
            el.x = parseInt(dom.style.left);
            el.y = parseInt(dom.style.top);
        }
    }
    interaction.active = false;
    interaction.type = null;
    interaction.id = null;
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', stopDrag);
}
