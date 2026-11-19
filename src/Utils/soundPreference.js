const STORAGE_PREFIX = 'fixly:sounds-enabled:';
const CHANGE_EVENT = 'fixly:sound-preference-changed';

const getUserKey = () => {
  try {
    const user = JSON.parse(window.localStorage.getItem('usuario') || '{}');
    return user.id ?? user.id_usuario ?? user.usuario_id ?? user.email ?? 'default';
  } catch {
    return 'default';
  }
};

const getStorageKey = () => `${STORAGE_PREFIX}${getUserKey()}`;

export const areSoundsEnabled = () => {
  try {
    const value = window.localStorage.getItem(getStorageKey());
    return value === null ? true : value === 'true';
  } catch {
    return true;
  }
};

export const setSoundsEnabled = (enabled) => {
  try {
    window.localStorage.setItem(getStorageKey(), String(Boolean(enabled)));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Keep the interface usable even when browser storage is unavailable.
  }
  return Boolean(enabled);
};

export const SOUND_PREFERENCE_EVENT = CHANGE_EVENT;
