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

// Figures 5–10. Each row follows the paper's cumulative removal order.
const studies = [
  ['Coal power plant', ['Chimney', 'Cooling towers', 'Coal stockpile'], [0.9736, 0.8291, 0.6108, 0.5209]],
  ['Oil refinery', ['Jetty', 'Fixed-roof tanks', 'Floating-roof tanks'], [0.9531, 0.9397, 0.7334, 0.2538]],
  ['Nuclear power plant', ['Turbine hall', 'Cooling towers', 'Reactor domes'], [0.9486, 0.8627, 0.7435, 0.4741]],
  ['LNG terminal', ['Regasification area', 'Jetty', 'LNG storage tanks'], [0.9615, 0.9447, 0.7558, 0.2300]],
  ['Iron and steel plant', ['Blast furnaces', 'Raw-material yard', 'Mill buildings'], [0.9681, 0.9076, 0.8140, 0.7372]],
  ['Sewage treatment plant', ['Sludge digesters', 'Aeration basins', 'Circular clarifiers'], [0.9841, 0.9273, 0.8096, 0.1188]]
];
const facilities = document.querySelector('#facilities');
const sequence = document.querySelector('#sequence');
const detail = document.querySelector('#detail');
function showStudy(index) {
  const [site, parts, means] = studies[index];
  [...facilities.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  sequence.replaceChildren();
  means.forEach((score, step) => {
    const cell = document.createElement('figure');
    const zoom = document.createElement('button');
    const photo = document.createElement('img');
    photo.src = 'images/edits/' + (index * 4 + step) + '.webp';
    photo.alt = site + (step ? ' after removing ' + parts.slice(0, step).join(', ') : ' before editing');
    zoom.append(photo);
    zoom.addEventListener('click', () => {
      detail.querySelector('img').src = photo.src;
      detail.querySelector('img').alt = photo.alt;
      detail.querySelector('p').textContent = photo.alt + '. Mean score ' + score.toFixed(4) + '.';
      detail.showModal();
    });
    const caption = document.createElement('figcaption');
    const label = step ? '− ' + parts[step - 1] : 'Original image';
    caption.innerHTML = '<span>' + label + '</span><b>' + score.toFixed(4) + '</b>';
    caption.style.setProperty('--score', score * 100 + '%');
    cell.append(zoom, caption);
    sequence.append(cell);
  });
  const drops = parts.map((_, i) => means[i] - means[i + 1]);
  const largest = drops.indexOf(Math.max(...drops));
  document.querySelector('#finding').textContent = 'The largest drop came when we removed the ' +
    (parts[largest].startsWith('LNG') ? parts[largest] : parts[largest].toLowerCase()) +
    '. The mean score fell from ' + means[largest].toFixed(2) + ' to ' + means[largest + 1].toFixed(2) + '.';
}
studies.forEach(([name], i) => {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => showStudy(i));
  facilities.append(button);
});
showStudy(0);

// Keep the poster and direct link usable without JavaScript.
document.querySelector('.watch').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.title = 'APERTURE · ICLR 2027 research video';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.src = 'https://www.youtube-nocookie.com/embed/YsW1SKVREFE?autoplay=1&playsinline=1';
  event.currentTarget.replaceWith(player);
  player.focus({preventScroll: true});
});
