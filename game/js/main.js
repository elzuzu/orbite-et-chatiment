'use strict';
async function startGame(mode, long) {
  G.ended = false; G.s = newState(); G.s.inv = ['tel']; G.s.mode = mode || 'c'; G.s.long = long ? 1 : 0; G.started = true; G.held = null; UI.inv(); G.busy = true; UI.busy(true);
  try { await recit(); } catch (e) { console.error(e); G.plan = null; UI.show(true); }
  try { await go('vide'); } catch (e) { console.error(e); } G.busy = false; G.skip = false; UI.busy(false); UI.sentence(); autosave();
}
if (!HEADLESS) addEventListener('DOMContentLoaded', () => {
  const o = LS.get('opts'); if (o) Object.assign(G.opts, o);
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, audioStart, { capture: true });
  UI.init(); UI.show(false); UI.title(true); music('titre');
  loadAll(['title', ...HEROIMGS.flatMap(sheetNames), ...sheetNames('hero_float')]).then(() => filmHeros(1));
});
if (typeof globalThis !== 'undefined') Object.assign(globalThis, { startGame, go, perform, perform2, has, give, lose, choose, D, HERO: G.hero });
