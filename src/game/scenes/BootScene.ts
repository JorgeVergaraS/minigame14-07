import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const barBack = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 430, 30, COLORS.navy).setStrokeStyle(3, COLORS.magenta);
    const bar = this.add.rectangle(GAME_WIDTH / 2 - 207, GAME_HEIGHT / 2, 0, 18, COLORS.hotPink).setOrigin(0, 0.5);
    const label = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 48, 'Preparando una sorpresa…', {
      fontFamily: 'monospace', fontSize: '24px', color: '#fff0e5',
    }).setOrigin(0.5);

    this.load.on('progress', (value: number) => { bar.width = 414 * value; });
    this.load.once('complete', () => { barBack.destroy(); bar.destroy(); label.destroy(); });
    this.load.spritesheet('novio', '/assets/characters/novio-spritesheet.png', { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet('novia', '/assets/characters/novia-spritesheet.png', { frameWidth: 128, frameHeight: 128 });
    this.load.image('museum_bg', '/assets/backgrounds/museum_bg.png');
    this.load.image('sunset_reunion', '/assets/backgrounds/sunset_reunion.png');
    this.load.image('heart', '/assets/sprites/heart.png');
    for (let index = 1; index <= 6; index += 1) {
      const number = String(index).padStart(2, '0');
      this.load.image(`memory-${number}`, `/assets/memories/memory-${number}.png`);
    }
  }

  create(): void {
    this.createGeneratedTextures();
    this.createAnimations('novia');
    this.createAnimations('novio');
    this.scene.start('MenuScene');
  }

  private createAnimations(prefix: 'novia' | 'novio'): void {
    const animation = (key: string, frames: number[], frameRate = 8, repeat = -1): void => {
      if (this.anims.exists(`${prefix}-${key}`)) return;
      this.anims.create({
        key: `${prefix}-${key}`,
        frames: frames.map((frame) => ({ key: prefix, frame })),
        frameRate,
        repeat,
      });
    };
    animation('idle-right', [1], 1, -1);
    animation('idle-left', [2], 1, -1);
    animation('walk-right', [4, 5, 6], 8, -1);
    animation('walk-left', [8, 9, 10], 8, -1);
    animation('jump-right', [11], 1, 0);
    animation('jump-left', [12], 1, 0);
    animation('crouch', [13], 1, 0);
    animation('celebrate', [16], 1, 0);
    animation('heart', [18], 1, 0);
  }

  private createGeneratedTextures(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);

    // Elegant Wooden Platform
    graphics.fillStyle(0x6b4a2d).fillRect(0, 0, 96, 24);
    graphics.fillStyle(0x8a623e).fillRect(0, 0, 96, 4);
    graphics.fillStyle(0x4a321d).fillRect(0, 20, 96, 4);
    graphics.generateTexture('platform', 96, 24);
    graphics.clear();

    // The heart is now loaded from assets in preload

    // Enhanced Button (gradient feel via layers + shadow)
    graphics.fillStyle(0x000000, 0.4).fillRoundedRect(4, 4, 260, 62, 12); // Shadow
    graphics.fillStyle(COLORS.purple).fillRoundedRect(0, 0, 260, 62, 12);
    graphics.fillStyle(COLORS.hotPink).fillRoundedRect(0, 0, 260, 56, 12); // Top highlight
    graphics.lineStyle(4, COLORS.cream).strokeRoundedRect(2, 2, 256, 58, 10);
    graphics.generateTexture('button', 266, 68);
    graphics.destroy();
  }
}
