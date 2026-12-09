/* T008: viewport-fit dialogs and normal-entry menu scope for the fruitless test beta.
 * Load after home/fruitless/brand/adaptive modules. Does not change gameplay,
 * saves, rewards, existing explicit daily entry, or home/button artwork.
 */
(function (root) {
  'use strict';
  if (root.NyamModalEntryBeta) return;
  const cfg = root.NYAM_MODAL_ENTRY_BETA || {};
  const api = root.NyamModalEntryBeta = { version: 'modal-entry-beta-r1', installed: false, reason: 'disabled', normalMenusFiltered: 0 };
  if (cfg.enabled !== true) return;
  if (typeof BUILD_CFG === 'undefined' || BUILD_CFG.kind !== 'test' ||
      typeof NSX !== 'string' || NSX !== cfg.expectedSaveNamespace ||
      !root.NyamFruitlessBeta || !root.NyamFruitlessBeta.installed ||
      typeof startPanel !== 'function') {
    api.reason = 'matching-fruitless-test-build-required'; return;
  }
  const overlay = document.getElementById('ov');
  if (!overlay) { api.reason = 'overlay-missing'; return; }

  // The existing body.big rule zooms the entire panel. Cap its unzoomed size
  // against the usable viewport so enlarged text still scrolls inside the panel.
  const style = document.createElement('style');
  style.id = 'nyam-modal-entry-style';
  style.textContent = `
#ov.nyam-modal-fit {
  --nyam-dialog-scale:1;
  padding-left:max(14px, env(safe-area-inset-left, 0px));
  padding-right:max(14px, env(safe-area-inset-right, 0px));
}
body.big #ov.nyam-modal-fit { --nyam-dialog-scale:1.1; }
#ov.nyam-modal-fit > .pn {
  min-height:0;
  max-width:calc((100vw - max(14px, env(safe-area-inset-left, 0px)) - max(14px, env(safe-area-inset-right, 0px))) / var(--nyam-dialog-scale));
  max-height:calc((100vh - max(14px, env(safe-area-inset-top, 0px)) - max(14px, env(safe-area-inset-bottom, 0px))) / var(--nyam-dialog-scale));
  max-height:calc((100dvh - max(14px, env(safe-area-inset-top, 0px)) - max(14px, env(safe-area-inset-bottom, 0px))) / var(--nyam-dialog-scale));
  overflow-y:auto;
  overscroll-behavior-y:contain;
  scroll-padding-block:12px;
  touch-action:pan-y;
}
#ov.nyam-modal-fit > .pn > .xb { top:0; }
@media (orientation:landscape) and (max-height:500px) {
  #ov.nyam-modal-fit > .pn.nyam-brand-welcome {
    display:grid;
    grid-template-columns:96px minmax(0,1fr);
    gap:8px 16px;
    width:min(620px,100%);
    padding:16px !important;
    text-align:left;
    align-content:start;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > .xb {
    position:sticky; grid-column:2; grid-row:1;
    justify-self:end; align-self:start; top:0;
    margin:0 !important; float:none;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > h2 {
    grid-column:2; grid-row:1; justify-self:start;
    max-width:calc(100% - 52px); margin:0 !important;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > #big {
    grid-column:1; grid-row:1 / span 3;
    width:96px !important; margin:0 !important; align-self:center;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > #big img {
    width:96px !important; height:96px !important;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > p {
    grid-column:2; margin:0 !important;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > #fw_go,
  #ov.nyam-modal-fit > .nyam-brand-welcome > #fw_how {
    grid-column:1 / -1; width:100%; margin:0;
    min-height:44px; padding:8px 16px !important;
  }
  #ov.nyam-modal-fit > .nyam-brand-welcome > br { display:none; }
}
`;
  document.head.appendChild(style);
  overlay.classList.add('nyam-modal-fit');

  const originalStartPanel = startPanel;
  startPanel = function (force) {
    const previous = overlay.querySelector('.pn');
    const normalEntry = force !== true && root.NyamFruitlessBeta.newRunsEnabled;
    const result = originalStartPanel.apply(this, arguments);
    // Only remove the daily offer from a freshly created normal-start chooser.
    // Its normal map buttons keep their original nodes and bound handlers.
    // Explicit daily entry (force === true), old runs and disabled-beta paths stay intact.
    const panel = overlay.querySelector('.pn');
    if (normalEntry && panel && panel !== previous) {
      const daily = panel.querySelector('#dly');
      const row = daily && daily.closest('.row');
      if (row && row.parentNode === panel) { row.remove(); api.normalMenusFiltered++; }
    }
    return result;
  };
  api.installed = true; api.reason = 'ready';
})(typeof window !== 'undefined' ? window : globalThis);
