// Core RUNNING and usable required states, rather than a fixed startup delay.
export async function waitForHomeAssistant({status, state, connected}, entities = [], timeout = 60000,
  {sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), now = Date.now} = {}) {
  if (!Array.isArray(entities) || entities.length > 200 || entities.some(id => typeof id !== 'string' || !/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(id))) throw Error('Invalid readiness entities');
  const until = now() + timeout;
  while (true) {
    let running = false;
    if (connected()) {
      try { running = await status() === 'RUNNING'; }
      catch (error) { if (connected()) throw error; }
    }
    if (running && connected() && entities.every(id => {
      const current = state(id);
      return current && !['unknown','unavailable'].includes(current.state);
    })) return true;
    if (now() >= until) throw Error('HA-Start: Zeitlimit; RUNNING oder benötigte Entitäten noch nicht bereit.');
    await sleep(Math.min(1000, Math.max(1, until - now())));
  }
}
