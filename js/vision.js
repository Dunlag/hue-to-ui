'use strict';

const vision = document.getElementById('vision');
function setVision() {
  const mode = vision.value;
  if (mode) {
    document.body.dataset.vision = mode;
    document.body.style.setProperty('--vision-filter','url(#vision-'+mode+')');
  } else {
    delete document.body.dataset.vision;
    document.body.style.removeProperty('--vision-filter');
  }
}
function simulatedLuminance(color) {
  const channels = Contrast.rgb(color).map(Contrast.toLinear);
  const values = document.querySelector('#vision-'+vision.value+' feColorMatrix')
    .getAttribute('values').trim().split(/\s+/).map(Number);
  return channels.reduce((sum, _, row) => {
    const output = channels.reduce((value, input, col) => value + input*values[row*5+col],0);
    return sum + Contrast.weights[row]*Math.max(0,Math.min(1,output));
  },0);
}
