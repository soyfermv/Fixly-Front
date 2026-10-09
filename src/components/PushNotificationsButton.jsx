import { useEffect, useState } from 'react';
import { pushSupported, subscribeToPushNotifications } from '../Utils/pushNotification';
export default function PushNotificationsButton() {
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    if (pushSupported() && Notification.permission === 'granted') {
      subscribeToPushNotifications().then(() => { if (active) setState('enabled'); }).catch(() => {});
    }
    return () => { active = false; };
  }, []);
  const enable = async () => {
    setState('busy'); setError('');
    try { await subscribeToPushNotifications({ requestPermission: true }); setState('enabled'); }
    catch (err) { setState('idle'); setError(err.message); }
  };
  return <div className="max-w-xs">
    <button type="button" onClick={enable} disabled={state !== 'idle'} className="text-xs rounded-lg border px-3 py-2 disabled:opacity-60">
      {state === 'enabled' ? 'Notificaciones activadas' : state === 'busy' ? 'Activando...' : 'Activar notificaciones'}
    </button>
    {error && <p role="alert" className="text-xs text-red-600 mt-1">{error}</p>}
  </div>;
}
