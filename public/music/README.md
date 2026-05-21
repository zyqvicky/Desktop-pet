# Music

Drop `.mp3` files here, then register them in [src/lib/musicTracks.js](../../src/lib/musicTracks.js).

Each entry:
```js
{ src: '/music/your-file.mp3', title: '曲名' }
```

Filenames are served from `/music/<filename>` because Vite serves `public/` at the web root.
