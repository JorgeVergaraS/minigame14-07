import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { addSoundButton } from '../ui/addSoundButton';

export type CharacterKey = 'novia' | 'novio';

interface CharacterOption {
  key: CharacterKey;
  label: string;
  subtitle: string;
  x: number;
  frame: number;
}

export class CharacterSelectScene extends Phaser.Scene {
  private selectedIndex = 0;
  private choosing = false;
  private cards: Phaser.GameObjects.Container[] = [];
  private borders: Phaser.GameObjects.Rectangle[] = [];
  private badges: Phaser.GameObjects.Text[] = [];

  constructor() { super('CharacterSelectScene'); }

  create(): void {
    this.selectedIndex = 0;
    this.choosing = false;
    this.cards = [];
    this.borders = [];
    this.badges = [];

    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'museum_bg').setOrigin(0).setAlpha(0.48);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x100923, 0.68).setOrigin(0);
    this.add.circle(GAME_WIDTH / 2, 225, 330, 0x7b2cbf, 0.12);
    for (let i = 0; i < 16; i += 1) this.addFloatingHeart(i);

    this.add.text(GAME_WIDTH / 2, 45, 'ELIGE TU PERSONAJE', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '34px', color: '#fff0e5',
      stroke: '#e63968', strokeThickness: 7,
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 88, '¿Quién recorrerá nuestros recuerdos?', {
      fontFamily: 'monospace', fontSize: '17px', color: '#ffd4e4',
    }).setOrigin(0.5);

    const options: CharacterOption[] = [
      { key: 'novia', label: 'LA NOVIA', subtitle: 'Corre hacia tu novio', x: GAME_WIDTH / 2 - 190, frame: 18 },
      { key: 'novio', label: 'EL NOVIO', subtitle: 'Corre hacia tu novia', x: GAME_WIDTH / 2 + 190, frame: 18 },
    ];
    options.forEach((option, index) => this.createCard(option, index));

    this.add.text(GAME_WIDTH / 2, 515, '← → para elegir  •  ENTER para confirmar', {
      fontFamily: 'monospace', fontSize: '13px', color: '#c9b8e8',
    }).setOrigin(0.5);

    const back = this.add.text(28, 26, '← VOLVER', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '15px', color: '#fff0e5',
      backgroundColor: '#271449dd', padding: { x: 12, y: 8 },
    }).setDepth(20);
    const backHitArea = this.add.zone(82, 43, 132, 58).setInteractive({ useHandCursor: true }).setDepth(21);
    backHitArea.on('pointerover', () => back.setColor('#ffce63')).on('pointerout', () => back.setColor('#fff0e5'));
    backHitArea.on('pointerup', () => this.goBack());

    const keyboard = this.input.keyboard;
    const chooseGirlfriend = () => this.select(0);
    const chooseBoyfriend = () => this.select(1);
    const confirmSelection = () => this.confirm(this.selectedIndex === 0 ? 'novia' : 'novio');
    const returnToMenu = () => this.goBack();
    keyboard?.on('keydown-LEFT', chooseGirlfriend);
    keyboard?.on('keydown-RIGHT', chooseBoyfriend);
    keyboard?.on('keydown-A', chooseGirlfriend);
    keyboard?.on('keydown-D', chooseBoyfriend);
    keyboard?.on('keydown-ENTER', confirmSelection);
    keyboard?.on('keydown-SPACE', confirmSelection);
    keyboard?.once('keydown-ESC', returnToMenu);
    keyboard?.once('keydown-BACKSPACE', returnToMenu);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      keyboard?.off('keydown-LEFT', chooseGirlfriend);
      keyboard?.off('keydown-RIGHT', chooseBoyfriend);
      keyboard?.off('keydown-A', chooseGirlfriend);
      keyboard?.off('keydown-D', chooseBoyfriend);
      keyboard?.off('keydown-ENTER', confirmSelection);
      keyboard?.off('keydown-SPACE', confirmSelection);
      keyboard?.off('keydown-ESC', returnToMenu);
      keyboard?.off('keydown-BACKSPACE', returnToMenu);
    });

    this.updateSelection();
    addSoundButton(this);
    this.cameras.main.fadeIn(420, 18, 15, 45);
  }

  private createCard(option: CharacterOption, index: number): void {
    const shadow = this.add.rectangle(7, 9, 294, 320, 0x000000, 0.38).setStrokeStyle(0);
    const panel = this.add.rectangle(0, 0, 294, 320, 0x241b4d, 0.96).setStrokeStyle(4, 0x6f4b93);
    const glow = this.add.circle(0, -45, 92, index === 0 ? 0xff99c8 : 0x7f9cff, 0.17);
    const sprite = this.add.sprite(0, -52, option.key, option.frame).setScale(1.23);
    const divider = this.add.rectangle(0, 70, 220, 2, 0xfff0e5, 0.22);
    const label = this.add.text(0, 99, option.label, {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '25px', color: '#fff0e5',
    }).setOrigin(0.5);
    const subtitle = this.add.text(0, 132, option.subtitle, {
      fontFamily: 'monospace', fontSize: '14px', color: '#ffd4e4',
    }).setOrigin(0.5);
    const badge = this.add.text(0, 171, 'ELEGIR', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '15px', color: '#fff0e5',
      backgroundColor: '#7b2cbf', padding: { x: 18, y: 8 },
    }).setOrigin(0.5);

    const card = this.add.container(option.x, 282, [shadow, panel, glow, sprite, divider, label, subtitle, badge])
      .setSize(320, 340).setInteractive({ useHandCursor: true });
    card.on('pointerover', () => this.select(index));
    card.on('pointerup', () => this.confirm(option.key));
    this.cards.push(card);
    this.borders.push(panel);
    this.badges.push(badge);
  }

  private select(index: number): void {
    if (this.choosing || this.selectedIndex === index) return;
    this.selectedIndex = index;
    audioManager.play('buttonmenu', 0.45);
    this.updateSelection();
  }

  private updateSelection(): void {
    this.cards.forEach((card, index) => {
      const selected = index === this.selectedIndex;
      this.tweens.killTweensOf(card);
      this.tweens.add({ targets: card, y: selected ? 268 : 282, scale: selected ? 1.055 : 0.96, duration: 180, ease: 'Sine.out' });
      this.borders[index]?.setStrokeStyle(selected ? 6 : 4, selected ? COLORS.gold : 0x6f4b93);
      this.badges[index]?.setText(selected ? '♥ ELEGIDO ♥' : 'ELEGIR').setBackgroundColor(selected ? '#e63968' : '#7b2cbf');
    });
  }

  private confirm(character: CharacterKey): void {
    if (this.choosing) return;
    this.choosing = true;
    audioManager.play('buttonmenu');
    this.cards.forEach((card) => card.disableInteractive());
    const chosen = this.cards[character === 'novia' ? 0 : 1];
    this.tweens.add({ targets: chosen, scale: 1.13, duration: 180, yoyo: true, ease: 'Back.out' });
    this.cameras.main.fadeOut(520, 255, 111, 174);
    this.time.delayedCall(540, () => this.scene.start('GameScene', { character }));
  }

  private goBack(): void {
    if (this.choosing) return;
    this.choosing = true;
    audioManager.play('buttonmenu');
    this.cameras.main.fadeOut(350, 18, 15, 45);
    this.time.delayedCall(370, () => this.scene.start('MenuScene'));
  }

  private addFloatingHeart(index: number): void {
    const x = 35 + ((index * 83) % Math.max(850, GAME_WIDTH - 70));
    const y = 120 + ((index * 61) % 350);
    const heart = this.add.image(x, y, 'heart').setScale(0.14 + (index % 4) * 0.045).setAlpha(0.12 + (index % 3) * 0.08);
    this.tweens.add({ targets: heart, y: y - 32, alpha: 0.5, duration: 1700 + index * 70, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
