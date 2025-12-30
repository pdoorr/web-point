/**
 * Pannello proprietà elementi
 */

import { getCurrentElement } from '../core/state.js';
import { showToast } from './toast.js';

// Elementi DOM (settati durante l'inizializzazione)
let noSelectionMsg = null;
let propsDiv = null;
let dynamicPropsDiv = null;
let animSection = null;

/**
 * Inizializza i riferimenti DOM del pannello proprietà
 */
export function initPropertiesPanel() {
    noSelectionMsg = document.getElementById('no-selection-msg');
    propsDiv = document.getElementById('element-props');
    dynamicPropsDiv = document.getElementById('dynamic-props');
    animSection = document.getElementById('anim-section');
}

/**
 * Aggiorna il pannello proprietà in base all'elemento selezionato
 */
export function updatePropertiesPanel() {
    const el = getCurrentElement();
    if (!el) {
        noSelectionMsg.style.display = 'block';
        propsDiv.style.display = 'none';
        animSection.style.display = 'none';
        return;
    }

    noSelectionMsg.style.display = 'none';
    propsDiv.style.display = 'block';
    animSection.style.display = 'block';
    dynamicPropsDiv.innerHTML = '';

    document.getElementById('prop-anim').value = el.animation || 'none';
    document.getElementById('prop-anim-delay').value = el.animationDelay || 0;

    if (el.type === 'text') {
        createInput('textarea', 'Testo', el.text, (v) => { el.text = v; });
        createInput('color', 'Colore', el.color, (v) => { el.color = v; });
        createInput('number', 'Font Size', el.fontSize, (v) => { el.fontSize = parseInt(v); }, { min: 8 });
    } else if (el.type === 'shape') {
        createInput('color', 'Colore', el.color, (v) => { el.color = v; });
    } else if (el.type === 'image') {
        createInput('text', 'URL Immagine', el.src, (v) => { el.src = v; });
        createInput('number', 'Larghezza', el.width, (v) => { el.width = parseInt(v); });
        createInput('number', 'Altezza', el.height, (v) => { el.height = parseInt(v); });
        addCropControls(el);
    } else if (el.type === 'video') {
        createInput('text', 'URL Video', el.src, (v) => { el.src = v; });
        createInput('number', 'Larghezza', el.width, (v) => { el.width = parseInt(v); });
        createInput('number', 'Altezza', el.height, (v) => { el.height = parseInt(v); });
        createInput('checkbox', 'Autoplay (Presentazione)', el.autoplay, (v) => { el.autoplay = v; });
        addCropControls(el);
    }
}

/**
 * Crea un input nel pannello proprietà
 */
function createInput(type, labelText, value, onChange, attrs = {}) {
    const group = document.createElement('div');
    group.className = 'form-group';
    const label = document.createElement('label');
    label.innerText = labelText;

    let input;
    if (type === 'textarea') {
        input = document.createElement('textarea');
        input.rows = 4;
    } else if (type === 'checkbox') {
        input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = value;
        input.onchange = (e) => onChange(e.target.checked);
        group.appendChild(label);
        label.appendChild(input);
        dynamicPropsDiv.appendChild(group);
        return;
    } else {
        input = document.createElement('input');
        input.type = type;
    }

    input.className = 'form-control';
    input.value = value;
    Object.keys(attrs).forEach(k => input.setAttribute(k, attrs[k]));
    input.oninput = (e) => onChange(e.target.value);

    group.appendChild(label);
    group.appendChild(input);
    dynamicPropsDiv.appendChild(group);
}

/**
 * Aggiunge i controlli per il crop
 */
function addCropControls(el) {
    if (!el.crop) {
        el.crop = { x: 50, y: 50, scale: 100 };
    }

    const sectionDiv = document.createElement('div');
    sectionDiv.style.marginTop = '10px';
    sectionDiv.style.paddingTop = '10px';
    sectionDiv.style.borderTop = '1px solid #ccc';

    const sectionTitle = document.createElement('h4');
    sectionTitle.innerText = 'Ritaglio (Crop)';
    sectionTitle.style.margin = '0 0 10px 0';
    sectionTitle.style.fontSize = '12px';
    sectionTitle.style.color = '#666';
    sectionDiv.appendChild(sectionTitle);

    // Position X slider
    sectionDiv.appendChild(createCropSlider('Posizione X', 0, 100, el.crop.x, (v) => {
        el.crop.x = parseInt(v);
    }));

    // Position Y slider
    sectionDiv.appendChild(createCropSlider('Posizione Y', 0, 100, el.crop.y, (v) => {
        el.crop.y = parseInt(v);
    }));

    // Scale slider
    sectionDiv.appendChild(createCropSlider('Zoom', 100, 300, el.crop.scale, (v) => {
        el.crop.scale = parseInt(v);
    }));

    dynamicPropsDiv.appendChild(sectionDiv);
}

/**
 * Crea uno slider per il crop
 */
function createCropSlider(labelText, min, max, value, onChange) {
    const group = document.createElement('div');
    group.className = 'form-group';

    const label = document.createElement('label');
    label.innerText = labelText;

    const input = document.createElement('input');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.value = value;
    input.style.width = '100%';
    input.oninput = (e) => onChange(e.target.value);

    group.appendChild(label);
    group.appendChild(input);
    return group;
}
