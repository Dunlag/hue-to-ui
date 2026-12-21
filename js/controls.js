'use strict';

const {hex, contrast, uses, suggestion} = Contrast;
const byId = id => document.getElementById(id);
const css = byId('css');
const original = {fg:'#708538',bg:'#F0EDDE'};
let {fg,bg} = original;
let ratio = 1, proposed = null, previous = null;

function refresh() {
  ratio = contrast(fg, bg);
  proposed = suggestion(fg, bg);
  const pass = uses(ratio);
  const formatted = (Math.floor(ratio * 100) / 100).toLocaleString('es-ES', {minimumFractionDigits:2});
  byId('ratio').textContent = formatted + ':1';
  byId('verdict').textContent = pass.aaa ? 'Alcanza AAA tanto para texto normal como grande.'
    : pass.aa ? 'Alcanza AA para texto normal y AAA para texto grande. Falta contraste para AAA en texto normal.'
    : pass.aaLarge ? 'Alcanza AA para texto grande. Falta contraste para texto normal.'
    : 'Falta contraste para alcanzar AA, incluso en texto grande.';
  const scale = byId('scale');
  scale.setAttribute('aria-valuenow',ratio);
  scale.setAttribute('aria-valuetext',formatted + ' a 1 en una escala de 1 a 21');
  scale.style.setProperty('--reading',(ratio - 1) * 5 + '%');
  for (const [id, threshold] of [['aa',4.5],['aaLarge',3],['aaa',7],['aaaLarge',4.5]]) {
    const cell = byId(id);
    cell.dataset.pass = pass[id];
    cell.textContent = (pass[id] ? 'Sí · ' : 'No · ') + threshold.toLocaleString('es-ES') + ':1';
  }
  byId('non-text').textContent = (pass.nonText ? 'Este par alcanza' : 'Este par queda por debajo de') +
    ' 3:1. Usa ese umbral para la información visual esencial de controles, estados y gráficos frente a sus colores adyacentes.';
  byId('proposal').textContent = proposed ? 'Cambia el texto a ' + proposed + ' para alcanzar AA en tamaño normal. El fondo se conserva.'
    : 'El par ya alcanza AA para texto normal.';
  byId('apply').disabled = !proposed;
  byId('current').style.cssText = 'color:'+fg+';background:'+bg;
  const comparison = proposed || previous;
  byId('alternate').hidden = !comparison;
  byId('original-label').textContent = (previous ? 'Después · ' : 'Actual · ') + fg;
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
  rebuildAscii();
  byId('check-title').focus();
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
const wipeText = [...document.querySelectorAll('[data-wipe]')];
const editorFields = byId('color-editor'), heroEditor = byId('hero-editor');
const editorButtons = [byId('edit'),byId('edit-from-tool')];
let editorTrigger;
let live = false, comparing = false, basePair = null, splitX = 0, repaint = 0;
function toggleEditor(open, trigger = editorTrigger) {
  const returnFocus = editor.contains(document.activeElement);
  editor.hidden = !open;
  (open ? editor : heroEditor).append(editorFields);
  editorButtons.forEach(button => button.setAttribute('aria-expanded',String(open)));
  if (open) {
    editorTrigger = trigger;
    byId('fg').focus({preventScroll:true});
  } else if (returnFocus) trigger.focus({preventScroll:true});
}
editorButtons.forEach(button => button.onclick = () => toggleEditor(editor.hidden,button));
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
  const uiFg = vision.value ? (simulatedLuminance(bg) >= .179 ? '#000000' : '#FFFFFF')
    : protectedColors ? (contrast('#000000',bg) >= 4.5 ? '#000000' : '#FFFFFF') : fg;
  const styles = document.body.style;
  for (const [name,color] of [['live-fg',comparing ? before : fg],['live-bg',bg],['compare-fg',after]]) styles.setProperty('--'+name,color);
  if (live || comparing) {
    styles.setProperty('--ui-fg',uiFg);
    styles.setProperty('--ui-bg',bg);
  } else {
    styles.removeProperty('--ui-fg');
    styles.removeProperty('--ui-bg');
  }
  document.body.classList.toggle('protected-samples', protectedColors || Boolean(vision.value));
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

for (const link of document.querySelectorAll('a[href="#contraste"],a[href="#como-funciona"]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!editor.hidden) toggleEditor(false);
    requestAnimationFrame(() => document.querySelector(link.hash + ' h2').focus({preventScroll:true}));
  });
}
for (const button of document.querySelectorAll('[data-toggle]')) {
  const content = byId(button.dataset.toggle);
  const closedLabel = button.textContent;
  button.onclick = () => {
    content.hidden = !content.hidden;
    button.textContent = content.hidden ? closedLabel : button.dataset.open;
    button.setAttribute('aria-expanded',String(!content.hidden));
    layoutWipe();
  };
}
for (const button of document.querySelectorAll('[data-status]')) {
  button.onclick = () => byId(button.dataset.status).textContent = button.dataset.message;
}
byId('example-form').onsubmit = event => {
  event.preventDefault();
  const title = byId('example-title').value.trim();
  byId('form-status').textContent = title ? 'Guardado aquí: ' + title : 'Escribe un título.';
};

vision.value = '';
setVision();
refresh();
startAscii();
