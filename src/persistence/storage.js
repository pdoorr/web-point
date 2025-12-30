/**
 * LocalStorage - Auto-save e caricamento progetto
 * Converte immagini/video in Base64 per persistenza
 */

import { state, resetState } from '../core/state.js';
import { STORAGE_KEY } from '../core/constants.js';
import { showToast } from '../ui/toast.js';
import { convertSlidesToBase64, convertSlidesFromBase64 } from '../utils/file-utils.js';

/**
 * Salva il progetto su localStorage (con conversione async)
 */
export async function saveProject() {
    try {
        // Converti Blob URL in Base64 per persistenza
        const processedSlides = await convertSlidesToBase64(state.slides);

        const projectData = {
            slides: processedSlides,
            currentSlideIndex: state.currentSlideIndex,
            version: 2 // Versione con supporto base64
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(projectData));
    } catch (e) {
        console.warn('Impossibile salvare il progetto:', e);
        if (e.name === 'QuotaExceededError') {
            showToast('Spazio insufficiente - le immagini sono troppo grandi');
        }
    }
}

/**
 * Carica il progetto da localStorage
 * @returns {Promise<boolean>} - true se caricato con successo
 */
export async function loadProject() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const projectData = JSON.parse(saved);
            if (projectData.slides && projectData.slides.length > 0) {
                // Converti Base64 in Blob URL per uso nel browser
                const processedSlides = convertSlidesFromBase64(projectData.slides);

                state.slides = processedSlides;
                state.currentSlideIndex = projectData.currentSlideIndex || 0;
                state.selectedElementId = null;
                return true;
            }
        }
    } catch (e) {
        console.warn('Impossibile caricare il progetto:', e);
    }
    return false;
}

/**
 * Cancella il progetto corrente
 */
export function clearProject() {
    if (confirm('Sei sicuro di voler cancellare tutto? Questa azione non può essere annullata.')) {
        localStorage.removeItem(STORAGE_KEY);
        resetState();
        showToast('Progetto cancellato');
        return true;
    }
    return false;
}
