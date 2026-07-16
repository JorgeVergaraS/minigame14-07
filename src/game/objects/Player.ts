import Phaser from 'phaser';
import { COYOTE_TIME_MS, JUMP_BUFFER_MS, PLAYER_JUMP_SPEED, PLAYER_SPEED } from '../constants';
import type { CharacterKey } from '../scenes/CharacterSelectScene';

export interface MovementInput {
  left: boolean;
  right: boolean;
  jump: boolean;
  crouch: boolean;
  heart?: boolean;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private lastGroundedAt = 0;
  private jumpRequestedAt = Number.NEGATIVE_INFINITY;
  private jumpWasDown = false;
  private facing: 'left' | 'right' = 'right';
  private controlsEnabled = true;
  private crouching = false;
  private heartWasDown = false;
  private heartAnimationUntil = Number.NEGATIVE_INFINITY;
  private readonly character: CharacterKey;

  constructor(scene: Phaser.Scene, x: number, y: number, character: CharacterKey = 'novia') {
    super(scene, x, y, character, 2);
    this.character = character;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(0.72).setCollideWorldBounds(true).setDepth(5);
    this.setBodySize(50, 104).setOffset(39, 18);
  }

  setControlsEnabled(enabled: boolean): void {
    this.controlsEnabled = enabled;
    if (!enabled) this.setVelocityX(0);
  }

  updateMovement(input: MovementInput, time: number): void {
    const body = this.body;
    if (!(body instanceof Phaser.Physics.Arcade.Body)) return;

    const grounded = body.blocked.down || body.touching.down;
    if (grounded) this.lastGroundedAt = time;
    if (input.jump && !this.jumpWasDown) this.jumpRequestedAt = time;
    this.jumpWasDown = input.jump;

    if (!this.controlsEnabled) return;

    const direction = input.left === input.right ? 0 : input.left ? -1 : 1;
    if (direction !== 0) this.facing = direction < 0 ? 'left' : 'right';

    const heartJustPressed = Boolean(input.heart) && !this.heartWasDown;
    this.heartWasDown = Boolean(input.heart);
    if (heartJustPressed && grounded) {
      this.heartAnimationUntil = time + 650;
      this.scene.tweens.killTweensOf(this);
      this.scene.tweens.add({
        targets: this,
        scaleX: 0.79,
        scaleY: 0.79,
        duration: 140,
        ease: 'Sine.Out',
        yoyo: true,
      });
    }

    if (time < this.heartAnimationUntil) {
      this.setVelocityX(0);
      this.play(`${this.character}-heart`, true);
      return;
    }

    if (grounded && input.crouch) {
      if (!this.crouching) {
        this.crouching = true;
        this.setBodySize(50, 60).setOffset(39, 62);
      }
      this.setVelocityX(0);
      this.play(`${this.character}-crouch`, true);
      return;
    }
    if (this.crouching) {
      this.crouching = false;
      this.setBodySize(50, 104).setOffset(39, 18);
    }
    this.setVelocityX(direction * PLAYER_SPEED);

    const canCoyoteJump = time - this.lastGroundedAt <= COYOTE_TIME_MS;
    const hasBufferedJump = time - this.jumpRequestedAt <= JUMP_BUFFER_MS;
    if (hasBufferedJump && canCoyoteJump) {
      this.setVelocityY(PLAYER_JUMP_SPEED);
      this.jumpRequestedAt = Number.NEGATIVE_INFINITY;
      this.lastGroundedAt = Number.NEGATIVE_INFINITY;
    }

    if (!grounded) this.play(`${this.character}-jump-${this.facing}`, true);
    else if (direction !== 0) this.play(`${this.character}-walk-${this.facing}`, true);
    else this.play(`${this.character}-idle-${this.facing}`, true);
  }
}
