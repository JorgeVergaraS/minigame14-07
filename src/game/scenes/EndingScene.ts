import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { addSoundButton } from '../ui/addSoundButton';

interface PhotoManifest { photos: string[]; }

export class EndingScene extends Phaser.Scene {
  private gallery?: Phaser.GameObjects.Container;

  constructor() { super('EndingScene'); }

  create(): void {
    try { localStorage.setItem('romantic-completed', 'true'); } catch { console.warn('No se pudo guardar progreso.'); }
    audioManager.play('ending', 0.65);
    this.cameras.main.setBackgroundColor(COLORS.night);
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'memory-06').setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    // Overlay más transparente para dejar ver el fondo
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, COLORS.night, 0.25);
    this.createFloatingHearts();

    // Panel translúcido
    this.add.rectangle(GAME_WIDTH / 2, 258, 780, 410, 0x241b4d, 0.65).setStrokeStyle(5, COLORS.pink);
    this.add.rectangle(GAME_WIDTH / 2, 258, 748, 378, 0x30255f, 0.35).setStrokeStyle(2, COLORS.gold);
    this.add.text(GAME_WIDTH / 2, 88, 'Feliz cumple mes numero 29, mi amoshito ❤️', {
      fontFamily: 'monospace', fontStyle: 'bold', fontSize: '31px', color: '#ffce63', align: 'center',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 213,
      'Gracias por compartir conmigo cada momento, cada aventura y cada etapa.\n\nEste pequeño juego es solo una forma de recordarte cuánto significas para mí.\nTe amo y quiero seguir avanzando contigo en todos los niveles que nos quedan.', {
      fontFamily: 'monospace', fontSize: '19px', lineSpacing: 8, color: '#fff0e5', align: 'center', wordWrap: { width: 680 },
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 351, 'Con amor, tu jugador número uno.', {
      fontFamily: 'monospace', fontStyle: 'italic', fontSize: '18px', color: '#ffd4e4',
    }).setOrigin(0.5);

    this.makeButton(328, 438, 'JUGAR OTRA VEZ', () => this.scene.start('MenuScene'));
    this.makeButton(632, 438, 'VER RECUERDOS', () => { void this.openGallery(); });

    // Créditos
    this.add.text(GAME_WIDTH / 2, 495, 'Te amo mi kindalita ❤️', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '18px', color: '#ff3f83' }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 520, 'Juego creado por Yoryo tu novio', { fontFamily: 'monospace', fontSize: '14px', color: '#bca9df' }).setOrigin(0.5);

    addSoundButton(this);
    this.cameras.main.fadeIn(800, 18, 15, 45);
  }

  private makeButton(x: number, y: number, label: string, action: () => void): void {
    const image = this.add.image(x, y, 'button').setScale(0.88).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '17px', color: '#fff0e5' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const handler = (): void => {
      audioManager.play('buttonmenu');
      action();
    };
    image.on('pointerover', () => image.setScale(0.93)).on('pointerout', () => image.setScale(0.88)).on('pointerdown', handler);
    text.on('pointerdown', handler);
  }

  private createFloatingHearts(): void {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = reduceMotion ? 5 : 18;
    for (let i = 0; i < count; i += 1) {
      const heart = this.add.image(40 + ((i * 83) % 880), 40 + ((i * 67) % 460), 'heart').setScale(0.16 + (i % 4) * 0.05).setAlpha(0.12 + (i % 3) * 0.08);
      if (!reduceMotion) this.tweens.add({ targets: heart, y: heart.y - 45, alpha: 0.55, duration: 1400 + i * 70, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  private async openGallery(): Promise<void> {
    if (this.gallery) return;
    let manifest: PhotoManifest = { photos: [] };
    try {
      const response = await fetch('/assets/photos/manifest.json');
      if (response.ok) manifest = await response.json() as PhotoManifest;
    } catch { /* La galería vacía es un estado válido. */ }
    if (!Array.isArray(manifest.photos) || manifest.photos.length === 0) {
      this.showGalleryPanel('Próximamente agregaremos\nnuestros recuerdos favoritos.');
      return;
    }
    this.showPhotos(manifest.photos);
  }

  private showPhotos(paths: string[]): void {
    let queued = 0;
    paths.forEach((path, index) => {
      const key = `gallery-photo-${index}`;
      if (!this.textures.exists(key)) {
        this.load.image(key, path);
        queued += 1;
      }
    });
    const render = (): void => {
      const available = paths.map((_path, index) => `gallery-photo-${index}`).filter((key) => this.textures.exists(key));
      if (available.length === 0) {
        this.showGalleryPanel('No pudimos abrir las fotos.\nRevisa las rutas del manifiesto.');
        return;
      }
      let index = 0;
      const shade = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x09071b, 0.88).setInteractive({ useHandCursor: true }).setDepth(399);
      const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 760, 470, 0x30255f, 1).setStrokeStyle(6, COLORS.pink);
      const photo = this.add.image(GAME_WIDTH / 2, 260, available[index] ?? '__MISSING').setDisplaySize(600, 340);
      const fitPhoto = (): void => {
        const texture = photo.texture.getSourceImage() as HTMLImageElement;
        const scale = Math.min(600 / texture.width, 340 / texture.height);
        photo.setDisplaySize(texture.width * scale, texture.height * scale);
      };
      fitPhoto();
      const count = this.add.text(GAME_WIDTH / 2, 468, `1 / ${available.length}`, { fontFamily: 'monospace', fontSize: '18px', color: '#fff0e5' }).setOrigin(0.5);
      const previous = this.add.text(172, 260, '◀', { fontFamily: 'monospace', fontSize: '44px', color: '#ffce63' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      const next = this.add.text(788, 260, '▶', { fontFamily: 'monospace', fontSize: '44px', color: '#ffce63' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      const close = this.add.text(824, 72, '×', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '32px', color: '#fff0e5' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      const change = (direction: number): void => {
        index = Phaser.Math.Wrap(index + direction, 0, available.length);
        photo.setTexture(available[index] ?? available[0] ?? '__MISSING');
        fitPhoto();
        count.setText(`${index + 1} / ${available.length}`);
      };
      this.gallery = this.add.container(0, 0, [panel, photo, count, previous, next, close]).setDepth(400);
      previous.on('pointerdown', () => change(-1));
      next.on('pointerdown', () => change(1));

      const closeGallery = (): void => { shade.destroy(); this.gallery?.destroy(true); this.gallery = undefined; };
      close.on('pointerdown', closeGallery);
      shade.on('pointerdown', closeGallery);
    };
    if (queued === 0) render();
    else if (this.load.isLoading()) this.load.once(Phaser.Loader.Events.COMPLETE, render);
    else {
      this.load.once(Phaser.Loader.Events.COMPLETE, render);
      this.load.start();
    }
  }

  private showGalleryPanel(message: string): void {
    const shade = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x09071b, 0.8).setInteractive({ useHandCursor: true }).setDepth(399);
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 620, 270, 0x30255f, 1).setStrokeStyle(6, COLORS.pink);
    const text = this.add.text(GAME_WIDTH / 2, 245, message, { fontFamily: 'monospace', fontSize: '22px', color: '#fff0e5', align: 'center', lineSpacing: 8 }).setOrigin(0.5);
    const closeText = this.add.text(GAME_WIDTH / 2, 355, 'CERRAR', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '20px', color: '#fff0e5', backgroundColor: '#ff3f83', padding: { x: 28, y: 12 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.gallery = this.add.container(0, 0, [panel, text, closeText]).setDepth(400);
    const closeGallery = (): void => { shade.destroy(); this.gallery?.destroy(true); this.gallery = undefined; };
    closeText.on('pointerdown', closeGallery);
    shade.on('pointerdown', closeGallery);
  }
}
