/**
 * Sistema notifiche Toast
 */

const toastEl = document.getElementById('toast');

/**
 * Mostra un messaggio toast
 * @param {string} msg - Messaggio da mostrare
 */
export function showToast(msg) {
    if (!toastEl) return;
    toastEl.innerText = msg;
    toastEl.classList.add('show');
    setTimeout(() => {
        toastEl.classList.remove('show');
    }, 3000);
}
