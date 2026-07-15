# Our Story: 8 Bits of Love

A romantic 2D pixel-art minigame built with Phaser 3, strict TypeScript, and Vite. Explore a museum, collect five hearts with special memories, and reach the final reunion scene.

The game is a static web application. It does not require a backend or a database and is designed to work on both desktop and mobile browsers.

## Features

- Side-scrolling pixel-art museum level
- Five collectible hearts with personalized memories
- Keyboard and transparent touch controls
- Walking, jumping, crouching, and heart-pose animations
- Animated romantic reunion and ending scenes
- Music and sound controls
- Responsive landscape layout for mobile devices

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- A modern web browser

## Installation

Clone the repository and install the dependencies:

```bash
git clone https://github.com/JorgeVergaraS/minigame14-07.git
cd minigame14-07
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will display the local address in the terminal. The development server also listens on the local network, allowing the game to be tested on a phone connected to the same Wi-Fi network.

## Available Commands

```bash
npm run dev      # Start the development server
npm run build    # Type-check and create the production build
npm run preview  # Preview the production build
npm run lint     # Run ESLint
npm run test     # Run the automated tests
```

The production build is generated in the `dist/` directory.

## Controls

### Keyboard

- Move left: `Left Arrow` or `A`
- Move right: `Right Arrow` or `D`
- Jump: `Up Arrow`, `W`, or `Space`
- Crouch: `Down Arrow` or `S`
- Heart pose: `H`
- Continue messages: `Enter`
- Pause or close: `Escape`

### Mobile

Use the transparent on-screen buttons to move left or right, jump, crouch, and activate the heart pose.

## Project Structure

```text
public/assets/
  audio/          Music and sound effects
  backgrounds/    Museum and sunset backgrounds
  characters/     Character sprite sheets
  memories/       Pixel-art memory images
  sprites/        Interface and collectible sprites

src/game/
  audio/          Audio manager
  data/           Romantic messages
  objects/        Player, collectibles, and mobile controls
  scenes/         Boot, menu, game, reunion, and ending scenes
  ui/             Shared interface elements

src/styles/       Responsive page styles
```

## Character Sprite Sheets

The character sprite sheets are located at:

```text
public/assets/characters/novia-spritesheet.png
public/assets/characters/novio-spritesheet.png
```

Each sheet uses 128 x 128 pixel frames arranged in an 8-column by 4-row grid.

## Customization

- Romantic heart messages: `src/game/data/romanticMessages.ts`
- Ending letter and layout: `src/game/scenes/EndingScene.ts`
- Player speed, jump strength, and physics values: `src/game/constants.ts`
- Platforms and collectible positions: `src/game/scenes/GameScene.ts`
- Colors and visual styles: `src/game/constants.ts` and `src/styles/main.css`

## Deployment

### Vercel

Import this repository into Vercel. Vercel should detect Vite automatically. If manual configuration is required, use:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

### Other Static Hosts

Run `npm run build` and deploy the generated `dist/` directory to any static hosting provider.

## Technology

- Phaser 3
- TypeScript
- Vite
- Vitest
- ESLint

Made with love, memories, and pixels.
