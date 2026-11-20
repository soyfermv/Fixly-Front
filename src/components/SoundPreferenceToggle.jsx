import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { areSoundsEnabled, setSoundsEnabled, SOUND_PREFERENCE_EVENT } from '../Utils/soundPreference';

export default function SoundPreferenceToggle({ compact = false }) {
  const [enabled, setEnabled] = useState(areSoundsEnabled);

  useEffect(() => {
    const syncPreference = () => setEnabled(areSoundsEnabled());
    window.addEventListener(SOUND_PREFERENCE_EVENT, syncPreference);
    return () => window.removeEventListener(SOUND_PREFERENCE_EVENT, syncPreference);
  }, []);

  const toggle = () => setEnabled(setSoundsEnabled(!enabled));
  const SoundIcon = enabled ? Volume2 : VolumeX;

  return (
    <div className={`flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex min-w-0 items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${enabled ? 'bg-blue-50 text-[#1632A6]' : 'bg-gray-100 text-gray-500'}`}>
          <SoundIcon size={18} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-gray-800">Sonidos del sistema</span>
          <span className="block text-xs text-gray-500">{enabled ? 'Activados' : 'Desactivados'}</span>
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={`Sonidos del sistema ${enabled ? 'activados' : 'desactivados'}`}
        onClick={toggle}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1632A6] focus-visible:ring-offset-2 ${enabled ? 'bg-[#1632A6]' : 'bg-gray-300'}`}
      >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}
