/**
 * Utilità per gestione file - conversione Blob URL to Base64 e viceversa
 */

/**
 * Converte un Blob URL in Base64
 * @param {string} blobUrl - URL del blob (blob:http://...)
 * @returns {Promise<string>} - Data URL (data:image/...;base64,...)
 */
export async function blobUrlToBase64(blobUrl) {
    if (!blobUrl || !blobUrl.startsWith('blob:')) {
        return blobUrl; // Non è un blob URL, restituisci com'è
    }

    try {
        const response = await fetch(blobUrl);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (e) {
        console.warn('Impossibile convertire blob URL a base64:', e);
        return blobUrl;
    }
}

/**
 * Converte una Data URL Base64 in Blob URL
 * @param {string} dataUrl - Data URL (data:image/...;base64,...)
 * @returns {string} - Blob URL
 */
export function base64ToBlobUrl(dataUrl) {
    if (!dataUrl || !dataUrl.startsWith('data:')) {
        return dataUrl; // Non è una data URL, restituisci com'è
    }

    try {
        // Estrai il tipo e i dati base64
        const parts = dataUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)[1];
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);

        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }

        const blob = new Blob([u8arr], { type: mime });
        return URL.createObjectURL(blob);
    } catch (e) {
        console.warn('Impossibile convertire base64 a blob URL:', e);
        return dataUrl;
    }
}

/**
 * Processa tutti gli elementi di una slide per convertire Blob URL in Base64
 * @param {Array} slides - Array delle slide
 * @returns {Promise<Array>} - Slide con URL convertiti in base64
 */
export async function convertSlidesToBase64(slides) {
    const processedSlides = [];

    for (const slide of slides) {
        const processedSlide = { ...slide, elements: [] };

        for (const el of slide.elements) {
            const processedEl = { ...el };

            // Converti image src
            if (el.type === 'image' && el.src) {
                processedEl.src = await blobUrlToBase64(el.src);
            }

            // Converti video src
            if (el.type === 'video' && el.src) {
                processedEl.src = await blobUrlToBase64(el.src);
            }

            processedSlide.elements.push(processedEl);
        }

        processedSlides.push(processedSlide);
    }

    return processedSlides;
}

/**
 * Processa tutti gli elementi di una slide per convertire Base64 in Blob URL
 * @param {Array} slides - Array delle slide
 * @returns {Array} - Slide con URL convertiti in blob URL
 */
export function convertSlidesFromBase64(slides) {
    return slides.map(slide => ({
        ...slide,
        elements: slide.elements.map(el => {
            const processedEl = { ...el };

            if (el.type === 'image' && el.src) {
                processedEl.src = base64ToBlobUrl(el.src);
            }

            if (el.type === 'video' && el.src) {
                processedEl.src = base64ToBlobUrl(el.src);
            }

            return processedEl;
        })
    }));
}
