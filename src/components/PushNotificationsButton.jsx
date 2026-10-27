import { useEffect, useState } from 'react';
import { BellPlus, BellRing } from 'lucide-react';
import ResidentActionButton from './Residente/View/ResidentActionButton';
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
    <ResidentActionButton onClick={enable} icon={state === 'enabled' ? BellRing : BellPlus} loading={state === 'busy'} disabled={state === 'enabled'} tone={state === 'enabled' ? 'quiet' : 'secondary'}>
      {state === 'enabled' ? 'Notificaciones activadas' : state === 'busy' ? 'Activando...' : 'Activar notificaciones'}
    </ResidentActionButton>
    {error && <p role="alert" className="text-xs text-red-600 mt-1">{error}</p>}
  </div>;
}
