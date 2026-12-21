'use strict';

const Contrast = (() => {
  const rgb = hex => hex.slice(1).match(/../g).map(channel => parseInt(channel, 16));
  function hex(value) {
    const match = /^#?([a-f\d]{3}|[a-f\d]{6})$/i.exec(value.trim());
    if (!match) return null;
    const color = match[1].toUpperCase();
    return '#' + (color.length === 3 ? [...color].map(c => c + c).join('') : color);
  }
  const weights = [0.2126,0.7152,0.0722];
  function toLinear(channel) {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }
  function luminance(color) {
    return rgb(color).reduce((sum, channel, index) => sum + weights[index]*toLinear(channel),0);
  }
  function contrast(a, b) {
    const x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function uses(ratio) {
    return {aa:ratio >= 4.5, aaLarge:ratio >= 3, aaa:ratio >= 7, aaaLarge:ratio >= 4.5, nonText:ratio >= 3};
  }
  function suggestion(fg, bg) {
    if (contrast(fg, bg) >= 4.5) return null;
    const source = rgb(fg);
    const candidates = [0, 255].flatMap(end => {
      for (let step = 1; step <= 255; step++) {
        const color = '#' + source.map(c => Math.round(c + (end - c) * step / 255).toString(16).padStart(2, '0')).join('').toUpperCase();
        if (contrast(color, bg) >= 4.5) return [{color, step}];
      }
      return [];
    });
    return candidates.sort((a, b) => a.step - b.step)[0].color;
  }

  return {rgb, hex, weights, toLinear, contrast, uses, suggestion};
})();

if (typeof module !== 'undefined') module.exports = Contrast;
