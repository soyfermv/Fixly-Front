export function createAsyncAction(onPending) {
  let running = false;
  return async action => {
    if (running) return;
    running = true;
    let pending = false;
    try {
      const result = action();
      if (result && typeof result.then === 'function') {
        pending = true;
        onPending(true);
        return await result;
      }
      return result;
    } finally {
      running = false;
      if (pending) onPending(false);
    }
  };
}
