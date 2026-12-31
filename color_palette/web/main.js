import { mountPalette } from './app.js';

const root = document.querySelector('#app');
try {
  const response = await fetch('./palette.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Palette request failed');
  mountPalette(root, await response.json());
} catch {
  root.replaceChildren();
  const message = document.createElement('p');
  message.className = 'loading error';
  message.textContent = 'Palette konnte nicht geladen werden. Bitte neu laden. / Could not load palette. Please reload. / Chargement impossible. Actualisez la page.';
  root.append(message);
} finally {
  root.setAttribute('aria-busy', 'false');
}
