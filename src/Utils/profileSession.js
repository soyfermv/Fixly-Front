export function syncOwnProfile(updated) {
  try {
    const current = JSON.parse(localStorage.getItem('usuario') || 'null');
    if (!current || Number(current.id) !== Number(updated.id)) return;
    const merged = { ...current, ...updated };
    localStorage.setItem('usuario', JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent('profile-updated', { detail: merged }));
  } catch { /* La imagen se recuperará desde el servidor al abrir el perfil. */ }
}
