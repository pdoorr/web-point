/**
 * WebPoint - Entry Point
 * Modulo principale che inizializza l'applicazione e gestisce gli eventi globali
 */

// Import core modules
import { state, getCurrentSlide } from './core/state.js';
import { updateSlideBackground } from './core/state.js';
import { SHORT_CLICK_THRESHOLD, DRAG_THRESHOLD } from './core/constants.js';

// Import element modules
import { createText, createShape, createImage, createVideo, deleteSelected } from './elements/factory.js';
import { handleVideoMouseUp } from './elements/video.js';

// Import interaction modules
import { interaction } from './core/state.js';
import { handleVideoMouseMove } from './elements/video.js';

// Import UI modules
import { initRenderer, renderInterface, renderCanvas, updateCanvasBackground } from './ui/renderer.js';
import { initPropertiesPanel, updatePropertiesPanel } from './ui/properties-panel.js';
import { showToast } from './ui/toast.js';

// Import feature modules
import { initTimeline, updateElementAnimation, updateElementAnimationDelay } from './components/timeline.js';
import { initPresentation, startPresentation, stopPresentation, nextSlideStep, prevSlide } from './components/presentation.js';

// Import persistence modules
import { saveProject, loadProject, clearProject } from './persistence/storage.js';
import { exportProject, importProject } from './persistence/import-export.js';

// Import selection
import { visualSelect } from './interactions/selection.js';

/**
 * Inizializza l'applicazione (async per caricamento progetto)
 */
async function init() {
    // Inizializza i moduli UI
    initRenderer();
    initPropertiesPanel();
    initTimeline();
    initPresentation();

    // Setup event listeners PRIMA di caricare il progetto
    setupToolbarListeners();
    setupPropertiesListeners();
    setupPresentationListeners();
    setupSlideListeners();
    setupGlobalMouseListeners();

    // Carica il progetto salvato o crea uno di default
    const loaded = await loadProject();
    if (!loaded) {
        // Se non c'è un progetto salvato, crea un testo di default
        createText();
    }

    // Render iniziale
    renderInterface();
}

/**
 * Wrapper per render con auto-save
 */
async function renderAndSave() {
    renderInterface();
    await saveProject();
}

/**
 * Setup event listener per i pulsanti della toolbar
 */
function setupToolbarListeners() {
    document.getElementById('btn-add-text').addEventListener('click', () => {
        createText();
        renderAndSave();
    });

    document.getElementById('btn-add-shape').addEventListener('click', () => {
        createShape();
        renderAndSave();
    });

    document.getElementById('btn-upload-image').addEventListener('click', () => {
        document.getElementById('img-upload').click();
    });

    document.getElementById('btn-upload-video').addEventListener('click', () => {
        document.getElementById('video-upload').click();
    });

    document.getElementById('btn-delete').addEventListener('click', () => {
        deleteSelected();
        renderAndSave();
    });

    document.getElementById('btn-export').addEventListener('click', exportProject);
    document.getElementById('btn-import').addEventListener('click', () => {
        importProject().then(loaded => {
            if (loaded) renderInterface();
        });
    });
    document.getElementById('btn-clear').addEventListener('click', async () => {
        const cleared = clearProject();
        if (cleared) renderInterface();
    });

    document.getElementById('btn-present').addEventListener('click', startPresentation);
}

/**
 * Setup event listener per il pannello proprietà
 */
function setupPropertiesListeners() {
    // Animazione select
    document.getElementById('prop-anim').addEventListener('change', (e) => {
        updateElementAnimation(e.target.value);
    });

    // Ritardo animazione input
    document.getElementById('prop-anim-delay').addEventListener('change', (e) => {
        updateElementAnimationDelay(e.target.value);
    });

    // Colore sfondo slide
    document.getElementById('slide-bg-color').addEventListener('input', (e) => {
        updateSlideBackground(e.target.value);
        updateCanvasBackground();
    });

    // Upload immagine
    document.getElementById('img-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        createImage(url);
        renderAndSave();
        e.target.value = '';
    });

    // Upload video
    document.getElementById('video-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        createVideo(url);
        renderAndSave();
        e.target.value = '';
    });
}

