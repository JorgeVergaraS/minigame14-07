import Phaser from 'phaser';

export function addPauseButton(scene: Phaser.Scene, onClick: () => void): Phaser.GameObjects.Container {
  const x = scene.cameras.main.width - 104;
  const y = 38;
  const shadow = scene.add.rectangle(4, 5, 42, 42, 0x09071b, 0.72).setAngle(45);
  const jewel = scene.add.rectangle(0, 0, 42, 42, 0x241b4d, 1)
    .setStrokeStyle(4, 0xffce63, 1)
    .setAngle(45);
  const innerJewel = scene.add.rectangle(0, 0, 29, 29, 0x6723a8, 0.96)
    .setStrokeStyle(2, 0xff8fb4, 0.9)
    .setAngle(45);
  const leftBar = scene.add.rectangle(-7, 0, 7, 25, 0xfff0e5, 1).setStrokeStyle(1, 0x120f2d, 0.8);
  const rightBar = scene.add.rectangle(7, 0, 7, 25, 0xfff0e5, 1).setStrokeStyle(1, 0x120f2d, 0.8);
  const sparkle = scene.add.rectangle(0, -24, 9, 3, 0xffce63, 1);
  const hitArea = scene.add.zone(0, 0, 78, 72).setInteractive({ useHandCursor: true });
  const button = scene.add.container(x, y, [shadow, jewel, innerJewel, leftBar, rightBar, sparkle, hitArea])
    .setScrollFactor(0)
    .setDepth(210)
    .setName('Pausa');

  let pressed = false;
  hitArea.on('pointerdown', () => {
    pressed = true;
    scene.tweens.add({ targets: button, scale: 0.86, duration: 75, yoyo: true, ease: 'Sine.InOut' });
  });
  hitArea.on('pointerup', () => {
    if (!pressed) return;
    pressed = false;
    onClick();
  });
  hitArea.on('pointerover', () => {
    jewel.setFillStyle(0xe63968, 1);
    innerJewel.setFillStyle(0xffce63, 1);
    leftBar.setFillStyle(0x241b4d, 1);
    rightBar.setFillStyle(0x241b4d, 1);
    scene.tweens.add({ targets: [jewel, innerJewel], angle: 135, duration: 160, ease: 'Sine.Out' });
  });
  hitArea.on('pointerout', () => {
    pressed = false;
    jewel.setFillStyle(0x241b4d, 1);
    innerJewel.setFillStyle(0x6723a8, 0.96);
    leftBar.setFillStyle(0xfff0e5, 1);
    rightBar.setFillStyle(0xfff0e5, 1);
    jewel.setAngle(45);
    innerJewel.setAngle(45);
  });
  hitArea.on('pointercancel', () => { pressed = false; });

  return button;
}
