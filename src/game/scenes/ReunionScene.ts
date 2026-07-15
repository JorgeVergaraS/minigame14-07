import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';

export class ReunionScene extends Phaser.Scene {
  private advanced = false;
  private poseSet = false;

  constructor() { super('ReunionScene'); }

  create(): void {
    this.advanced = false;
    this.poseSet = false;
    this.cameras.main.setBackgroundColor('#281947');
    const scaleX = GAME_WIDTH / 1024;
    const scaleY = GAME_HEIGHT / 1024;
    const sunsetScale = Math.max(scaleX, scaleY);
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'sunset_reunion')
      .setScale(sunsetScale);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1b1233, 0.08);

    this.add.text(GAME_WIDTH / 2, 58, 'Y al final de este nivel…', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '27px', color: '#fff0e5',
      stroke: '#6d315f', strokeThickness: 6,
    }).setOrigin(0.5);

    // La escena comienza cubierta por un destello rosado para que el cambio
    // desde el museo se sienta como una transición, no como un corte brusco.
    const transitionOverlay = this.add.rectangle(
      GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xff9fc3, 1,
    ).setDepth(900);
    this.tweens.add({ targets: transitionOverlay, alpha: 0, duration: 650, ease: 'Sine.out', onComplete: () => transitionOverlay.destroy() });

    const centerX = GAME_WIDTH / 2;
    const girlfriend = this.add.sprite(centerX - 195, 390, 'novia', 4)
      .setScale(0.94).setDepth(10);
    const boyfriend = this.add.sprite(centerX + 195, 390, 'novio', 8)
      .setScale(0.94).setDepth(10);
    girlfriend.play('novia-walk-right', true);
    boyfriend.play('novio-walk-left', true);
    const setHeartPose = (): void => {
      if (this.poseSet) return;
      this.poseSet = true;
      girlfriend.anims.stop();
      boyfriend.anims.stop();
      girlfriend.setFrame(18).setX(centerX - 60);
      boyfriend.setFrame(18).setX(centerX + 60);
      this.tweens.add({
        targets: [girlfriend, boyfriend], y: '-=8', duration: 700,
        yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
      this.createHeartShower();
    };
    this.tweens.add({ targets: girlfriend, x: centerX - 60, duration: 1250, ease: 'Sine.inOut' });
    this.tweens.add({ targets: boyfriend, x: centerX + 60, duration: 1250, ease: 'Sine.inOut', onComplete: setHeartPose });

    const button = this.add.image(GAME_WIDTH / 2, 485, 'button')
      .setScale(0.76).setDepth(30).setInteractive({ useHandCursor: true });
    const label = this.add.text(GAME_WIDTH / 2, 485, 'CONTINUAR ♥', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '19px', color: '#fff0e5',
    }).setOrigin(0.5).setDepth(31);
    const hitArea = this.add.zone(GAME_WIDTH / 2, 485, 230, 58)
      .setDepth(32).setInteractive({ useHandCursor: true });
    const advance = (): void => this.advanceToLetter();
    button.on('pointerdown', advance);
    label.setInteractive({ useHandCursor: true }).on('pointerdown', advance);
    hitArea.on('pointerup', advance);
    this.input.keyboard?.once('keydown-ENTER', advance);

    // Respaldo automático: incluso sin interacción, siempre llega a la carta.
    this.time.delayedCall(6500, advance);
    this.cameras.main.fadeIn(650, 18, 15, 45);
  }

  private createHeartShower(): void {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = reducedMotion ? 8 : 26;
    for (let i = 0; i < count; i += 1) {
      const startX = 70 + ((i * 97) % 820);
      const heart = this.add.image(startX, 410 + (i % 4) * 24, 'heart')
        .setScale(0.14 + (i % 5) * 0.045).setAlpha(0).setDepth(8);
      if (reducedMotion) {
        heart.setAlpha(0.45);
        continue;
      }
      this.tweens.add({
        targets: heart,
        y: -50,
        x: startX + Phaser.Math.Between(-45, 45),
        alpha: { from: 0.78, to: 0 },
        angle: Phaser.Math.Between(-40, 40),
        duration: 2800 + (i % 6) * 280,
        delay: i * 125,
        repeat: -1,
      });
    }
  }

  private advanceToLetter(): void {
    if (this.advanced) return;
    this.advanced = true;
    const overlay = this.add.rectangle(
      GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xffb4cf, 1,
    ).setDepth(1000).setAlpha(0);
    const showLetter = (): void => {
      if (this.scene.isActive('ReunionScene')) this.scene.start('EndingScene');
    };
    this.tweens.add({
      targets: overlay,
      alpha: 1,
      duration: 550,
      ease: 'Sine.inOut',
      onComplete: showLetter,
    });
    window.setTimeout(showLetter, 1000);
  }
}
