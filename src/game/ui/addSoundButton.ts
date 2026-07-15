import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';

export function addSoundButton(scene: Phaser.Scene): Phaser.GameObjects.Text {
  const button = scene.add.text(scene.cameras.main.width - 46, 28, audioManager.isEnabled() ? '♪' : '×', {
    fontFamily: 'monospace', fontStyle: 'bold', fontSize: '28px', color: '#fff0e5',
    backgroundColor: '#30255f', padding: { x: 12, y: 7 },
  }).setOrigin(0.5).setScrollFactor(0).setDepth(210).setInteractive({ useHandCursor: true });
  button.setName('Activar o desactivar sonido');
  button.on('pointerdown', () => {
    const enabled = audioManager.toggle();
    button.setText(enabled ? '♪' : '×');
  });
  return button;
}
