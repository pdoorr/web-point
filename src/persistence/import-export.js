/**
 * Import/Export progetti JSON
 */

import { state } from '../core/state.js';
import { showToast } from '../ui/toast.js';
import { convertSlidesFromBase64 } from '../utils/file-utils.js';

/**
 * Esporta il progetto come file JSON (con base64 per persistenza immagini)
 */
export async function exportProject() {
    const projectData = {
        slides: state.slides, // Già in blob URL, li lasciamo così per l'export
        currentSlideIndex: state.currentSlideIndex,
        version: 2,
        exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webpoint_project_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progetto esportato!');
}

/**
 * Importa un progetto da file JSON
 * @returns {Promise<boolean>} - true se importato con successo
 */
export function importProject() {
    return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) {
                resolve(false);
                return;
            }
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const projectData = JSON.parse(event.target.result);
                    if (projectData.slides && Array.isArray(projectData.slides)) {
                        // Converti da base64 (se presenti) a blob URL
                        const processedSlides = convertSlidesFromBase64(projectData.slides);

                        state.slides = processedSlides;
                        state.currentSlideIndex = projectData.currentSlideIndex || 0;
                        state.selectedElementId = null;
                        showToast('Progetto importato!');
                        resolve(true);
                    } else {
                        showToast('Formato file non valido');
                        resolve(false);
                    }
                } catch (err) {
                    showToast('Errore importazione file');
                    console.error(err);
                    resolve(false);
                }
            };
            reader.readAsText(file);
        };
        input.click();
    });
}
