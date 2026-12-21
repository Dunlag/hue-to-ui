'use strict';

const motion = document.getElementById('motion'), canvas = document.getElementById('globe'), ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches, yaw = -0.19, pitch = 0, phase = 0, drag = null;
let width = 0, height = 0, frame = 0, last = 0, assembly = 0, pausedByUser = false;

const glyphs = ".,:;=+*x%#&@";
const steps = 450, across = 34;
const strip = Array.from({length:steps}, (_, i) => {
  const t = i / steps * 2 * Math.PI;
  return [Math.sin(t), Math.cos(t), Math.sin(t/2), Math.cos(t/2), Math.sin(t*7)];
});
const scene = document.getElementById('scene');
let progress = 0;
function ease(start,end,value) {
  const x = Math.max(0,Math.min(1,(value-start)/(end-start)));
  return x*x*(3-2*x);
}
const swatch = new OffscreenCanvas(1,1).getContext('2d',{willReadFrequently:true});

let pointerX = 0, pointerY = 0, hoverX = 0, hoverY = 0;
let depthBuffer, tones, faces;
function draw() {
  if (!width || !height) return;
  const font = width < 550 ? 7.5 : 11;
  const sx = font * .59, sy = font * .93;
  const cols = Math.ceil(width / sx), rows = Math.ceil(height / sy);
  if (!depthBuffer || depthBuffer.length !== cols*rows) {
    depthBuffer = new Float32Array(cols*rows);
    tones = new Uint8Array(cols*rows);
    faces = new Uint8Array(cols*rows);
  }
  depthBuffer.fill(-Infinity);
  const unfold = Math.max(ease(.36,.96,progress),ease(0,1,assembly));
  const advance = ease(0,.67,progress);
  const steer = 1 - ease(0,.34,progress);
  const tilt = .75 + pitch + hoverY*steer + .50*advance;
  const spin = yaw + hoverX*steer + 1.49*advance;
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  const cb = Math.cos(spin), sb = Math.sin(spin);
  const angle = -.51 + .49*advance;
  const cc = Math.cos(angle), sc = Math.sin(angle);
  const scale = Math.min(width / 2.45, height / (width < 550 ? 1.87 : 2.28)) * (1 + .21*advance);
  const cx = width * .51, cy = height * (width < 550 ? .51 : .54);
  const wave = Math.sin(phase);
  for (const [sin,cos,halfSin,halfCos,ripple] of strip) {
    for (let j = 0; j <= across; j++) {
      const v = (j/across-.5) * (.91 + ripple * .11);
      const r = 1.01 + v * halfCos;
      const x = r*cos, y = r*sin, z = v*halfSin + .10*ripple*wave;
      const tx = x*cb + z*sb, tz = z*cb - x*sb;
      const ty = y*ca - tz*sa, zz = tz*ca + y*sa;
      const px = tx*cc - ty*sc, py = tx*sc + ty*cc;
      const perspective = scale * 3.8 / (3.8 - zz);
      const col = Math.round((cx + px*perspective) / sx);
      const row = Math.round((cy + py*perspective) / sy);
      if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
      const index = row*cols + col;
      if (depthBuffer[index] >= zz) continue;
      depthBuffer[index] = zz;
      // The strip normal changes sign across the Möbius seam.
      const nx = halfSin*cos, ny = halfSin*sin, nz = -halfCos;
      const ax = nx*cb + nz*sb, az = nz*cb - nx*sb;
      const ay = ny*ca - az*sa, an = az*ca + ny*sa;
      const light = (ax*cc-ay*sc)*-.4 + (ax*sc+ay*cc)*-.35 + an*.81;
      const band = j === 0 || j === across ? .2 : .08*Math.cos(j*.85+ripple*4);
      const shade = Math.min(.999, Math.max(.09,.27 + .50*Math.abs(light) + .21*zz + band));
      tones[index] = Math.floor(shade*glyphs.length);
      faces[index] = zz > .18 ? 1 : 0;
    }
  }
  ctx.clearRect(0,0,width,height);
  ctx.font = 'bold ' + font + 'px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const colors = ['#9dacff','#bec9ff','#ebedff','#faf5db','#faf5db','#e4fb7f'];
  const style = getComputedStyle(document.body);
  const liveArt = live || comparing;
  const channels = name => {
    swatch.clearRect(0,0,1,1);
    swatch.fillStyle = style.getPropertyValue(name);
    swatch.fillRect(0,0,1,1);
    return Array.from(swatch.getImageData(0,0,1,1).data).slice(0,3);
  };
  const bgChannels = liveArt ? channels('--live-bg') : null;
  const inks = liveArt ? ['--live-fg','--compare-fg'].map(channels) : [];
  const inkPalette = inks.map(ink => Array.from({length:glyphs.length},(_,tone) => {
    const mix = .4 + .6*tone/(glyphs.length-1);
    return 'rgb('+ink.map((c,index) => Math.round(bgChannels[index]+(c-bgChannels[index])*mix)).join(',')+')';
  }));
  const originX = canvas.getBoundingClientRect().left;
  const levels = [comparing && basePair ? Contrast.contrast(basePair.fg,bg) : ratio,
    Contrast.contrast(proposed || fg,bg)].map(value => .28 + .72*Math.log(value)/Math.log(21));
  let active;
  const buckets = [[],[]];
  for (let i=0;i<depthBuffer.length;i++) {
    if (depthBuffer[i] !== -Infinity) buckets[(i % cols) < cols/2 ? 0 : 1].push(i);
  }
  for (let band=0;band<2;band++) {
    const points = buckets[band];
    const bandCols = Math.floor(cols * .92);
    const bandRows = Math.max(1,Math.ceil(points.length / bandCols));
    for (let j=0;j<points.length;j++) {
      const i = points[j], tone = tones[i];
      const x = (i%cols)*sx, y = Math.floor(i/cols)*sy;
      const endX = width * .04 + (j%bandCols)*sx;
      const endY = height * (band ? .63 : .39) + (Math.floor(j/bandCols)-bandRows/2)*sy;
      const drawX = x+(endX-x)*unfold;
      const side = comparing && originX+drawX >= splitX ? 1 : 0;
      const color = liveArt ? inkPalette[side][tone] : (unfold > .72 ? colors[band ? 5 : 2] : colors[Math.floor(tone*3/glyphs.length) + faces[i]*3]);
      if (color !== active) ctx.fillStyle = active = color;
      ctx.fillText(glyphs[Math.round(tone*levels[side])],drawX,y+(endY-y)*unfold);
    }
  }
}
function resize() {
  const box = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio || 1, 2);
  width = box.width;
  height = box.height;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  layoutWipe();
  draw();
}
function readScroll() {
  const box = scene.getBoundingClientRect();
  const travel = Math.max(1,box.height - scene.firstElementChild.offsetHeight);
  progress = Math.max(0,Math.min(1,(dock.offsetHeight-box.top)/travel));
  scene.style.setProperty('--phase-label',ease(.77,1,progress));
}
function tick(time) {
  const elapsed = last ? Math.min((time-last)/1000,.05) : 0;
  last = time;
  if (!reduced.matches) readScroll();
  const box = canvas.getBoundingClientRect();
  if (box.bottom > dock.offsetHeight && box.top < innerHeight) {
    assembly = Math.max(0,assembly - elapsed/.65);
    if (!drag && progress < .02) {
      yaw += elapsed * .14;
      phase += elapsed * .7;
    }
    hoverX += (pointerX-hoverX)*.12;
    hoverY += (pointerY-hoverY)*.12;
    draw();
  }
  frame = requestAnimationFrame(tick);
}
function setPlaying(value) {
  playing = value;
  motion.textContent = playing ? 'Pausar' : 'Reanudar';
  motion.setAttribute('aria-label',motion.textContent + ' la cinta');
  cancelAnimationFrame(frame);
  last = 0;
  if (playing) frame = requestAnimationFrame(tick);
}
function rebuildAscii() {
  assembly = playing && !reduced.matches ? 1 : 0;
  draw();
}
motion.onclick = () => {
  pausedByUser = playing;
  setPlaying(!playing);
};
reduced.addEventListener('change', event => {
  if (event.matches) {
    progress = 0;
    assembly = 0;
    scene.style.setProperty('--phase-label',0);
    hoverX = hoverY = 0;
    draw();
  }
  setPlaying(!event.matches && !pausedByUser);
});
function rotate(dx,dy) {
  yaw += dx;
  pitch = Math.max(-1.3,Math.min(1.3,pitch+dy));
  draw();
}
canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  drag = {x:event.clientX,y:event.clientY};
});
canvas.addEventListener('pointermove', event => {
  if (!event.isPrimary) return;
  if (drag) {
    rotate((event.clientX-drag.x)*.012,(event.clientY-drag.y)*.009);
    drag = {x:event.clientX,y:event.clientY};
  } else if (playing && event.pointerType === 'mouse') {
    pointerX = (event.offsetX/width-.5)*.8;
    pointerY = (event.offsetY/height-.5)*.64;
  }
});
canvas.addEventListener('pointerleave', () => {pointerX = pointerY = 0;});
canvas.addEventListener('lostpointercapture', () => {drag = null;});
canvas.addEventListener('keydown', event => {
  const moves = {ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.13],ArrowDown:[0,.13]};
  if (!moves[event.key]) return;
  event.preventDefault();
  rotate(...moves[event.key]);
});

function startAscii() {
  resize();
  new ResizeObserver(resize).observe(canvas);
  setPlaying(playing);
}
