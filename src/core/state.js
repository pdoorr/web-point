/**
 * State Management centrale per WebPoint
 */

// Stato principale dell'applicazione
export const state = {
    slides: [{ id: 1, background: '#ffffff', elements: [] }],
    currentSlideIndex: 0,
    selectedElementId: null,
    isPresentationActive: false,
    presentationStep: 0,
    presentationTimers: []
};

// Stato interazione
export const interaction = {
    active: false,
    type: null, // 'drag' or 'resize'
    id: null,
    dir: null, // resize direction
    startX: 0, startY: 0,
    startLeft: 0, startTop: 0,
    startWidth: 0, startHeight: 0,
    offsetX: 0, offsetY: 0
};

// Stato click detection per video
export const videoClickState = {
    active: false,
    elementId: null,
    timestamp: 0,
    timer: null,
    hasMoved: false,
    longPressTriggered: false,
    startX: 0,
    startY: 0
};

// Stato timeline
export const timelineState = {
    duration: 10,
    pixelsPerSecond: 20,
    isDragging: false,
    draggedElementId: null,
    dragStartX: 0,
    dragStartDelay: 0
};

/**
 * Getter per la slide corrente
 */
export function getCurrentSlide() {
    return state.slides[state.currentSlideIndex];
}

/**
 * Getter per l'elemento selezionato
 */
export function getCurrentElement() {
    const slide = getCurrentSlide();
    if (!slide) return null;
    return slide.elements.find(e => e.id === state.selectedElementId);
}

/**
 * Setter per selezionare un elemento
 */
export function setSelectedElement(id) {
    state.selectedElementId = id;
}

/**
 * Aggiunge una nuova slide
 */
export function addSlide() {
    state.slides.push({
        id: Date.now(),
        background: '#ffffff',
        elements: []
    });
}

/**
 * Cambia la slide corrente
 */
export function switchSlide(index) {
    if (index >= 0 && index < state.slides.length) {
        state.currentSlideIndex = index;
        state.selectedElementId = null;
    }
}

/**
 * Elimina la slide corrente
 */
export function deleteCurrentSlide() {
    if (state.slides.length <= 1) return false;
    state.slides.splice(state.currentSlideIndex, 1);
    if (state.currentSlideIndex >= state.slides.length) {
        state.currentSlideIndex--;
    }
    state.selectedElementId = null;
    return true;
}

/**
 * Aggiorna lo sfondo della slide corrente
 */
export function updateSlideBackground(color) {
    state.slides[state.currentSlideIndex].background = color;
}

/**
 * Reset dello stato al default
 */
export function resetState() {
    state.slides = [{ id: 1, background: '#ffffff', elements: [] }];
    state.currentSlideIndex = 0;
    state.selectedElementId = null;
    state.isPresentationActive = false;
    state.presentationStep = 0;
    state.presentationTimers = [];
}
