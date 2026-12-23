import { initAudio, toggleMute } from './audio';
import { Game } from './game';
import { T, lang } from './i18n';
import { UI } from './ui';
import { World } from './world';

document.documentElement.lang = lang;
document.getElementById('view')!.setAttribute('aria-label', T.viewLabel);

const world = new World(document.getElementById('view') as HTMLCanvasElement);
const ui = new UI();
const game = new Game(world, ui);

const muteBtn = document.getElementById('mute')!;
const mute = () => ui.mute(toggleMute());
ui.mute(false);
muteBtn.addEventListener('click', () => {
  mute();
  muteBtn.blur();
});
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'm' && !e.repeat) mute();
});
// przeglądarka pozwala na dźwięk dopiero po geście użytkownika
for (const ev of ['pointerdown', 'touchend', 'click']) addEventListener(ev, initAudio);
addEventListener('keydown', initAudio);

let time = 0;
function tick(dt: number): void {
  time += dt;
  game.update(dt);
  ui.update(dt);
  world.update(dt, time);
}
let last = performance.now();
function frame(now: number): void {
  tick(Math.min(0.05, (now - last) / 1000));
  last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void game.run();

if (import.meta.env.DEV) Object.assign(window, { __dev: { game, ui, world, tick } });
