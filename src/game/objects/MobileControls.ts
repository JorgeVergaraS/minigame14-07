import Phaser from 'phaser';
import type { MovementInput } from './Player';

type ControlKey = 'left' | 'right' | 'jump' | 'crouch' | 'interact';

export class MobileControls {
  private readonly state: Record<ControlKey, boolean> = { left: false, right: false, jump: false, crouch: false, interact: false };
  private readonly elements: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly scene: Phaser.Scene) {
    this.createButton(84, 462, 58, '◀', 'left');
    this.createButton(214, 462, 58, '▶', 'right');
    // Anclados al borde derecho considerando el GAME_WIDTH dinámico
    const rightEdge = scene.cameras.main.width;
    this.createButton(rightEdge - 112, 446, 76, '↑', 'jump');
    this.createButton(rightEdge - 256, 472, 50, '▼', 'crouch');
    this.createButton(rightEdge - 370, 472, 48, '♥', 'interact');
  }

  get movement(): MovementInput {
    return { left: this.state.left, right: this.state.right, jump: this.state.jump, crouch: this.state.crouch, heart: this.state.interact };
  }

  consumeInteract(): boolean {
    const pressed = this.state.interact;
    this.state.interact = false;
    return pressed;
  }

  setVisible(visible: boolean): void {
    this.elements.forEach((element) => {
      if ('setVisible' in element) (element as Phaser.GameObjects.Shape | Phaser.GameObjects.Text).setVisible(visible);
    });
  }

  destroy(): void {
    this.elements.forEach((element) => element.destroy());
  }

  private createButton(x: number, y: number, radius: number, label: string, key: ControlKey): void {
    const button = this.scene.add.circle(x, y, radius, 0x120f2d, 0.14)
      .setStrokeStyle(3, 0xfff0e5, 0.56).setScrollFactor(0).setDepth(100).setInteractive();
    const text = this.scene.add.text(x, y, label, {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(radius * 0.72)}px`, color: '#fff0e5',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(101).setAlpha(0.68);
    const press = (): void => {
      this.state[key] = true;
      button.setFillStyle(0xff3f83, 0.42).setStrokeStyle(3, 0xffffff, 0.82).setScale(0.94);
      text.setAlpha(0.95);
    };
    const release = (): void => {
      this.state[key] = false;
      button.setFillStyle(0x120f2d, 0.14).setStrokeStyle(3, 0xfff0e5, 0.56).setScale(1);
      text.setAlpha(0.68);
    };
    button.on('pointerdown', press).on('pointerup', release).on('pointerout', release).on('pointercancel', release);
    this.elements.push(button, text);
  }
}
