// Keep one video element per player slot in both layouts (never duplicate audio).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.createCameraLayout = factory;
})(typeof window !== 'undefined' ? window : globalThis, function createCameraLayout(doc) {
  const section = doc.getElementById('camera-section');
  const grid = doc.getElementById('camera-grid');
  const dock = doc.getElementById('camera-dock');
  const popup = doc.getElementById('camera-popup-content');
  const dialog = doc.getElementById('camera-dialog');
  const open = doc.getElementById('camera-popup-open');
  const close = doc.getElementById('camera-popup-close');
  const tiles = Array.from(grid.querySelectorAll('.camera-tile'));
  const streams = new Map(); // player ID -> Map(connection token, stream)
  let players = [];
  let self = null;

  tiles.forEach((tile) => {
    const video = tile.querySelector('video');
    video.addEventListener('click', () => { if (video.srcObject) video.play().catch(() => {}); });
  });
  function render() {
    section.hidden = !self;
    tiles.forEach((tile, index) => {
      const player = players.find((p) => p.number === index + 1);
      const candidates = player && streams.get(player.id);
      const stream = candidates && Array.from(candidates.values()).at(-1);
      const video = tile.querySelector('video');
      tile.querySelector('.camera-label').textContent = `P${index + 1}${player ? ` · ${player.name}` : ''}`;
      video.muted = !!player && player.id === self;
      tile.dataset.hasVideo = String(!!stream && stream.getVideoTracks().some((track) => track.readyState !== 'ended'));
      if (video.srcObject !== (stream || null)) {
        video.srcObject = stream || null;
        if (stream) video.play().catch(() => {});
      }
    });
  }
  function replay() {
    tiles.forEach((tile) => {
      const video = tile.querySelector('video');
      if (video.srcObject) video.play().catch(() => {});
    });
  }
  open.addEventListener('click', () => {
    popup.appendChild(grid);
    try { dialog.show(); open.disabled = true; replay(); }
    catch (_) { dock.appendChild(grid); replay(); }
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { dock.appendChild(grid); open.disabled = false; replay(); open.focus(); });
  doc.addEventListener('keydown', (event) => { if (event.key === 'Escape' && dialog.open) dialog.close(); });

  return {
    setPlayers(list, playerId) {
      players = list || [];
      self = playerId;
      const valid = new Set(players.map((p) => p.id));
      for (const id of streams.keys()) if (!valid.has(id)) streams.delete(id);
      if (!self && dialog.open) dialog.close();
      render();
    },
    setStream(id, token, stream) {
      if (!streams.has(id)) streams.set(id, new Map());
      streams.get(id).set(token, stream);
      render();
    },
    removeStream(id, token) {
      const connections = streams.get(id);
      if (connections) {
        connections.delete(token);
        if (!connections.size) streams.delete(id);
      }
      render();
    },
    clear() { streams.clear(); render(); },
  };
});
