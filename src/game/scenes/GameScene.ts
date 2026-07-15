import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TOTAL_HEARTS, WORLD_WIDTH } from '../constants';
import { romanticMessages } from '../data/romanticMessages';
import { CollectibleHeart } from '../objects/CollectibleHeart';
import { MobileControls } from '../objects/MobileControls';
import { Player } from '../objects/Player';
import { addSoundButton } from '../ui/addSoundButton';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private boyfriend!: Phaser.Physics.Arcade.Sprite;
  private controls!: MobileControls;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private keyH!: Phaser.Input.Keyboard.Key;
  private heartsCollected = 0;
  private counterText!: Phaser.GameObjects.Text;
  private modal?: Phaser.GameObjects.Container;
  private modalType?: 'message' | 'pause';
  private paused = false;
  private ending = false;
  private finalHintCooldown = false;
  private lastJumpDown = false;

  constructor() { super('GameScene'); }

  create(): void {
    this.heartsCollected = 0;
    this.paused = false;
    this.ending = false;
    this.finalHintCooldown = false;
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, 650);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT).setBackgroundColor(COLORS.night);
    this.createBackground();
    this.createLevel();
    this.createCharacters();
    this.createCollectibles();
    this.createKeyboard();
    this.createHud();

    this.controls = new MobileControls(this);
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.boyfriend, this.platforms);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, -120, 40);
    this.cameras.main.fadeIn(350, 18, 15, 45);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.controls.destroy());
  }

  update(time: number): void {
    if (this.ending) return;

    if (this.modalType === 'message') {
      if (Phaser.Input.Keyboard.JustDown(this.keyEnter) || this.controls.consumeInteract()) {
        this.closeMessage();
      }
      return;
    }
    if (this.modal || this.paused) return;

    const keyboardJump = this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown;
    const keyboardHeart = this.keyH.isDown;
    const touch = this.controls.movement;
    const jumpDown = keyboardJump || touch.jump;
    this.player.updateMovement({
      left: this.cursors.left.isDown || this.keyA.isDown || touch.left,
      right: this.cursors.right.isDown || this.keyD.isDown || touch.right,
      jump: jumpDown,
      crouch: this.cursors.down.isDown || this.keyS.isDown || touch.crouch,
      heart: keyboardHeart || touch.heart,
    }, time);
    if (jumpDown && !this.lastJumpDown) audioManager.play('jump', 0.35);
    this.lastJumpDown = jumpDown;

    if (this.player.y > 610) this.respawn();
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.boyfriend.x, this.boyfriend.y) < 105) this.tryEnding();
  }

  private createBackground(): void {
    // Encaja la imagen cuadrada completa en la altura del juego para que
    // el techo, las estatuas y el suelo permanezcan visibles.
    const museumScale = GAME_HEIGHT / 1024;
    this.add.tileSprite(0, 0, WORLD_WIDTH, GAME_HEIGHT, 'museum_bg')
      .setOrigin(0)
      .setTileScale(museumScale, museumScale)
      .setScrollFactor(0.2);
  }

  private createLevel(): void {
    this.platforms = this.physics.add.staticGroup();
    for (let x = 48; x < WORLD_WIDTH; x += 96) this.platforms.create(x, 518, 'platform');
    const ledges = [
      [520, 420], [620, 420], [870, 350], [970, 350], [1250, 430], [1510, 365], [1610, 365],
      [1900, 420], [2130, 330], [2230, 330], [2510, 405], [2800, 340], [2900, 340], [3220, 410], [3490, 345],
    ];
    ledges.forEach(([x, y]) => this.platforms.create(x, y, 'platform'));
    this.add.text(80, 452, '← RECUERDOS →', { fontFamily: 'monospace', fontSize: '18px', color: '#fff0e5' });
    this.add.text(3890, 430, '♥', { fontFamily: 'monospace', fontSize: '64px', color: '#ff3f83' }).setOrigin(0.5);
  }

  private createCharacters(): void {
    this.player = new Player(this, 180, 420);
    // Novio esperando sentado (Frame 19)
    this.boyfriend = this.physics.add.sprite(3940, 420, 'novio', 19).setScale(0.72).setDepth(5);
    this.boyfriend.setBodySize(50, 104).setOffset(39, 18).setCollideWorldBounds(true);
    this.add.text(3940, 332, 'Yoryo ♥', { fontFamily: 'monospace', fontSize: '18px', color: '#ffce63', backgroundColor: '#120f2dcc', padding: { x: 8, y: 5 } }).setOrigin(0.5);
  }

  private createCollectibles(): void {
    const positions = [[650, 360], [980, 290], [1610, 305], [2230, 270], [2900, 280]] as const;
    positions.forEach(([x, y], index) => {
      const heart = new CollectibleHeart(this, x, y, index);
      this.physics.add.overlap(this.player, heart, (_player, object) => this.collectHeart(object as CollectibleHeart));
    });
  }

  private createKeyboard(): void {
    if (!this.input.keyboard) throw new Error('Entrada de teclado no disponible');
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.keyH = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
    this.input.keyboard.on('keydown-ESC', () => {
      if (this.modalType === 'message') this.closeMessage(); else this.togglePause();
    });
  }

  private createHud(): void {
    this.counterText = this.add.text(24, 22, `Corazones 0/${TOTAL_HEARTS}`, {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '21px', color: '#fff0e5', backgroundColor: '#120f2ddd', padding: { x: 12, y: 8 },
    }).setScrollFactor(0).setDepth(200);
    addSoundButton(this);
  }

  private collectHeart(heart: CollectibleHeart): void {
    if (heart.collected || this.modal || this.ending) return;
    heart.collected = true;
    heart.disableBody(true, true);
    this.heartsCollected += 1;
    this.counterText.setText(`Corazones ${this.heartsCollected}/${TOTAL_HEARTS}`);
    audioManager.play('heart');
    this.burstHearts(this.player.x, this.player.y - 40, false);
    this.showMessage(romanticMessages[heart.messageIndex] ?? 'Un recuerdo especial para los dos.', heart.messageIndex);
  }

  private showMessage(message: string, memoryIndex: number): void {
    this.player.setControlsEnabled(false);
    this.physics.pause();
    this.controls.setVisible(false);
    const shade = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x09071b, 0.68).setInteractive({ useHandCursor: true });
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 860, 500, 0x241b4d, 0.98).setStrokeStyle(6, COLORS.pink);
    const title = this.add.text(GAME_WIDTH / 2, 48, '♥ UN RECUERDO ♥', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '23px', color: '#ffce63' }).setOrigin(0.5);
    const photoFrame = this.add.rectangle(GAME_WIDTH / 2, 188, 410, 252, 0x100b25, 1).setStrokeStyle(4, COLORS.gold);
    const memoryKey = `memory-${String(memoryIndex + 1).padStart(2, '0')}`;
    const memory = this.add.image(GAME_WIDTH / 2, 188, memoryKey);
    const source = memory.texture.getSourceImage() as { width: number; height: number };
    const memoryScale = Math.min(392 / source.width, 236 / source.height);
    memory.setDisplaySize(source.width * memoryScale, source.height * memoryScale);
    const body = this.add.text(GAME_WIDTH / 2, 347, message, { fontFamily: 'monospace', fontSize: '19px', color: '#fff0e5', align: 'center', wordWrap: { width: 730 } }).setOrigin(0.5);
    const button = this.add.image(GAME_WIDTH / 2, 456, 'button').setScale(0.7).setInteractive({ useHandCursor: true });
    const buttonText = this.add.text(GAME_WIDTH / 2, 456, 'CONTINUAR', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '18px', color: '#fff0e5' }).setOrigin(0.5);
    const continueZone = this.add.zone(GAME_WIDTH / 2, 456, 220, 58).setInteractive({ useHandCursor: true });

    shade.setScrollFactor(0).setDepth(299);
    this.modal = this.add.container(0, 0, [panel, title, photoFrame, memory, body, button, buttonText, continueZone]).setScrollFactor(0).setDepth(300).setAlpha(0);
    shade.setAlpha(0);
    this.tweens.add({ targets: shade, alpha: 1, duration: 260 });
    this.tweens.add({ targets: this.modal, alpha: 1, duration: 260 });

    const enterKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.modalType = 'message';
    let closing = false;
    const continueGame = (): void => {
      if (closing) return;
      closing = true;
      audioManager.play('buttonmenu');
      enterKey?.destroy();
      shade.disableInteractive();
      continueZone.disableInteractive();
      this.tweens.add({ targets: shade, alpha: 0, duration: 180 });
      this.tweens.add({
        targets: this.modal, alpha: 0, duration: 180, onComplete: () => this.closeMessage(shade)
      });
    };

    enterKey?.on('down', continueGame);
    button.on('pointerover', () => { button.setTint(0xffd4e4); }).on('pointerout', () => { button.clearTint(); }).on('pointerdown', continueGame);
    buttonText.setInteractive({ useHandCursor: true }).on('pointerdown', continueGame);
    continueZone.on('pointerdown', continueGame);
    shade.on('pointerdown', continueGame);
  }

  private closeMessage(shade?: Phaser.GameObjects.Rectangle): void {
    if (shade) shade.destroy();
    if (!this.modal) return;
    this.modal.destroy(true);
    this.modal = undefined;
    this.modalType = undefined;
    this.physics.resume();
    this.player.setControlsEnabled(true);
    this.controls.setVisible(true);
  }

  private togglePause(shade?: Phaser.GameObjects.Rectangle): void {
    this.paused = !this.paused;
    if (this.paused) {
      this.physics.pause();
      this.player.setControlsEnabled(false);
      this.controls.setVisible(false);
      const pauseBg = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x09071b, 0.72).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(299);
      pauseBg.on('pointerdown', () => this.togglePause(pauseBg));

      this.modal = this.add.container(0, 0, [
        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'PAUSA\n\nToca la pantalla para continuar', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '28px', color: '#fff0e5', align: 'center' }).setOrigin(0.5),
      ]).setScrollFactor(0).setDepth(300);
      this.modal.setScale(0);

      pauseBg.setAlpha(0);
      this.tweens.add({ targets: pauseBg, alpha: 1, duration: 300 });
      this.tweens.add({ targets: this.modal, scale: 1, duration: 300, ease: 'Back.out' });
      this.modalType = 'pause';
    } else {
      if (shade) shade.destroy();
      this.modal?.destroy(true);
      this.modal = undefined;
      this.modalType = undefined;
      this.physics.resume();
      this.player.setControlsEnabled(true);
      this.controls.setVisible(true);
    }
  }

  private tryEnding(): void {
    if (this.ending || this.finalHintCooldown) return;
    if (this.heartsCollected < TOTAL_HEARTS) {
      this.finalHintCooldown = true;
      const hint = this.add.text(GAME_WIDTH / 2, 110, 'Todavía quedan recuerdos por encontrar', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '22px', color: '#fff0e5', backgroundColor: '#e63968ee', padding: { x: 18, y: 12 } }).setOrigin(0.5).setScrollFactor(0).setDepth(240);
      this.tweens.add({ targets: hint, alpha: 0, y: 80, delay: 1500, duration: 500, onComplete: () => { hint.destroy(); this.finalHintCooldown = false; } });
      return;
    }
    this.startEndingSequence();
  }

  private startEndingSequence(): void {
    this.ending = true;
    this.player.setControlsEnabled(false);
    this.controls.setVisible(false);
    // Cambio inmediato y síncrono: no depende de física, cámara, tween ni reloj.
    // La animación del encuentro se reproduce dentro de ReunionScene.
    this.scene.start('ReunionScene');
  }

  private burstHearts(x: number, y: number, finale: boolean): void {
    const count = finale ? 45 : 18;
    for (let i = 0; i < count; i += 1) {
      const particle = this.add.image(x, y, 'heart').setScale(Phaser.Math.FloatBetween(0.15, 0.5)).setDepth(220);
      const angle = Phaser.Math.Between(0, 360);
      const speed = Phaser.Math.Between(100, 350);
      this.physics.add.existing(particle);
      const body = particle.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed - 150);
      body.setGravityY(400);

      this.tweens.add({
        targets: particle,
        alpha: 0,
        angle: Phaser.Math.Between(-180, 180),
        duration: Phaser.Math.Between(900, 1800),
        onComplete: () => particle.destroy()
      });
    }
  }

  private respawn(): void {
    this.player.setPosition(Math.max(180, this.player.x - 260), 390).setVelocity(0, 0);
    this.cameras.main.flash(250, 255, 111, 174);
  }
}
