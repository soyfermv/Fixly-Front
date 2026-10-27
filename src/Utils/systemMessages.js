let messages = [];
const listeners = new Set();
const notify = () => listeners.forEach(listener => listener());

export const subscribeMessages = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getMessage = () => messages[0] ?? null;

const enqueue = (message, options) => new Promise(resolve => {
  messages = [...messages, { message, ...options, resolve }];
  notify();
});

export const showMessage = (message, options = {}) => enqueue(message, {
  title: 'Revisa la información', variant: 'warning', ...options, confirmation: false,
});
export const confirmMessage = (message, options = {}) => enqueue(message, {
  title: 'Confirmar acción', variant: 'warning', ...options, confirmation: true,
});
export const dismissMessage = (accepted) => {
  const current = messages[0];
  messages = messages.slice(1);
  current?.resolve(accepted);
  notify();
};
