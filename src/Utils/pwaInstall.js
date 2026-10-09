let installPrompt = null;
export const pendingInstallPrompt = () => installPrompt;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  window.dispatchEvent(new Event('fixly-install-ready'));
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  window.dispatchEvent(new Event('fixly-install-ready'));
});
export const clearInstallPrompt = () => { installPrompt = null; };
