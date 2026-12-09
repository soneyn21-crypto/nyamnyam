/* 04 아트 총괄 art-r1 연결 (web-claude): 등급별 케이크 받침 9종. 그림이 늦게 오면 기존 받침 그대로. */
(function (root) {
  'use strict';
  if (root.NyamArtR1 || typeof pedDraw !== 'function') return;
  const api = root.NyamArtR1 = { version: 'art-r1-1' };
  const ped = [];
  for (let g = 0; g <= 8; g++) { const im = new Image(); im.decoding = 'async'; im.src = 'art/pedestal_g' + g + '.webp'; ped[g] = im; }
  const orig = pedDraw;
  pedDraw = function (g, hue, x, y) {
    const im = ped[Math.max(0, Math.min(8, g | 0))];
    if (!im || !im.complete || !im.naturalWidth) return orig.apply(this, arguments);
    const s = g >= 5 ? 58 : 52;
    cx.drawImage(im, x - s / 2, y + 28 - s * .6, s, s);
  };
  api.installed = true;
})(window);
