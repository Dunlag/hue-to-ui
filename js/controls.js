'use strict';

const {hex, contrast, suggestion} = Contrast;
const byId = id => document.getElementById(id);
const css = byId('css');
let fg = '#708538', bg = '#F0EDDE', ratio = 1, proposed = null, previous = null;

function refresh() {
  ratio = contrast(fg, bg);
  proposed = suggestion(fg, bg);
  byId('ratio').textContent = (Math.floor(ratio * 100 + 1e-10) / 100).toLocaleString('es-ES', {minimumFractionDigits:2}) + ':1';
  byId('meter').style.width = (ratio - 1) * 5 + '%';
  for (const [id, threshold] of [['aa',4.5],['aaLarge',3],['aaa',7],['aaaLarge',4.5]]) {
    const cell = byId(id), pass = ratio >= threshold;
    cell.dataset.pass = pass;
    cell.textContent = (pass ? '✓ ' : '× ') + threshold.toLocaleString('es-ES') + ':1';
    cell.setAttribute('aria-label', (pass ? 'Cumple ' : 'No cumple ') + threshold.toLocaleString('es-ES') + ' a 1');
  }
  byId('proposal').textContent = proposed ? proposed + ' · AA para texto normal' : 'AA para texto normal cumplido';
  byId('apply').disabled = !proposed;
  byId('current').style.cssText = 'color:'+fg+';background:'+bg;
  const comparison = proposed || previous;
  byId('alternate').hidden = !comparison;
  byId('alternate-label').textContent = proposed ? 'Sugerencia · ' + proposed : 'Antes · ' + previous;
  if (comparison) byId('suggested').style.cssText = 'color:'+comparison+';background:'+bg;
  css.value = '.componente {\n  color: ' + fg + ';\n  background-color: ' + bg + ';\n}';
  byId('copy-status').textContent = '';
  theme();
}
function read() {
  const next = ['fg','bg'].map(id => {
    const input = byId(id), value = hex(input.value);
    input.setAttribute('aria-invalid', String(!value));
    if (value) byId(id+'Pick').value = value;
    return value;
  });
  byId('hex-error').hidden = next.every(Boolean);
  if (!next.every(Boolean)) {
    byId('apply').disabled = true;
    return;
  }
  [fg,bg] = next;
  previous = basePair = null;
  live = true;
  refresh();
}
for (const id of ['fg','bg']) {
  byId(id).addEventListener('input', read);
  byId(id).addEventListener('blur', () => {
    const value = hex(byId(id).value);
    if (value) byId(id).value = value;
  });
  byId(id+'Pick').addEventListener('input', event => {
    byId(id).value = event.target.value.toUpperCase();
    read();
  });
}
byId('apply').onclick = () => {
  if (!proposed) return;
  previous = fg;
  basePair = {fg,bg};
  comparing = false;
  live = true;
  fg = proposed;
  byId('fg').value = fg;
  byId('fgPick').value = fg;
  refresh();
};
byId('copy').onclick = async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(css.value);
    copied = true;
  } catch {
    css.focus();
    css.select();
    copied = document.execCommand('copy');
  }
  byId('copy-status').textContent = copied ? 'CSS copiado' : 'CSS seleccionado. Pulsa Ctrl+C o ⌘C para copiar.';
};

const dock = byId('dock'), editor = byId('edit-pop'), slider = byId('split');
const wipeText = [...document.querySelectorAll('h1,#check-title,.statement p:first-child,.module h2')];
wipeText.forEach(el => el.dataset.wipe = '');
let live = false, comparing = false, basePair = null, splitX = 0, repaint = 0;
const original = {fg:'#708538',bg:'#F0EDDE'};
function toggleEditor(open, returnFocus = byId('edit')) {
  editor.hidden = !open;
  byId('edit').setAttribute('aria-expanded',String(open));
  if (open) byId('fg').focus({preventScroll:true});
  else if (editor.contains(document.activeElement)) returnFocus.focus({preventScroll:true});
}
byId('edit').onclick = () => toggleEditor(editor.hidden);
byId('edit-from-tool').onclick = () => toggleEditor(true);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !editor.hidden) toggleEditor(false);
});
function layoutWipe() {
  const view = document.documentElement.clientWidth;
  splitX = view * Number(slider.value)/100;
  document.documentElement.style.setProperty('--cut',splitX+'px');
  document.documentElement.style.setProperty('--dock',dock.offsetHeight+'px');
  wipeText.forEach(el => el.style.setProperty('--within',(splitX-el.getBoundingClientRect().left)+'px'));
  const percent = Number(slider.value);
  slider.setAttribute('aria-valuetext',percent+' % antes, '+(100-percent)+' % después');
  byId('split-value').textContent = percent+' %';
  byId('wipe').hidden = !comparing || percent === 0 || percent === 100;
}

vision.onchange = () => {
  setVision();
  theme();
};

function theme() {
  const after = basePair && basePair.bg === bg ? fg : (proposed || fg);
  const before = basePair && basePair.bg === bg ? basePair.fg : fg;
  if (after === before) comparing = false;
  byId('compare').disabled = after === before;
  byId('compare').setAttribute('aria-pressed',String(comparing));
  byId('split-tools').hidden = !comparing;
  document.body.classList.toggle('live',live || comparing);
  document.body.classList.toggle('compare',comparing);
  const protectedColors = contrast(before,bg) < 4.5 || contrast(after,bg) < 4.5;
  const uiFg = vision.value ? (simulatedLuminance(bg) >= .179 ? '#000000' : '#FFFFFF') : protectedColors ? (contrast('#000000',bg) >= 4.5 ? '#000000' : '#FFFFFF') : fg;
  const uiBg = !vision.value && protectedColors && contrast(uiFg,bg) < 4.5 ? (uiFg === '#000000' ? '#FFFFFF' : '#000000') : bg;
  const styles = document.body.style;
  for (const [name,color] of [['live-fg',comparing ? before : fg],['live-bg',bg],['compare-fg',after]]) styles.setProperty('--'+name,color);
  if (live || comparing) {
    styles.setProperty('--ui-fg',uiFg);
    styles.setProperty('--ui-bg',uiBg);
  } else {
    styles.removeProperty('--ui-fg');
    styles.removeProperty('--ui-bg');
  }
  styles.setProperty('--compare-left','var(--live-fg)');
  styles.setProperty('--compare-right','var(--compare-fg)');
  layoutWipe();
  cancelAnimationFrame(repaint);
  const until = performance.now() + (reduced.matches ? 0 : 240);
  function paint(time) {
    draw();
    if (time < until) repaint = requestAnimationFrame(paint);
  }
  repaint = requestAnimationFrame(paint);
}
byId('compare').onclick = () => {
  comparing = !comparing;
  theme();
};
slider.oninput = () => {layoutWipe();draw();};
byId('restore').onclick = () => {
  live = comparing = false;
  vision.value = '';
  setVision();
  basePair = previous = null;
  fg = original.fg; bg = original.bg;
  slider.value = 50;
  for (const [id,value] of [['fg',fg],['bg',bg]]) {
    byId(id).value = value;
    byId(id).setAttribute('aria-invalid','false');
    byId(id+'Pick').value = value;
  }
  byId('hex-error').hidden = true;
  refresh();
};
new ResizeObserver(layoutWipe).observe(dock);
addEventListener('resize',layoutWipe);

vision.value = '';
setVision();
refresh();
startAscii();
