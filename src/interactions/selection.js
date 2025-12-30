/**
 * Gestione selezione visiva degli elementi
 */

import { state, getCurrentSlide } from '../core/state.js';

/**
 * Selezione visiva senza re-render completo
 * Aggiunge la classe 'selected' e gli handles all'elemento DOM
 * @param {string|null} id - ID dell'elemento da selezionare, o null per deselezionare tutti
 */
export function visualSelect(id) {
    // Deselect previous
    document.querySelectorAll('.slide-element').forEach(el => {
        el.classList.remove('selected');
        el.querySelectorAll('.resize-handle').forEach(h => h.remove());
    });

    if (!id) return;

    const el = document.getElementById(id);
    if (!el) return;

    el.classList.add('selected');

    // Only add handles if not text
    const slide = getCurrentSlide();
    const elData = slide.elements.find(e => e.id === id);
    if (elData && elData.type !== 'text') {
        ['nw', 'ne', 'sw', 'se'].forEach(dir => {
            const handle = document.createElement('div');
            handle.className = `resize-handle handle-${dir}`;
            handle.dataset.dir = dir;
            handle.dataset.id = id;
            el.appendChild(handle);
        });
    }
}

/**
 * Deseleziona tutti gli elementi
 */
export function deselectAll() {
    state.selectedElementId = null;
    visualSelect(null);
}
