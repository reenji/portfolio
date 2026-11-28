import assert from 'node:assert/strict';
import rosto from '../../src/data/rosto.json' with { type: 'json' };

// What the face canvas holds: how many pixels are drawn, and a fingerprint of the picture.
export const picture = (page) => page.evaluate(() => {
  const canvas = document.querySelector('[data-face-canvas]');
  const { width, height } = canvas;
  if (!width || !height) return { inked: 0, print: '' };
  const data = canvas.getContext('2d').getImageData(0, 0, width, height).data;
  let inked = 0;
  let print = 0;
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] > 0) inked += 1;
    print = (print * 31 + data[index]) % 1000000007;
  }
  return { inked, print: `${width}x${height}:${print}` };
});

// The colour of the face's drawn pixels, on average.
const ink = (page) => page.evaluate(() => {
  const canvas = document.querySelector('[data-face-canvas]');
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let count = 0;
  let sum = 0;
  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] < 100) continue;
    count += 1;
    sum += data[index] + data[index + 1] + data[index + 2];
  }
  return count ? sum / count / 3 : null;
});

// The dashed line from the eye to the cursor: its ends, and the eye frame's centre.
const line = (page) => page.evaluate(() => {
  const element = document.querySelector('svg.face-line line');
  const eye = document.querySelector('.face-eye').getBoundingClientRect();
  if (!element) return null;
  const style = getComputedStyle(element.ownerSVGElement);
  if (style.display === 'none' || style.visibility === 'hidden') return null;
  const at = (name) => Number(element.getAttribute(name));
  return { from: [at('x1'), at('y1')], to: [at('x2'), at('y2')], eye: [eye.left + eye.width / 2, eye.top + eye.height / 2], dashed: getComputedStyle(element).strokeDasharray !== 'none' };
});

// Whether the still face shows, and the page's script errors.
const fallback = async (open, desktop, url, init) => {
  const page = await open(desktop);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(init);
  await page.goto(url);
  await page.waitForTimeout(300);
  const still = await page.evaluate(() => {
    const image = document.querySelector('.face-still');
    return { shown: getComputedStyle(image).visibility === 'visible' && Number(getComputedStyle(image).opacity) === 1, drawn: document.querySelector('.face').classList.contains('is-drawn') };
  });
  return { ...still, errors };
};