/**
 * Setup event listener per i controlli presentazione
 */
function setupPresentationListeners() {
    document.getElementById('btn-prev-slide').addEventListener('click', prevSlide);
    document.getElementById('btn-next-step').addEventListener('click', nextSlideStep);
    document.getElementById('btn-stop-present').addEventListener('click', stopPresentation);
}

/**
 * Setup event listener per le azioni slide
 */
function setupSlideListeners() {
    document.getElementById('btn-add-slide').addEventListener('click', () => {
        state.slides.push({ id: Date.now(), background: '#ffffff', elements: [] });
        state.currentSlideIndex = state.slides.length - 1;
        state.selectedElementId = null;
        renderAndSave();
    });

    document.getElementById('btn-delete-slide').addEventListener('click', () => {
        if (state.slides.length <= 1) {
            showToast("Impossibile eliminare l'unica slide");
            return;
        }
        if (confirm("Eliminare slide?")) {
            state.slides.splice(state.currentSlideIndex, 1);
            if (state.currentSlideIndex >= state.slides.length) {
                state.currentSlideIndex--;
            }
            state.selectedElementId = null;
            renderAndSave();
        }
    });
}

/**
 * Setup event listener per il movimento globale del mouse
 * Necessario per gestire il drag/resize correttamente
 */
function setupGlobalMouseListeners() {
    document.addEventListener('mousemove', (e) => {
        if (!interaction.active) return;

        // Track mouse movement for video click detection
        if (interaction.id) {
            const slide = getCurrentSlide();
            const el = slide.elements.find(element => element.id === interaction.id);
            if (el && el.type === 'video') {
                handleVideoMouseMove(e, interaction.id);
            }
        }

        // Gestione drag
        if (interaction.type === 'drag') {
            const dom = document.getElementById(interaction.id);
            if (!dom) return;
            const canvas = document.getElementById('slide-canvas');
            const canvasRect = canvas.getBoundingClientRect();
            const newX = (e.clientX - canvasRect.left) - interaction.offsetX;
            const newY = (e.clientY - canvasRect.top) - interaction.offsetY;
            dom.style.left = newX + 'px';
            dom.style.top = newY + 'px';
        }

        // Gestione resize
        if (interaction.type === 'resize') {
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
    });

    document.addEventListener('mouseup', async (e) => {
        if (!interaction.active) return;

        // Aggiorna lo stato con le nuove posizioni/dimensioni
        const slide = getCurrentSlide();
        const el = slide.elements.find(element => element.id === interaction.id);
        if (el) {
            const dom = document.getElementById(interaction.id);
            if (dom) {
                el.x = parseInt(dom.style.left);
                el.y = parseInt(dom.style.top);
                if (interaction.type === 'resize') {
                    el.width = parseInt(dom.style.width);
                    el.height = parseInt(dom.style.height);
                }
            }
        }

        // Handle video click completion
        if (interaction.id) {
            const videoEl = slide.elements.find(element => element.id === interaction.id);
            if (videoEl && videoEl.type === 'video') {
                handleVideoMouseUp(e, interaction.id);
                // Se il click breve non ha selezionato, seleziona ora
                if (state.selectedElementId !== interaction.id) {
                    state.selectedElementId = interaction.id;
                    visualSelect(interaction.id);
                    updatePropertiesPanel();
                }
            }
        }

        interaction.active = false;
        interaction.type = null;
        interaction.id = null;
        interaction.dir = null;

        // Auto-save dopo le interazioni
        await saveProject();
    });
}

// Avvio quando il DOM è pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Esporta funzioni per debugging (opzionale)
window.webpointDebug = {
    state,
    renderInterface,
    saveProject,
    loadProject
};
