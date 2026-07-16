import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { addSoundButton } from '../ui/addSoundButton';

export class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create(): void {
    // --- BACKGROUND ---
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'museum_bg').setOrigin(0);
    // Darken slightly for the menu
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.4).setOrigin(0);

    for (let i = 0; i < 14; i += 1) this.spawnFloatingHeart(i);

    // --- TITLE ---
    const title = this.add.text(GAME_WIDTH / 2, 102, '29 MESES MI AMOR', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '54px', color: '#fff0e5', stroke: '#e63968', strokeThickness: 8,
    }).setOrigin(0.5);
    this.tweens.add({ targets: title, y: 92, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.add.text(GAME_WIDTH / 2, 168, '8 Bits de Amor 14/07/26', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '31px', color: '#ffce63',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 228, 'Una pequeña aventura hecha con mucho amor', {
      fontFamily: 'monospace', fontSize: '18px', color: '#ffd4e4',
    }).setOrigin(0.5);

    // --- BUTTON ---
    const button = this.add.image(GAME_WIDTH / 2, 322, 'button');
    this.tweens.add({ targets: button, scaleX: 1.03, scaleY: 1.03, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const buttonText = this.add.text(GAME_WIDTH / 2, 322, 'COMENZAR', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '27px', color: '#fff0e5',
    }).setOrigin(0.5);
    let starting = false;
    const start = (): void => {
      if (starting) return;
      starting = true;
      button.disableInteractive();
      buttonText.disableInteractive();
      void audioManager.enableAndStartMusic();
      audioManager.play('buttonmenu');
      this.cameras.main.fadeOut(500, 18, 15, 45);
      this.time.delayedCall(520, () => this.scene.start('CharacterSelectScene'));
    };
    const startHitArea = this.add.zone(GAME_WIDTH / 2, 322, 310, 82)
      .setInteractive({ useHandCursor: true });
    startHitArea
      .on('pointerover', () => { button.setTint(0xffd4e4); })
      .on('pointerout', () => { button.clearTint(); })
      .on('pointerup', start);
    const keyboard = this.input.keyboard;
    keyboard?.once('keydown-ENTER', start);
    keyboard?.once('keydown-SPACE', start);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      keyboard?.off('keydown-ENTER', start);
      keyboard?.off('keydown-SPACE', start);
    });

    this.add.text(GAME_WIDTH / 2, 498, '↻ Mejor experiencia con la tablet o telefono en horizontal mi vida', {
      fontFamily: 'monospace', fontSize: '15px', color: '#c9b8e8',
    }).setOrigin(0.5);
    addSoundButton(this);
    this.cameras.main.fadeIn(450, 18, 15, 45);
  }

  private spawnFloatingHeart(index: number): void {
    const x = 40 + ((index * 73) % 880);
    const y = 80 + ((index * 47) % 360);
    const heart = this.add.image(x, y, 'heart').setScale(0.25 + (index % 3) * 0.08).setAlpha(0.18 + (index % 4) * 0.08);
    this.tweens.add({ targets: heart, y: y - 40 - (index % 4) * 12, alpha: 0.65, duration: 1800 + index * 80, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
