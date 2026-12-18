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
