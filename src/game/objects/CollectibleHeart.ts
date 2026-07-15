import Phaser from 'phaser';

export class CollectibleHeart extends Phaser.Physics.Arcade.Sprite {
  readonly messageIndex: number;
  collected = false;

  constructor(scene: Phaser.Scene, x: number, y: number, messageIndex: number) {
    super(scene, x, y, 'heart');
    this.messageIndex = messageIndex;
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(4);
    scene.tweens.add({ targets: this, y: y - 10, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
