import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TOTAL_HEARTS, WORLD_WIDTH } from '../constants';
import { romanticMessages } from '../data/romanticMessages';
import { CollectibleHeart } from '../objects/CollectibleHeart';
import { MobileControls } from '../objects/MobileControls';
import { Player } from '../objects/Player';
import { addSoundButton } from '../ui/addSoundButton';
import { addPauseButton } from '../ui/addPauseButton';
import type { CharacterKey } from './CharacterSelectScene';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private partner!: Phaser.Physics.Arcade.Sprite;
  private playerCharacter: CharacterKey = 'novia';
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
  private pauseShade?: Phaser.GameObjects.Rectangle;
  private pauseSelection = 0;
  private pauseActions: Array<() => void> = [];
  private pauseSelectionRenderers: Array<(selected: boolean) => void> = [];
  private paused = false;
  private ending = false;
  private finalHintCooldown = false;
  private lastJumpDown = false;

  constructor() { super('GameScene'); }

  init(data: { character?: CharacterKey }): void {
    this.playerCharacter = data.character === 'novio' ? 'novio' : 'novia';
  }

  create(): void {
    this.heartsCollected = 0;
    this.paused = false;
    this.modal = undefined;
    this.modalType = undefined;
    this.pauseSelection = 0;
    this.ending = false;
    this.finalHintCooldown = false;
    this.lastJumpDown = false;
    this.pauseShade = undefined;
    this.pauseActions = [];
    this.pauseSelectionRenderers = [];
    // Al volver desde el menú de pausa, Arcade Physics conserva el estado
    // pausado de la escena anterior. Lo reanudamos antes de crear al jugador.
    this.physics.resume();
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
    this.physics.add.collider(this.partner, this.platforms);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, -120, 40);
    this.cameras.main.fadeIn(350, 18, 15, 45);

    const keyboard = this.input.keyboard;
    const onEscape = () => {
      if (this.modalType === 'message') this.closeMessage(); else this.togglePause();
    };
    keyboard?.off('keydown-ESC');
    keyboard?.on('keydown-ESC', onEscape);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.controls.destroy();
      keyboard?.off('keydown-ESC', onEscape);
      this.clearInteractionState();
    });
  }

  update(time: number): void {
    if (this.ending) return;

    if (this.modalType === 'message') {
      if (Phaser.Input.Keyboard.JustDown(this.keyEnter) || this.controls.consumeInteract()) {
        this.closeMessage();
      }
      return;
    }
    if (this.modalType === 'pause') {
      if (Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.keyW)) this.setPauseSelection(0);
      if (Phaser.Input.Keyboard.JustDown(this.cursors.down) || Phaser.Input.Keyboard.JustDown(this.keyS)) this.setPauseSelection(1);
      if (Phaser.Input.Keyboard.JustDown(this.keyEnter) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.pauseActions[this.pauseSelection]?.();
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
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.partner.x, this.partner.y) < 105) this.tryEnding();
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
    this.player = new Player(this, 180, 420, this.playerCharacter);
    const partnerCharacter: CharacterKey = this.playerCharacter === 'novia' ? 'novio' : 'novia';
    this.partner = this.physics.add.sprite(3940, 420, partnerCharacter, 19).setScale(0.72).setDepth(5);
    this.partner.setBodySize(50, 104).setOffset(39, 18).setCollideWorldBounds(true);
    const partnerName = partnerCharacter === 'novio' ? 'Yoryo ♥' : 'Tu novia ♥';
    this.add.text(3940, 332, partnerName, { fontFamily: 'monospace', fontSize: '18px', color: '#ffce63', backgroundColor: '#120f2dcc', padding: { x: 8, y: 5 } }).setOrigin(0.5);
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
  }

  private createHud(): void {
    this.counterText = this.add.text(24, 22, `Corazones 0/${TOTAL_HEARTS}`, {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '21px', color: '#fff0e5', backgroundColor: '#120f2ddd', padding: { x: 12, y: 8 },
    }).setScrollFactor(0).setDepth(200);
    addSoundButton(this);
    addPauseButton(this, () => this.togglePause());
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

  private togglePause(): void {
    if (this.paused) {
      this.closePause();
      return;
    }
    if (this.modal || this.ending) return;

    this.paused = true;
    this.pauseSelection = 0;
    this.pauseActions = [];
    this.pauseSelectionRenderers = [];
    this.modalType = 'pause';
    this.physics.pause();
    this.player.setControlsEnabled(false);
    this.controls.setVisible(false);

    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;
    this.pauseShade = this.add.rectangle(centerX, centerY, GAME_WIDTH, GAME_HEIGHT, 0x09071b, 0.78)
      .setInteractive()
      .setScrollFactor(0)
      .setDepth(299)
      .setAlpha(0);

    const shadow = this.add.rectangle(centerX + 8, centerY + 10, 470, 360, 0x09071b, 0.72);
    const panel = this.add.rectangle(centerX, centerY, 470, 360, 0x241b4d, 0.98)
      .setStrokeStyle(5, COLORS.gold);
    const innerBorder = this.add.rectangle(centerX, centerY, 446, 336, 0x241b4d, 0)
      .setStrokeStyle(2, COLORS.pink, 0.85);
    const topAccent = this.add.rectangle(centerX, centerY - 164, 390, 5, COLORS.pink, 1);
    const title = this.add.text(centerX, centerY - 112, '♥  PAUSA  ♥', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '34px', color: '#ffce63',
      stroke: '#e63968', strokeThickness: 6,
    }).setOrigin(0.5);
    const subtitle = this.add.text(centerX, centerY - 69, 'NUESTRA HISTORIA TE ESPERA', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '13px', color: '#e8dfff',
    }).setOrigin(0.5).setAlpha(0.82);

    let actionLocked = false;
    const createAction = (
      index: number,
      y: number,
      label: string,
      baseColor: number,
      accentColor: number,
      onPress: () => void,
    ): Phaser.GameObjects.GameObject[] => {
      const buttonShadow = this.add.rectangle(centerX + 4, y + 5, 330, 64, 0x09071b, 0.7);
      const button = this.add.rectangle(centerX, y, 330, 64, baseColor, 1)
        .setStrokeStyle(3, accentColor, 1)
        .setInteractive({ useHandCursor: true });
      const shine = this.add.rectangle(centerX, y - 24, 306, 3, accentColor, 0.72);
      const buttonText = this.add.text(centerX, y, label, {
        fontFamily: 'monospace', fontStyle: 'bold', fontSize: '20px', color: '#fff0e5',
      }).setOrigin(0.5);

      const renderSelection = (selected: boolean): void => {
        this.tweens.killTweensOf([button, shine, buttonText]);
        button.setFillStyle(selected ? accentColor : baseColor, 1).setScale(selected ? 1.025 : 1);
        buttonText.setColor(selected ? '#120f2d' : '#fff0e5').setScale(selected ? 1.03 : 1);
        shine.setScale(selected ? 1.025 : 1);
      };
      const activate = (): void => {
        if (actionLocked) return;
        actionLocked = true;
        audioManager.play('buttonmenu');
        this.tweens.add({
          targets: [button, shine, buttonText],
          scaleX: 0.96,
          scaleY: 0.92,
          duration: 70,
          yoyo: true,
          onComplete: onPress,
        });
      };
      button.on('pointerover', () => this.setPauseSelection(index));
      button.on('pointerup', activate);
      this.pauseActions[index] = activate;
      this.pauseSelectionRenderers[index] = renderSelection;

      return [buttonShadow, button, shine, buttonText];
    };

    const continueObjects = createAction(0, centerY + 2, '▶  CONTINUAR', 0x6723a8, COLORS.gold, () => this.closePause());
    const menuObjects = createAction(1, centerY + 88, '⌂  VOLVER AL MENÚ', 0xc52f61, 0xff8fb4, () => {
      this.cameras.main.fadeOut(300, 18, 15, 45);
      this.time.delayedCall(320, () => this.scene.start('MenuScene'));
    });
    const hint = this.add.text(centerX, centerY + 151, '↑ ↓ / W S  •  ENTER / ESPACIO  •  ESC', {
      fontFamily: 'monospace', fontSize: '12px', color: '#c8bfe8',
    }).setOrigin(0.5).setAlpha(0.72);

    this.modal = this.add.container(0, 0, [
      shadow, panel, innerBorder, topAccent, title, subtitle,
      ...continueObjects, ...menuObjects, hint,
    ]).setScrollFactor(0).setDepth(300).setScale(0.86).setAlpha(0);
    this.setPauseSelection(0);

    this.tweens.add({ targets: this.pauseShade, alpha: 1, duration: 220 });
    this.tweens.add({ targets: this.modal, scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' });
  }

  private closePause(): void {
    if (!this.paused) return;
    this.paused = false;
    const modal = this.modal;
    const shade = this.pauseShade;
    modal?.disableInteractive();
    shade?.disableInteractive();
    this.tweens.add({ targets: shade, alpha: 0, duration: 150 });
    this.tweens.add({
      targets: modal,
      alpha: 0,
      scale: 0.9,
      duration: 150,
      onComplete: () => {
        modal?.destroy(true);
        shade?.destroy();
      },
    });
    this.modal = undefined;
    this.pauseShade = undefined;
    this.pauseActions = [];
    this.pauseSelectionRenderers = [];
    this.modalType = undefined;
    this.physics.resume();
    this.player.setControlsEnabled(true);
    this.controls.setVisible(true);
  }

  private setPauseSelection(index: number): void {
    if (!this.paused || this.pauseSelectionRenderers.length === 0) return;
    this.pauseSelection = Phaser.Math.Clamp(index, 0, this.pauseSelectionRenderers.length - 1);
    this.pauseSelectionRenderers.forEach((render, itemIndex) => render(itemIndex === this.pauseSelection));
  }

  private clearInteractionState(): void {
    this.paused = false;
    this.modal = undefined;
    this.modalType = undefined;
    this.pauseShade = undefined;
    this.pauseActions = [];
    this.pauseSelectionRenderers = [];
    this.lastJumpDown = false;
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
