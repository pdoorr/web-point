/**
 * Modalità Presentazione
 */

import { state, getCurrentSlide, resetState as resetPresentationTimers } from '../core/state.js';
import { applyCropStyles } from '../elements/base.js';

// Elementi DOM
let presentationOverlay = null;
let presentationSlideDiv = null;
let slideCounter = null;

/**
 * Inizializza il componente presentazione
 */
export function initPresentation() {
    presentationOverlay = document.getElementById('presentation-mode');
    presentationSlideDiv = document.getElementById('presentation-slide');
    slideCounter = document.getElementById('slide-counter');
}

/**
 * Avvia la modalità presentazione
 */
export function startPresentation() {
    state.isPresentationActive = true;
    presentationOverlay.style.display = 'flex';
    scalePresentation();
    window.addEventListener('resize', scalePresentation);
    document.addEventListener('keydown', handlePresentationKeys);
    renderPresentationSlide();
}

/**
 * Ferma la modalità presentazione
 */
export function stopPresentation() {
    state.isPresentationActive = false;
    presentationOverlay.style.display = 'none';
    window.removeEventListener('resize', scalePresentation);
    document.removeEventListener('keydown', handlePresentationKeys);

    // Clear animation timers
    if (state.presentationTimers) {
        state.presentationTimers.forEach(timer => clearTimeout(timer));
        state.presentationTimers = [];
    }
}

/**
 * Scala la presentazione per adattarla allo schermo
 */
function scalePresentation() {
    const scaleX = window.innerWidth / 960;
    const scaleY = window.innerHeight / 540;
    const scale = Math.min(scaleX, scaleY);
    presentationSlideDiv.style.transform = `scale(${scale})`;
}

/**
 * Renderizza la slide corrente nella modalità presentazione
 */
export function renderPresentationSlide() {
    const slide = getCurrentSlide();
    presentationSlideDiv.innerHTML = '';
    presentationSlideDiv.style.backgroundColor = slide.background;
    slideCounter.innerText = `${state.currentSlideIndex + 1} / ${state.slides.length}`;
    state.presentationStep = 0;

    // Clear any existing animation timers
    if (state.presentationTimers) {
        state.presentationTimers.forEach(timer => clearTimeout(timer));
    }
    state.presentationTimers = [];

    slide.elements.forEach((el, index) => {
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.left = el.x + 'px';
        container.style.top = el.y + 'px';
        container.style.width = (el.width || 'auto') + 'px';
        container.style.height = (el.height || 'auto') + 'px';

        if (el.type === 'text') {
            container.innerText = el.text;
            container.style.color = el.color;
            container.style.fontSize = el.fontSize + 'px';
            container.style.whiteSpace = 'pre-wrap';
        } else if (el.type === 'shape') {
            container.style.backgroundColor = el.color;
        } else if (el.type === 'image') {
            const img = document.createElement('img');
            img.src = el.src;
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            applyCropStyles(img, el.crop);
            container.appendChild(img);
        } else if (el.type === 'video') {
            const vid = document.createElement('video');
            vid.src = el.src;
            vid.style.width = '100%';
            vid.style.height = '100%';
            vid.style.objectFit = 'cover';
            applyCropStyles(vid, el.crop);
            if (el.autoplay) {
                vid.muted = true;
                vid.controls = false;
                vid.play().catch(e => console.log("Autoplay blocked", e));
            } else {
                vid.controls = true;
            }
            container.appendChild(vid);
        }

        if (el.animation && el.animation !== 'none') {
            container.style.opacity = '0';
            container.dataset.animType = el.animation;
            container.dataset.elementIndex = index;
            container.classList.add('anim-waiting');

            const delay = (el.animationDelay || 0) * 1000;
            const timer = setTimeout(() => {
                container.style.opacity = '';
                container.classList.add(`anim-${el.animation}`);
                container.classList.add('anim-active');
                container.classList.remove('anim-waiting');

                const vid = container.querySelector('video');
                if (vid) vid.play().catch(() => {});
            }, delay);
            state.presentationTimers.push(timer);
        } else {
            const vid = container.querySelector('video');
            if (vid && el.autoplay) {
                vid.play().catch(() => {});
            }
        }
        presentationSlideDiv.appendChild(container);
    });
}

/**
 * Passa al prossimo step (animazione o slide)
 */
export function nextSlideStep() {
    const slide = getCurrentSlide();
    const domElements = Array.from(presentationSlideDiv.children);

    let nextIdx = -1;
    for (let i = 0; i < slide.elements.length; i++) {
        const elData = slide.elements[i];
        if (elData.animation && elData.animation !== 'none') {
            const dom = domElements[i];
            if (dom && !dom.classList.contains('anim-active')) {
                nextIdx = i;
                break;
            }
        }
    }

    if (nextIdx !== -1) {
        const dom = domElements[nextIdx];
        dom.style.opacity = '';
        dom.classList.add(`anim-${dom.dataset.animType}`);
        dom.classList.add('anim-active');
        const vid = dom.querySelector('video');
        if (vid) vid.play().catch(() => {});
        state.presentationStep++;
    } else {
        if (state.currentSlideIndex < state.slides.length - 1) {
            state.currentSlideIndex++;
            renderPresentationSlide();
        }
    }
}

/**
 * Passa alla slide precedente
 */
export function prevSlide() {
    if (state.currentSlideIndex > 0) {
        state.currentSlideIndex--;
        renderPresentationSlide();
    }
}

/**
 * Gestisce i tasti durante la presentazione
 */
function handlePresentationKeys(e) {
    if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'Enter') nextSlideStep();
    else if (e.code === 'ArrowLeft') prevSlide();
    else if (e.code === 'Escape') stopPresentation();
}
