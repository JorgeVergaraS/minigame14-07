import Phaser from 'phaser';
import { gameConfig } from './game/config';
import './styles/main.css';

// Phaser conserva instancias de escenas durante el HMR de Vite. Una recarga
// completa garantiza que cada cambio use realmente las clases nuevas.
if (import.meta.hot) {
  import.meta.hot.on('vite:beforeUpdate', () => window.location.reload());
}

const loading = document.querySelector<HTMLElement>('#loading-screen');
const fatalError = document.querySelector<HTMLElement>('#fatal-error');

try {
  const game = new Phaser.Game(gameConfig);
  game.events.once(Phaser.Core.Events.READY, () => loading?.classList.add('is-hidden'));
  window.addEventListener('beforeunload', () => game.destroy(true));
} catch (error: unknown) {
  console.error('No se pudo iniciar Phaser:', error);
  loading?.classList.add('is-hidden');
  if (fatalError) fatalError.hidden = false;
}
