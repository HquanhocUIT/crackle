# Root Routes

[Play the game](https://root-routes-crackle.vercel.app) · [Watch the English demo](https://root-routes-crackle.vercel.app/Root-Routes-Demo.mp4) · [Screenshots](media)

A tiny seedling has a limited supply of energy. Can you reach every drop of water with a single root?

![Dewdrop Meadow](media/meadow.png)

## Why roots?

Watering a plant gives you a good look at the leaves. What happens under the surface is harder to see. Root Routes turns the search for water into a spatial puzzle. Each garden asks players to plan around obstacles, compare routes and notice the cost of growing through compacted soil. Finishing a level reveals a short fact about plant biology. The single path and energy points are simplified game rules.

## Play

- Tap a highlighted square or use the arrow keys or WASD. Collect every blue drop before you run out of energy.
- Green tiles cost one energy. Amber tiles cost two. Rocks and previously visited tiles block the root.
- Press Q or E to rotate, Z to undo, H for a hint and R to reset. Select the garden name to switch levels.
- Find a perfect route in all six gardens. Personal bests are stored in this browser.
- Open Daily to play the same rotated or reflected puzzle as everyone else that day. Lower energy wins. The server keeps the ten best sets of initials in memory until the day changes at midnight UTC or the service restarts. The free server may take a moment to wake up.

## How it works

The browser renders the island with Three.js. Instancing groups repeated geometry for the tiles, vegetation and rocks. Pointer picking projects screen coordinates onto the board, with separate hit testing for the floating drops.

The hint solver searches from the current tip with iterative deepening. It prunes routes using the minimum Manhattan distance needed to visit the remaining drops in any order. The render loop and the HTTP service use the same movement and scoring rules. The server replays each submitted path before accepting a score.

## Run locally

Use Node.js 24. Run these commands from the repository root in two terminals.

```sh
npm --prefix FE ci
npm --prefix FE run dev
```

```sh
npm --prefix BE start
```

Open the Vite address. Its development proxy forwards `/api/daily` to port 8080. The backend uses the Node standard library and imports the shared puzzle module from `FE/game.js`.

```sh
npm --prefix BE test
npm --prefix FE run build
```

Vercel builds the frontend from the repository root. Render runs `node BE/server.js`. To use a different backend, set `VITE_API_URL` to its complete daily endpoint at build time. [API health](https://root-routes-crackle.onrender.com/health) · [Daily puzzle](https://root-routes-crackle.onrender.com/api/daily)

## Credits

- Original game layout, procedural 3D models, scenery, effects and implementation made with OpenAI Codex assistance.
- [Three.js](https://threejs.org/), [Vite](https://vite.dev/), [Node.js](https://nodejs.org/), [Lucide](https://lucide.dev/), [Fredoka](https://fontsource.org/fonts/fredoka) and [Nunito](https://fontsource.org/fonts/nunito).
- Gameplay capture with [Playwright](https://playwright.dev/). Synthetic English narration with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) via [kokoro-js](https://www.npmjs.com/package/kokoro-js), encoded with [FFmpeg](https://ffmpeg.org/).
- Plant facts adapted from Oregon State University Extension on [plant structures](https://extension.oregonstate.edu/catalog/em-9904-vegetative-plant-parts) and University of Minnesota Extension on [soil compaction](https://extension.umn.edu/natural-resources/conservation/agricultural-soil-and-water/soil-compaction), [watering](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/watering-houseplants) and [cover crops](https://extension.umn.edu/natural-resources/conservation/agricultural-soil-and-water/managing-ruts-to-prevent-soil-compaction-for-better-crops).
