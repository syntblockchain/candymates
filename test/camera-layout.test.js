const test = require('node:test');
const assert = require('node:assert/strict');
const createCameraLayout = require('../public/camera-layout.js');

function element() {
  const handlers = {};
  return {
    dataset: {}, children: [], srcObject: null, muted: false, open: false,
    addEventListener(name, fn) { (handlers[name] ||= []).push(fn); },
    fire(name, event = {}) { (handlers[name] || []).forEach((fn) => fn(event)); },
    appendChild(child) { this.children.push(child); child.parent = this; },
    play() { return Promise.resolve(); }, focus() {},
    show() { this.open = true; }, close() { this.open = false; this.fire('close'); },
  };
}
function setup() {
  const ids = {};
  for (const id of ['camera-section', 'camera-grid', 'camera-dock', 'camera-popup-content', 'camera-dialog', 'camera-popup-open', 'camera-popup-close']) ids[id] = element();
  const tiles = Array.from({ length: 4 }, () => {
    const tile = element(), video = element(), label = element();
    tile.querySelector = (selector) => selector === 'video' ? video : label;
    tile.video = video; tile.label = label;
    return tile;
  });
  ids['camera-grid'].querySelectorAll = () => tiles;
  const doc = element(); doc.getElementById = (id) => ids[id];
  return { doc, ids, tiles, layout: createCameraLayout(doc) };
}
const stream = (video = true) => ({ getVideoTracks: () => video ? [{ readyState: 'live' }] : [] });

test('camera slots stay mapped to player number and local video is muted', () => {
  const { layout, tiles, ids } = setup();
  layout.setPlayers([{ id: 'a', name: 'MINTY', number: 2 }, { id: 'b', name: 'MOCHI', number: 4 }], 'a');
  const local = stream(), remote = stream();
  layout.setStream('a', 'local', local); layout.setStream('b', 'call', remote);
  assert.equal(ids['camera-section'].hidden, false);
  assert.equal(tiles[1].video.srcObject, local); assert.equal(tiles[1].video.muted, true);
  assert.equal(tiles[3].video.srcObject, remote); assert.equal(tiles[3].video.muted, false);
  assert.equal(tiles[1].label.textContent, 'P2 · MINTY');
  layout.setPlayers([{ id: 'a', name: 'MINTY', number: 2 }], 'a');
  assert.equal(tiles[3].video.srcObject, null);
  layout.setPlayers([], null); assert.equal(ids['camera-section'].hidden, true);
});

test('duplicate calls and popup changes preserve streams without duplicate video', () => {
  const { layout, tiles, ids, doc } = setup();
  layout.setPlayers([{ id: 'p', name: 'BERRY', number: 1 }], 'self');
  const first = stream(), second = stream(false);
  layout.setStream('p', 'first', first); layout.setStream('p', 'second', second);
  assert.equal(tiles[0].video.srcObject, second);
  assert.equal(tiles[0].dataset.hasVideo, 'false');
  layout.removeStream('p', 'first'); assert.equal(tiles[0].video.srcObject, second);
  ids['camera-popup-open'].fire('click');
  assert.equal(ids['camera-grid'].parent, ids['camera-popup-content']);
  assert.equal(ids['camera-dialog'].open, true);
  assert.equal(tiles[0].video.srcObject, second);
  doc.fire('keydown', { key: 'Escape' });
  assert.equal(ids['camera-grid'].parent, ids['camera-dock']);
  assert.equal(tiles[0].video.srcObject, second);
  layout.removeStream('p', 'second'); assert.equal(tiles[0].video.srcObject, null);
});
