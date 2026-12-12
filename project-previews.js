// Animate only visible previews. Static illustrations show the outcome.
const panels = [...document.querySelectorAll('.motion-study')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const running = new WeakMap();
const duration = 4600;
const fadeFrames = points => points.map(([offset, opacity]) => ({ offset, opacity }));

function startLoop(panel) {

  const animations = [];
  function animate(part, frames, easing = 'linear') {
    panel.querySelectorAll('[data-motion="' + part + '"]').forEach((element, index) => {
      animations.push(element.animate(typeof frames === 'function' ? frames(index) : frames, { duration, easing, iterations: Infinity }));
    });
  }
  switch (panel.closest('article').id) {
    case 'salis':
      animate('workflow', [[0,-146],[.24,-146],[.38,-73],[.62,-73],[.76,0],[1,0]].map(([offset,x]) => ({offset, transform: 'translateX(' + x + 'px)'})));
      animate('example', fadeFrames([[0,1],[.28,1],[.35,0],[1,0]]));
      animate('review', fadeFrames([[0,0],[.3,0],[.37,1],[.64,1],[.71,0],[1,0]]));
      animate('result', fadeFrames([[0,0],[.68,0],[.76,1],[1,1]]));
      break;
    case 'nadrati':
      animate('eyes', [{transform:'translateX(-2px)'},{offset:.42,transform:'translateX(2px)'},{transform:'translateX(0)'}]);
      animate('gaze', [[0,-48,-21],[.18,-48,-21],[.39,-21,-13],[.56,0,0],[1,0,0]].map(([offset,x,y]) => ({offset, transform:'translate(' + x + 'px,' + y + 'px)'})));
      animate('jaw', [[0,.25],[.56,.25],[.66,1.6],[.79,1.6],[.92,1],[1,1]].map(([offset,y]) => ({offset, transform:'scaleY(' + y + ')'})));
      animate('selected', fadeFrames([[0,0],[.66,0],[.71,1],[1,1]]));
      break;
    case 'veritas-loop':
      animate('wave', index => Array.from({length:13}, (_,step) => ({
        offset: step / 12,
        transform: 'scaleY(' + (step === 12 ? 1 : .25 + .75 * Math.abs(Math.sin(index * .67 + step * 1.2))) + ')'
      })));
      animate('filing', fadeFrames([[0,.12],[.28,.12],[.42,1],[1,1]]));
      animate('feedback', fadeFrames([[0,0],[.55,0],[.72,1],[1,1]]));
      break;
  }
  running.set(panel, animations);
}

const visible = new Set();
function syncLoop(panel) {
  const animations = running.get(panel);
  if (reducedMotion.matches) {
    animations?.forEach(animation => animation.cancel());
    running.delete(panel);
  } else if (visible.has(panel) && !document.hidden) {
    if (animations) animations.forEach(animation => animation.play());
    else startLoop(panel);
  } else {
    animations?.forEach(animation => animation.pause());
  }
}
const arrival = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
    syncLoop(entry.target);
  }
}, { threshold: 0.1 });
panels.forEach(panel => arrival.observe(panel));
reducedMotion.addEventListener('change', () => panels.forEach(syncLoop));
document.addEventListener('visibilitychange', () => panels.forEach(syncLoop));

for (const button of document.querySelectorAll('.project-tile button')) {
  const notes = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => notes.showModal());
  notes.addEventListener('click', event => {
    if (event.target !== notes) return;
    const box = notes.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) notes.close();
  });
}
