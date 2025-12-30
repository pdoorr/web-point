/**
 * Gestione specializzata per elementi video
 */

import { state, getCurrentSlide, videoClickState } from '../core/state.js';
import { SHORT_CLICK_THRESHOLD, DRAG_THRESHOLD } from '../core/constants.js';

// Callback opzionale per aggiornare il rendering quando lo stato video cambia
let onVideoStateChanged = null;

/**
 * Imposta il callback chiamato quando lo stato del video cambia
 */
export function setVideoStateChangedCallback(callback) {
    onVideoStateChanged = callback;
}

/**
 * Toggle play/pause per un video
 * @param {string} id - ID dell'elemento video
 * @param {boolean|null} forceState - Stato forzato (true=play, false=pause, null=toggle)
 */
export function toggleVideoPlay(id, forceState = null) {
    const slide = getCurrentSlide();
    const el = slide.elements.find(e => e.id === id);
    if (!el) return;

    if (forceState !== null) {
        el.isPlaying = forceState;
    } else {
        el.isPlaying = !el.isPlaying;
    }

    // Aggiorna il DOM per riflettere il nuovo stato
    updateVideoDOM(id, el.isPlaying);

    // Notifica il cambiamento stato per aggiornare overlay
    if (onVideoStateChanged) {
        onVideoStateChanged(id, el.isPlaying);
    }
}

/**
 * Aggiorna il DOM del video quando lo stato di riproduzione cambia
 */
function updateVideoDOM(id, isPlaying) {
    const elDiv = document.getElementById(id);
    if (!elDiv) return;

    const vid = elDiv.querySelector('video');
    const overlay = elDiv.querySelector('.video-play-overlay');

    if (vid) {
        if (isPlaying) {
            vid.play().catch(() => {});
            elDiv.classList.add('video-playing');
        } else {
            vid.pause();
            elDiv.classList.remove('video-playing');
        }
    }

    if (overlay) {
        const iconClass = isPlaying ? 'fa-pause' : 'fa-play';
        overlay.innerHTML = `<i class="fa-solid ${iconClass} play-btn"></i>`;
    }
}

/**
 * Inizializza il tracking del click smart su video
 * @param {MouseEvent} e - Evento mousedown
 * @param {string} id - ID dell'elemento video
 * @returns {boolean} - true per允许 il drag di procedere
 */
export function handleVideoClickStart(e, id) {
    const now = Date.now();
    const slide = getCurrentSlide();
    const el = slide.elements.find(e => e.id === id);

    if (!el) return true;

    // Clear any existing timer
    if (videoClickState.timer) {
        clearTimeout(videoClickState.timer);
        videoClickState.timer = null;
    }

    // Initialize click state
    videoClickState.active = true;
    videoClickState.elementId = id;
    videoClickState.timestamp = now;
    videoClickState.hasMoved = false;
    videoClickState.longPressTriggered = false;
    videoClickState.startX = e.clientX;
    videoClickState.startY = e.clientY;

    // Start timer for long-press detection (play/pause)
    videoClickState.timer = setTimeout(() => {
        if (videoClickState.active && videoClickState.elementId === id && !videoClickState.hasMoved) {
            // Long press -> toggle play/pause
            videoClickState.longPressTriggered = true;
            toggleVideoPlay(id);
        }
    }, SHORT_CLICK_THRESHOLD);

    return true;
}

/**
 * Traccia il movimento del mouse durante il click per distinguere drag da click
 * @param {MouseEvent} e - Evento mousemove
 * @param {string} id - ID dell'elemento video
 */
export function handleVideoMouseMove(e, id) {
    if (!videoClickState.active || videoClickState.elementId !== id) return;

    const deltaX = Math.abs(e.clientX - videoClickState.startX);
    const deltaY = Math.abs(e.clientY - videoClickState.startY);

    if (deltaX > DRAG_THRESHOLD || deltaY > DRAG_THRESHOLD) {
        // Mouse moved significantly - this is a drag, not a click
        videoClickState.hasMoved = true;
        if (videoClickState.timer) {
            clearTimeout(videoClickState.timer);
            videoClickState.timer = null;
        }
    }
}

/**
 * Gestisce il rilascio del mouse su video
 * @param {MouseEvent} e - Evento mouseup
 * @param {string} id - ID dell'elemento video
 */
export function handleVideoMouseUp(e, id) {
    if (videoClickState.active && videoClickState.elementId === id) {
        const now = Date.now();
        const clickDuration = now - videoClickState.timestamp;

        // Cancel timer
        if (videoClickState.timer) {
            clearTimeout(videoClickState.timer);
            videoClickState.timer = null;
        }

        // If long press was already triggered, just cleanup
        if (videoClickState.longPressTriggered) {
            videoClickState.active = false;
            videoClickState.elementId = null;
            videoClickState.hasMoved = false;
            videoClickState.longPressTriggered = false;
            return;
        }

        // If was a short click without movement
        if (!videoClickState.hasMoved && clickDuration < SHORT_CLICK_THRESHOLD) {
            const slide = getCurrentSlide();
            const el = slide.elements.find(e => e.id === id);

            if (el) {
                if (el.isPlaying) {
                    // Video is playing -> pause on short click
                    toggleVideoPlay(id, false);
                } else {
                    // Video is paused -> select element (handled by caller)
                    // Just return true to indicate selection should happen
                }
            }
        }

        // Cleanup
        videoClickState.active = false;
        videoClickState.elementId = null;
        videoClickState.hasMoved = false;
        videoClickState.longPressTriggered = false;
    }
}

/**
 * Cancella il tracking del click in corso
 */
export function cancelVideoClick() {
    if (videoClickState.timer) {
        clearTimeout(videoClickState.timer);
        videoClickState.timer = null;
    }
    videoClickState.active = false;
    videoClickState.elementId = null;
    videoClickState.hasMoved = false;
    videoClickState.longPressTriggered = false;
}
