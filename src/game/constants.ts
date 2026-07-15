// Usamos window.screen para obtener la proporción física real del dispositivo, evitando bugs con la barra del navegador
const getScreenRatio = () => {
  if (typeof window === 'undefined') return 16 / 9;
  const w = Math.max(window.screen.width, window.screen.height);
  const h = Math.min(window.screen.width, window.screen.height);
  return w / h;
};
export const GAME_HEIGHT = 540;
export const GAME_WIDTH = Math.max(960, Math.floor(GAME_HEIGHT * getScreenRatio()));
export const WORLD_WIDTH = 4200;
export const TOTAL_HEARTS = 5;
export const PLAYER_SPEED = 220;
export const PLAYER_JUMP_SPEED = -550;
export const GRAVITY_Y = 800;
export const COYOTE_TIME_MS = 120;
export const JUMP_BUFFER_MS = 140;

export const COLORS = {
  night: 0x150b24,
  navy: 0x271449,
  violet: 0x471d6b,
  purple: 0x7b2cbf,
  magenta: 0xc77dff,
  pink: 0xff99c8,
  hotPink: 0xff3f83,
  red: 0xe63968,
  cream: 0xfff0e5,
  gold: 0xffd166,
} as const;