// The face drawn in characters on its canvas, by the page script.
export default async function face({ base, open, desktop }) {
  const page = await open(desktop);
  await page.goto(`${base}/`);
  await page.waitForFunction(() => document.querySelector('.face')?.classList.contains('is-drawn'), null, { timeout: 3000 }).catch(() => {});
  assert.ok((await picture(page)).inked > 1000, 'The canvas draws the face after load');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.face-still')).visibility), 'hidden', 'Once drawn, the canvas replaces the still face');

  // A new size redraws the face at that size, sharp: as many canvas pixels as device pixels.
  const sized = () => page.evaluate(() => {
    const canvas = document.querySelector('[data-face-canvas]');
    return { width: canvas.width, expected: Math.round(canvas.clientWidth * devicePixelRatio) };
  });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForFunction(() => {
    const canvas = document.querySelector('[data-face-canvas]');
    return canvas.width === Math.round(canvas.clientWidth * devicePixelRatio);
  }, null, { timeout: 2000 }).catch(() => {});
  const after = await sized();
  assert.equal(after.width, after.expected, 'The face redraws at its new size after a resize');
  assert.ok((await picture(page)).inked > 300, 'The redrawn face is drawn');
  await page.setViewportSize(desktop.viewport);

  // The face breathes while it is seen, and stops drawing off screen and in a hidden tab.
  const changes = async (target) => {
    const before = (await picture(target)).print;
    await target.waitForTimeout(400);
    return (await picture(target)).print !== before;
  };
  await page.goto(`${base}/`);
  assert.ok(await changes(page), 'The face breathes while it is seen');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(100);
  assert.equal(await changes(page), false, 'The face stops drawing in a hidden tab');
  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await phone.goto(`${base}/`);
  await phone.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await phone.waitForTimeout(200);
  assert.equal(await changes(phone), false, 'The face stops drawing off screen');

  // With reduced motion the face is drawn once, still.
  const calm = await open({ ...desktop, reducedMotion: 'reduce' });
  await calm.goto(`${base}/`);
  await calm.waitForFunction(() => document.querySelector('.face').classList.contains('is-drawn'));
  assert.ok((await picture(calm)).inked > 1000, 'With reduced motion the face is drawn');
  assert.equal(await changes(calm), false, 'With reduced motion the face stays still');

  // A canvas that cannot draw (getContext gives null) leaves the still face, without an error.
  const blind = await fallback(open, desktop, `${base}/`, () => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  assert.deepEqual(blind, { shown: true, drawn: false, errors: [] }, 'Without a canvas the still face stays, with no error');

  // A face file without points (or a broken one) leaves the still face too.
  await page.route('**/*.js', async (route) => {
    const response = await route.fetch();
    // The bundle holds the face file as a minified object literal: points:[[…]]}.
    const body = (await response.text()).replace(/points:\[\[[^]*?\]\]\}/, 'points:[]}');
    await route.fulfill({ response, body });
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${base}/`);
  await page.waitForTimeout(300);
  assert.deepEqual([await page.evaluate(() => document.querySelector('.face').classList.contains('is-drawn')), errors], [false, []], 'Without points the still face stays, with no error');
  await page.unroute('**/*.js');

  // On the light theme the face is drawn in the dark ink, at load and after a switch, and the still
  // face is inverted so its light dots turn dark.
  await page.goto(`${base}/`);
  assert.ok((await ink(page)) > 200, 'On the dark theme the face is drawn light');
  await page.click('[data-theme-toggle]');
  await page.waitForTimeout(150);
  assert.ok((await ink(page)) < 80, 'After switching to the light theme the face is redrawn dark');
  await page.click('[data-theme-toggle]');
  const still = await fallback(open, desktop, `${base}/`, () => {
    localStorage.setItem('tema', 'claro');
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  const filter = await (async () => {
    const target = await open(desktop);
    await target.addInitScript(() => {
      localStorage.setItem('tema', 'claro');
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await target.goto(`${base}/`);
    return target.evaluate(() => getComputedStyle(document.querySelector('.face-still')).filter);
  })();
  assert.deepEqual([still.shown, filter], [true, 'invert(1)'], 'On the light theme the still face is inverted');

  // A phone draws every other point: half the work, on a face a third the size.
  const characters = async (options) => {
    const target = await open({ ...options, reducedMotion: 'reduce' });
    await target.addInitScript(() => {
      window.drawnCharacters = 0;
      const fill = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function count(...args) {
        window.drawnCharacters += 1;
        return fill.apply(this, args);
      };
    });
    await target.goto(`${base}/`);
    await target.waitForFunction(() => document.querySelector('.face').classList.contains('is-drawn'));
    return target.evaluate(() => window.drawnCharacters);
  };
  const wide = await characters(desktop);
  const small = await characters({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  assert.ok(small <= wide / 2 + 1 && small > 0, `A phone draws fewer points (${small} of ${wide})`);

  // The eye frame sits over the eye of the drawn face, at any size of it, with a mark at each corner.
  for (const [label, viewport] of [['1440', desktop.viewport], ['1024', { width: 1024, height: 768 }]]) {
    await page.setViewportSize(viewport);
    await page.goto(`${base}/`);
    const frame = await page.evaluate(() => {
      const stage = document.querySelector('[data-face-canvas]').getBoundingClientRect();
      const box = document.querySelector('.face-eye').getBoundingClientRect();
      return { x: (box.left + box.width / 2 - stage.left) / stage.width, y: (box.top + box.height / 2 - stage.top) / stage.height, size: box.width / stage.width, corners: document.querySelectorAll('.face-hud .face-corner').length };
    });
    assert.ok(Math.abs(frame.x - rosto.eye.x) < 0.01 && Math.abs(frame.y - rosto.eye.y) < 0.01, `The eye frame is over the eye at ${label} px`);
    assert.ok(Math.abs(frame.size - rosto.eye.r * 2) < 0.01, `The eye frame scales with the face at ${label} px`);
    assert.equal(frame.corners, 4, `The eye frame has its four corner marks at ${label} px`);
  }
  await page.setViewportSize(desktop.viewport);

  // Beside the eye, readouts follow the cursor: its place in the window, from 0 to 1.
  await page.goto(`${base}/`);
  const readouts = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.face-hud [data-readout]')].map((item) => [item.dataset.readout, item.textContent.trim()])));
  await page.mouse.move(360, 450);
  await page.waitForTimeout(100);
  assert.deepEqual(await readouts(), { x: '0.25', y: '0.50' }, 'The readouts give the cursor at a quarter across and halfway down');
  await page.mouse.move(1080, 90);
  await page.waitForTimeout(100);
  assert.deepEqual(await readouts(), { x: '0.75', y: '0.10' }, 'The readouts follow the cursor');

  // On the desk a dashed line runs from the eye to the cursor.
  await page.goto(`${base}/`);
  await page.mouse.move(400, 600);
  await page.waitForTimeout(100);
  const drawn = await line(page);
  assert.ok(drawn, 'A line runs from the eye to the cursor');
  assert.ok(drawn.dashed && Math.hypot(drawn.to[0] - 400, drawn.to[1] - 600) < 2 && Math.hypot(drawn.from[0] - drawn.eye[0], drawn.from[1] - drawn.eye[1]) < 2, 'The dashed line joins the eye and the cursor');

  // No line on a touch screen, where there is no cursor to point at, nor with reduced motion.
  for (const [label, options] of [['a touch screen', { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true }], ['reduced motion', { ...desktop, reducedMotion: 'reduce' }]]) {
    const target = await open(options);
    await target.goto(`${base}/`);
    await target.mouse.move(400, 500);
    await target.waitForTimeout(100);
    assert.equal(await line(target), null, `No line on ${label}`);
  }

  // face:state tells the rest of the desk what the eye is doing: tracking while the cursor moves,
  // still 3 s after it stops.
  await page.goto(`${base}/`);
  await page.evaluate(() => {
    window.faceStates = [];
    document.addEventListener('face:state', (event) => window.faceStates.push(event.detail.state));
  });
  await page.mouse.move(300, 600);
  await page.mouse.move(320, 620);
  await page.waitForTimeout(3300);
  assert.deepEqual(await page.evaluate(() => window.faceStates), ['tracking', 'still'], 'The eye tracks the moving cursor, then goes still after 3 s');

  // The eye frame blinks when the cursor enters it.
  await page.goto(`${base}/`);
  await page.evaluate(() => {
    window.faceStates = [];
    document.addEventListener('face:state', (event) => window.faceStates.push(event.detail.state));
  });
  const centre = await page.evaluate(() => {
    const box = document.querySelector('.face-eye').getBoundingClientRect();
    return [box.left + box.width / 2, box.top + box.height / 2];
  });
  await page.mouse.move(centre[0] - 200, centre[1]);
  await page.mouse.move(centre[0], centre[1], { steps: 4 });
  const blinked = await page.waitForFunction(() => document.querySelector('.face-hud').classList.contains('is-blinking'), null, { timeout: 1000 }).then(() => true, () => false);
  assert.ok(blinked && (await page.evaluate(() => window.faceStates.includes('blinking'))), 'The eye frame blinks when the cursor enters it');

  // The breathing is cheap: no style reads while it runs, and no drawing while the opening covers
  // the face.
  const quiet = await open(desktop);
  await quiet.addInitScript(() => {
    window.styleReads = 0;
    const read = window.getComputedStyle;
    window.getComputedStyle = function counted(...args) {
      window.styleReads += 1;
      return read.apply(this, args);
    };
  });
  await quiet.goto(`${base}/`);
  await quiet.waitForTimeout(500);
  const before = await quiet.evaluate(() => window.styleReads);
  await quiet.waitForTimeout(600);
  assert.ok((await quiet.evaluate(() => window.styleReads)) - before <= 1, 'The breathing face reads no styles frame after frame');
  const covered = await open(desktop, { intro: true });
  await covered.goto(`${base}/`);
  await covered.waitForTimeout(300);
  assert.equal(await changes(covered), false, 'The face does not draw while the opening covers it');
}
