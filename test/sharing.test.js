const test = require('node:test');
const assert = require('node:assert/strict');
const qrcode = require('../public/vendor/qrcode.js');

test('a room invite can be encoded as a locally generated QR image', () => {
  const qr = qrcode(0, 'M');
  qr.addData('https://syntblockchain.github.io/candymates/mate');
  qr.make();
  assert.ok(qr.getModuleCount() > 0);
  assert.match(qr.createImgTag(4, 8), /^<img src="data:image\/gif;base64,/);
});
