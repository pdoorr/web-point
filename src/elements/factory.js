/**
 * Factory per la creazione di elementi
 */

import { state, getCurrentSlide, setSelectedElement } from '../core/state.js';
import { DEFAULT_ELEMENT, DEFAULT_TEXT, DEFAULT_SHAPE, DEFAULT_IMAGE, DEFAULT_VIDEO } from '../core/constants.js';

/**
 * Genera un ID univoco per un elemento
 */
function generateElementId() {
    return 'el_' + Date.now();
}

/**
 * Crea un elemento di tipo testo
 */
export function createText() {
    const slide = getCurrentSlide();
    const element = {
        id: generateElementId(),
        type: 'text',
        ...DEFAULT_TEXT,
        animation: 'none',
        animationDelay: 0
    };
    slide.elements.push(element);
    setSelectedElement(element.id);
    return element;
}

/**
 * Crea un elemento di tipo forma
 */
export function createShape() {
    const slide = getCurrentSlide();
    const element = {
        id: generateElementId(),
        type: 'shape',
        ...DEFAULT_SHAPE,
        animation: 'none',
        animationDelay: 0
    };
    slide.elements.push(element);
    setSelectedElement(element.id);
    return element;
}

/**
 * Crea un elemento di tipo immagine
 * @param {string} src - URL o Blob URL dell'immagine
 */
export function createImage(src) {
    const slide = getCurrentSlide();
    const element = {
        id: generateElementId(),
        type: 'image',
        x: 50,
        y: 50,
        src,
        ...DEFAULT_IMAGE,
        animation: 'none',
        animationDelay: 0,
        crop: { x: 50, y: 50, scale: 100 }
    };
    slide.elements.push(element);
    setSelectedElement(element.id);
    return element;
}

/**
 * Crea un elemento di tipo video
 * @param {string} src - URL o Blob URL del video
 */
export function createVideo(src) {
    const slide = getCurrentSlide();
    const element = {
        id: generateElementId(),
        type: 'video',
        x: 100,
        y: 100,
        src,
        ...DEFAULT_VIDEO,
        animation: 'none',
        animationDelay: 0,
        crop: { x: 50, y: 50, scale: 100 }
    };
    slide.elements.push(element);
    setSelectedElement(element.id);
    return element;
}

/**
 * Elimina l'elemento selezionato
 */
export function deleteSelected() {
    if (!state.selectedElementId) return false;
    const slide = getCurrentSlide();
    slide.elements = slide.elements.filter(e => e.id !== state.selectedElementId);
    state.selectedElementId = null;
    return true;
}
