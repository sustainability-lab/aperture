const views = [
  ['0% 0%', '0%', '50%', 'Select 2× to follow the yellow square towards the chimney.'],
  ['100% 0%', '50%', '0%', 'Two cooling towers come into view. Follow the upper right square at 4×.'],
  ['0% 100%', '50%', '0%', 'Look beyond the cooling tower. Select 8× to inspect the narrow stack.'],
  ['100% 100%', '44%', '8%', 'The chimney mouth is visible at 8×. Select 1× to see the whole plant again.']
];
const scene = document.querySelector('#scene');
const buttons = document.querySelectorAll('.steps button');
buttons.forEach((button, index) => button.addEventListener('click', () => {
  const [position, left, top, description] = views[index];
  scene.style.backgroundPosition = position;
  scene.setAttribute('aria-label', description);
  Object.assign(document.querySelector('#box').style, {left, top, width: index === 3 ? '22%' : '50%'});
  const size = (4096 >> index).toLocaleString('en-US');
  document.querySelector('#scale').textContent = size + ' × ' + size + ' px';
  document.querySelector('#explain').textContent = description;
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
}));

const viewer = document.querySelector('dialog');
document.querySelectorAll('.strip button').forEach((tile, index) => {
  tile.addEventListener('click', () => {
    viewer.showModal();
    buttons[index].click();
    buttons[index].focus();
  });
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) {
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  }
});
viewer.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  const current = [...buttons].findIndex(b => b.getAttribute('aria-pressed') === 'true');
  const next = buttons[(current + (event.key === 'ArrowLeft' ? 3 : 1)) % 4];
  next.click();
  next.focus();
});

const scores = document.querySelector('#scores');
const sliders = [...scores.querySelectorAll('input')];
function updateMean() {
  const values = sliders.map(slider => slider.valueAsNumber / 100);
  sliders.forEach((slider, i) => {
    scores.querySelector('output[for="' + slider.id + '"]').value = values[i].toFixed(2);
  });
  const mean = values.reduce((a, b) => a + b) / values.length;
  document.querySelector('#mean').value = mean.toFixed(2);
  document.querySelector('#fill').style.width = (mean * 100) + '%';
  const sum = values.map(value => value.toFixed(2)).join(' + ');
  const sign = values.reduce((a, b) => a + Math.round(b * 100), 0) % 3 ? '≈' : '=';
  document.querySelector('#equation').textContent = '(' + sum + ') ÷ 3 ' + sign + ' ' + mean.toFixed(2);
}
scores.addEventListener('input', updateMean);
scores.addEventListener('change', updateMean);
window.addEventListener('pageshow', updateMean);
sliders.forEach(slider => { slider.disabled = false; });
scores.addEventListener('reset', () => requestAnimationFrame(updateMean));
updateMean();

// Figure 5 reports group means, not per-image predictions.
const edits = [
  ['Original image', '0.9736'],
  ['Chimney removed', '0.8291'],
  ['Chimney and cooling towers removed', '0.6108'],
  ['Chimney, cooling towers and coal stockpile removed', '0.5209']
];
const stages = document.querySelectorAll('.editSteps button');
stages.forEach((stage, i) => stage.addEventListener('click', () => {
  const [description, score] = edits[i];
  const image = document.querySelector('#edited');
  image.src = 'images/remove' + i + '.webp';
  image.alt = 'Coal power plant. ' + description;
  document.querySelector('#stage').textContent = description;
  document.querySelector('#measured').value = score;
  document.querySelector('#removal meter').value = Number(score);
  stages.forEach(b => b.setAttribute('aria-pressed', String(stage === b)));
}));

// Keep the poster and direct link usable without JavaScript.
document.querySelector('.watch').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.title = 'APERTURE · ICLR 2027 research video';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.src = 'https://www.youtube-nocookie.com/embed/ArBkJPUCtKU?autoplay=1&playsinline=1';
  event.currentTarget.replaceWith(player);
  player.focus({preventScroll: true});
});
