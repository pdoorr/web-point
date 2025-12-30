/**
 * Resize Manager per elementi
 */

import { state, interaction, getCurrentElement } from '../core/state.js';
import { visualSelect } from './selection.js';

// Riferimento al canvas (settato dal modulo renderer)
let canvasRef = null;

/**
 * Imposta il riferimento al canvas
 */
export function setCanvasRef(canvas) {
    canvasRef = canvas;
}

/**
 * Avvia il resize di un elemento
 * @param {MouseEvent} e - Evento mousedown
 * @param {string} id - ID dell'elemento
 * @param {string} dir - Direzione del resize (nw, ne, sw, se)
 */
export function startResize(e, id, dir) {
    const dom = document.getElementById(id);
    if (!dom) return;

    state.selectedElementId = id;
    visualSelect(id);

    interaction.active = true;
    interaction.type = 'resize';
    interaction.id = id;
    interaction.dir = dir;

    interaction.startX = e.clientX;
    interaction.startY = e.clientY;
    interaction.startWidth = dom.offsetWidth;
    interaction.startHeight = dom.offsetHeight;
    interaction.startLeft = dom.offsetLeft;
    interaction.startTop = dom.offsetTop;

    document.addEventListener('mousemove', onResizeMove);
    document.addEventListener('mouseup', stopResize);
}

/**
 * Gestisce il movimento durante il resize
 */
function onResizeMove(e) {
    if (!interaction.active || interaction.type !== 'resize') return;
    const dom = document.getElementById(interaction.id);
    if (!dom) return;

    const deltaX = e.clientX - interaction.startX;
    const deltaY = e.clientY - interaction.startY;
    const dir = interaction.dir;

    let newW = interaction.startWidth;
    let newH = interaction.startHeight;
    let newL = interaction.startLeft;
    let newT = interaction.startTop;

    if (dir.includes('e')) newW = interaction.startWidth + deltaX;
    if (dir.includes('s')) newH = interaction.startHeight + deltaY;
    if (dir.includes('w')) { newW = interaction.startWidth - deltaX; newL = interaction.startLeft + deltaX; }
    if (dir.includes('n')) { newH = interaction.startHeight - deltaY; newT = interaction.startTop + deltaY; }

    if (newW > 20) {
        dom.style.width = newW + 'px';
        if (dir.includes('w')) dom.style.left = newL + 'px';
    }
    if (newH > 20) {
        dom.style.height = newH + 'px';
        if (dir.includes('n')) dom.style.top = newT + 'px';
    }
}

/**
 * Ferma il resize e aggiorna lo stato
 */
function stopResize(e) {
    if (!interaction.active || interaction.type !== 'resize') return;
    const el = getCurrentElement();
    if (el) {
        const dom = document.getElementById(interaction.id);
        if (dom) {
            el.width = parseInt(dom.style.width);
            el.height = parseInt(dom.style.height);
        }
    }
    interaction.active = false;
    interaction.type = null;
    interaction.id = null;
    interaction.dir = null;
    document.removeEventListener('mousemove', onResizeMove);
    document.removeEventListener('mouseup', stopResize);
}
