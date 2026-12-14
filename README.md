# Museum of Us

A collection of our art, our things, and what we have learned.
Created by Diya Shah, Chinasa, Nike, Angel Rivera, and Brooke Schiano-Gonzalez.
Professor Shana L. Redmond · Teaching Assistant Ateeyah Abdul-Wasi

A walk-through 3D museum. Plain static files: no build step, no server code.

## Files

```
index.html            the museum (entry file — must be at the top of the repository)
data/exhibits.js      ALL text, captions, sources, music, and file names — edit this
assets/images/        artwork/, photovoice/, objects/ (Artifacts), columbia-window.jpg
assets/videos/        objects/diya-object-video.mp4 (plays on the projection screen in Artifacts)
css/style.css         colors and fonts of the cover and pop-up panels
js/                   museum code (world.js has the wall colors at the top)
vendor/three/         three.js 3D library (MIT license)
fonts/                EB Garamond, Inter, Sedgwick Ave Display, Bungee (SIL Open Font License)
```

## Editing

- **Text:** open `data/exhibits.js` and change the words between the backticks. Empty fields are simply not shown.
- **Add a photo or artwork:** put the image in `assets/images/...`, then copy an exhibit block in `data/exhibits.js` and change its `image`.
- **Add a video to an artifact:** put an `.mp4` in `assets/videos/objects/` and add `video: "assets/videos/objects/NAME.mp4",` to that artifact. It plays on a projection screen beside its plinth.
- **Graffiti mural ("Inspired by CSER")**: drawn in `js/textures.js` → `graffitiCanvas()`; placed by `buildMural()` in `js/world.js`.
- **Wall colors:** top of `js/world.js` (`WALL_COLORS`).
- Keep file names lowercase and paths without a leading `/`.

## Controls

Enter the Museum, then WASD or arrow keys to walk, mouse to look, Space or click to view the glowing exhibit, Esc to pause.
On the projection screen: Space or click plays the video, then turns the sound on and off.
