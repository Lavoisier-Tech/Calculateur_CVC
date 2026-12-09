// Raccourci vers l'extension Chrome.
// Une fois l'extension publiée, collez ici l'adresse de sa fiche sur le Chrome Web Store.
const CHROME_STORE_URL = '';

document.querySelectorAll('.js-ext').forEach(a => {
    if (CHROME_STORE_URL) {
        a.href = CHROME_STORE_URL;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.removeAttribute('aria-disabled');
        a.textContent = 'Installer l’extension Chrome';
    } else {
        a.textContent = 'Extension Chrome · bientôt';
        a.addEventListener('click', e => e.preventDefault());
    }
});
