/**
 * Helper per rendering elementi base (testo, forma, immagine)
 */

import { getCurrentSlide, videoClickState } from '../core/state.js';
import { cancelVideoClick } from './video.js';

/**
 * Applica le impostazioni crop a un elemento img o video
 * @param {HTMLElement} element - L'elemento DOM da stilizzare
 * @param {Object} crop - Oggetto crop {x, y, scale}
 */
export function applyCropStyles(element, crop) {
    const c = crop || { x: 50, y: 50, scale: 100 };
    element.style.objectFit = 'cover';
    element.style.objectPosition = `${c.x}% ${c.y}%`;
    const scaleValue = c.scale / 100;
    element.style.transform = `scale(${scaleValue})`;
    element.style.transformOrigin = 'center center';
}

/**
 * Crea l'overlay di play/pause per i video
 * @param {boolean} isPlaying - Stato del video
 * @returns {HTMLElement} - Div overlay
 */
export function createVideoOverlay(isPlaying) {
    const overlay = document.createElement('div');
    overlay.className = 'video-play-overlay';
    const iconClass = isPlaying ? 'fa-pause' : 'fa-play';
    overlay.innerHTML = `<i class="fa-solid ${iconClass} play-btn"></i>`;
    return overlay;
}

/**
 * Configura i gestori eventi per un elemento video nel DOM
 * @param {HTMLElement} elDiv - Container dell'elemento
 * @param {string} id - ID dell'elemento
 */
export function setupVideoEventHandlers(elDiv, id) {
    // Handle mouseleave to cancel pending click
    elDiv.addEventListener('mouseleave', () => {
        cancelVideoClick();
    });
}

/**
 * Aggiorna lo stato di riproduzione del video nel DOM
 * @param {HTMLVideoElement} vid - Elemento video
 * @param {Object} elData - Dati dell'elemento nello state
 * @param {HTMLElement} elDiv - Container DOM
 */
export function updateVideoState(vid, elData, elDiv) {
    if (elData.isPlaying) {
        vid.play().catch(() => {});
    } else {
        vid.pause();
    }

    vid.onpause = () => {
        elData.isPlaying = false;
        elDiv.classList.remove('video-playing');
        const overlay = elDiv.querySelector('.video-play-overlay');
        if (overlay) {
            overlay.innerHTML = `<i class="fa-solid fa-play play-btn"></i>`;
        }
    };

    vid.onplay = () => {
        elData.isPlaying = true;
        elDiv.classList.add('video-playing');
        const overlay = elDiv.querySelector('.video-play-overlay');
        if (overlay) {
            overlay.innerHTML = `<i class="fa-solid fa-pause play-btn"></i>`;
        }
    };
}
