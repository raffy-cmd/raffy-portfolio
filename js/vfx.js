(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = '#skills .grid > div, #projects .grid > div';
  const buttons = '#home a, #submitBtn, #popup-close, #resume a';

  const css = document.createElement('style');
  css.textContent = `
    #fx{position:fixed;inset:0;z-index:40;pointer-events:none}
    ${cards}{transition:translate .4s,transform .4s,box-shadow .4s,opacity .9s}
    :is(${cards}):hover{translate:0 0;box-shadow:0 16px 32px rgba(52,211,153,.18)}
    :is(${buttons}){transition:scale .25s,box-shadow .25s,background-color .25s}
    :is(${buttons}):hover{scale:1.05;box-shadow:0 8px 22px rgba(56,189,248,.3)}
    :is(${buttons}):active{scale:.95}
    nav li a{background:linear-gradient(#38bdf8,#38bdf8) left bottom/0 2px no-repeat;transition:background-size .3s}
    nav li a:hover{background-size:100% 2px}
    .reveal{opacity:0;translate:0 20px;transition:opacity .9s,translate .9s}
    .reveal.in{opacity:1;translate:0 0}
    @media(max-width:767px){body>nav{backdrop-filter:none;background:#0f172a}}
    .ripple{position:fixed;z-index:60;width:14px;height:14px;margin:-7px;border:2px solid #6ee7b7;border-radius:50%;pointer-events:none}`;
  document.head.append(css);

  const c = document.createElement('canvas');
  c.id = 'fx';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  const x = c.getContext('2d');
  const rand = (a, b) => a + Math.random() * (b - a);
  const colors = ['#8b5a2b', '#b5651d', '#e8842c', '#f2a93b', '#f4d35e'];
  let w, h, leaves = [];

  // Fewer leaves on phones and low-core devices
  const light = innerWidth < 700 || (navigator.hardwareConcurrency || 4) <= 4;
  const count = light ? 10 : 22;

  // Draw each leaf colour once, then reuse the picture
  const sprites = colors.map(color => {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const g = s.getContext('2d');
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 16);
    g.quadraticCurveTo(16, 3, 32, 16);
    g.quadraticCurveTo(16, 29, 0, 16);
    g.fill();
    return s;
  });

  const leaf = y => ({ x: rand(-100, w), y, size: rand(12, 24), fall: rand(.4, 1),
    spin: rand(0, 7), turn: rand(-.015, .015), img: sprites[Math.floor(rand(0, sprites.length))] });

  // Resize only the canvas, so leaves don't reset when a phone's address bar moves
  function resize() {
    w = c.width = innerWidth;
    h = c.height = innerHeight;
  }

  let last = 0;
  function draw(time) {
    requestAnimationFrame(draw);
    if (time - last < 32) return;                   // about 30 frames a second at most
    const step = Math.min((time - last) / 16.7, 3); // same speed on every screen
    last = time;
    x.clearRect(0, 0, w, h);
    x.globalAlpha = .75;
    const wind = .6 + Math.sin(time / 3000) * .5;
    leaves.forEach((l, i) => {
      l.spin += l.turn * step;
      l.x += (wind + Math.sin(l.spin * 2) * .5) * step;
      l.y += l.fall * step;
      if (l.y > h + 20 || l.x > w + 20) leaves[i] = leaf(-20);
      const cos = Math.cos(l.spin), sin = Math.sin(l.spin);
      const flip = .35 + Math.abs(Math.cos(l.spin * 1.5)) * .65;
      x.setTransform(cos, sin, -sin * flip, cos * flip, l.x, l.y);
      x.drawImage(l.img, -l.size / 2, -l.size / 2, l.size, l.size);
    });
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  addEventListener('resize', resize);
  resize();
  leaves = Array.from({ length: count }, () => leaf(rand(0, h)));
  requestAnimationFrame(draw);

  // Soft ripple on click
  addEventListener('click', e => {
    const r = document.createElement('span');
    r.className = 'ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.append(r);
    r.animate([{ scale: 1, opacity: .9 }, { scale: 5, opacity: 0 }], { duration: 600, easing: 'ease-out' })
      .onfinish = () => r.remove();
  });

  // Fade in on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }));
  document.querySelectorAll('section:not(#home) h2, #resume .rounded-2xl, ' + cards).forEach(el => {
    el.classList.add('reveal'); io.observe(el);
  });

  // Typing subtitle, vine timeline and project glow
  const extra = document.createElement('style');
  extra.textContent = `
    #projects .grid > div{position:relative}
    #projects .grid > div::after{content:"";position:absolute;inset:0;border-radius:inherit;padding:2px;pointer-events:none;opacity:0;transition:opacity .4s;
      background:linear-gradient(135deg,#38bdf8,#8b5cf6);
      -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
    #projects .grid > div:hover::after{opacity:1}
    #resume .space-y-4{position:relative;padding-left:1.75rem}
    #resume .space-y-4::before{content:"";position:absolute;left:5px;top:0;bottom:0;width:2px;background:#6ee7b7;transform-origin:top;transform:scaleY(var(--grow,0))}
    #resume .space-y-4 > div{position:relative}
    #resume .space-y-4 > div::before{content:"";position:absolute;left:-1.75rem;top:.3rem;width:13px;height:13px;background:#6ee7b7;border-radius:0 100% 0 100%;scale:0;transition:scale .4s}
    #resume .space-y-4 > div.bloom::before{scale:1}
    .caret{border-right:2px solid #38bdf8;margin-left:2px}`;
  document.head.append(extra);

  const line = document.querySelector('#home p');
  if (line) {
    const words = ['web applications', 'mobile apps', 'desktop software', 'games', 'PC builds'];
    // Screen readers get the full sentence instead of the typing
    line.innerHTML = '<span class="sr-only">Full-stack developer building web applications, mobile apps, desktop software, games and PCs</span>' +
      '<span aria-hidden="true">Full-stack developer building <span></span><span class="caret"></span></span>';
    const out = line.querySelector('[aria-hidden] span');
    let word = 0, n = 0, dir = 1;
    (function type() {
      n += dir;
      out.textContent = words[word].slice(0, n);
      let wait = dir > 0 ? 90 : 45;
      if (n === words[word].length) { dir = -1; wait = 1600; }
      else if (n === 0) { dir = 1; word = (word + 1) % words.length; wait = 300; }
      setTimeout(type, wait);
    })();
  }

  const vine = document.querySelector('#resume .space-y-4');
  if (vine) {
    let waiting = false;
    const grow = () => {
      waiting = false;
      const r = vine.getBoundingClientRect();
      const reach = innerHeight * .75 - r.top;
      vine.style.setProperty('--grow', Math.max(0, Math.min(1, reach / r.height)));
      [...vine.children].forEach(job => job.classList.toggle('bloom', job.offsetTop < reach));
    };
    addEventListener('scroll', () => {
      if (!waiting) { waiting = true; requestAnimationFrame(grow); }
    }, { passive: true });
    grow();
  }
})();