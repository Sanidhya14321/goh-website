for (const block of document.querySelectorAll('[data-command]')) {
  const copy = block.querySelector('button');
  const code = block.querySelector('code');
  const status = block.querySelector('[role="status"]');
  if (!copy || !code || !status || !navigator.clipboard?.writeText) continue;

  copy.hidden = false;
  let reset;
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Copied';
      status.textContent = 'Command copied.';
    } catch {
      copy.textContent = 'Copy';
      status.textContent = 'Copy blocked. Select the command to copy it.';
    }
    reset = setTimeout(() => {
      copy.textContent = 'Copy';
      status.textContent = '';
    }, 2600);
  });
}


for (const figure of document.querySelectorAll('[data-scores]')) {
  const select = figure.querySelector('select');
  const rows = [...figure.querySelectorAll('.score-list:not(.own) li')];
  const update = () => {
    figure.querySelector('[data-model-name]').textContent = select.selectedOptions[0].textContent;
    select.value.split(' ').forEach((score, index) => {
      rows[index].querySelector('circle').setAttribute('cx', `${score}%`);
      rows[index].querySelector('output').textContent = Number(score).toFixed(1);
    });
  };
  select.addEventListener('change', update);
  select.closest('label').hidden = false;
  update();
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const drawn = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('undrawn');
      drawn.unobserve(target);
    }
  }, { rootMargin: '0px 0px -12%' });
  for (const element of document.querySelectorAll('[data-draw]')) {
    if (element.getBoundingClientRect().top < innerHeight) continue;
    element.classList.add('undrawn');
    drawn.observe(element);
  }

  for (const run of document.querySelectorAll('[data-run]')) {
    const length = Number(run.dataset.run);
    const progress = run.querySelector('.run-progress');
    const button = run.querySelector('button');
    const steps = [...run.querySelectorAll('[data-at]')];
    const playback = 7000;
    let frame;
    const play = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const draw = (now) => {
        const part = Math.min(Math.max(now - start, 0) / playback, 1);
        progress.setAttribute('width', `${part * 100}%`);
        for (const step of steps) step.classList.toggle('waiting', Number(step.dataset.at) > part * length);
        if (part < 1) frame = requestAnimationFrame(draw);
      };
      draw(start);
    };
    button.addEventListener('click', play);
    button.hidden = false;
    play();
  }
}
