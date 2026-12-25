(() => {
    // ===== Settings =====
    const BACKGROUND = 'assets/images/browntree_bg.jpg';
    const TINT = 0.65; // Lower value = more visible background image

    const cards = '#skills .grid > div, #projects .grid > div';
    const buttons = '#home a, #submitBtn, #popup-close, #resume a';

    const addStyle = (text) => {
        const s = document.createElement('style');
        s.textContent = text;
        document.head.append(s);
    };

    // ===== Background image and brown overlay =====
    addStyle(`
        html, body {
            background: transparent !important;
        }

        body {
            position: relative;
            isolation: isolate;
        }

        body::before {
            content: "";
            position: fixed;
            inset: 0;
            z-index: -1;
            pointer-events: none;
            background:
                linear-gradient(
                    rgba(23, 16, 12, ${TINT}),
                    rgba(23, 16, 12, ${TINT})
                ),
                url("${BACKGROUND}") center center / cover no-repeat;
        }

        /* Keep the main sections transparent */
        #about,
        #projects,
        #resume,
        #skills,
        #contact {
            background-color: transparent !important;
        }

        #home p,
        section p.text-slate-400 {
            color: #f1e5d9;
        }

        #home h2,
        section h2 {
            text-shadow: 0 2px 10px rgba(23, 16, 12, .7);
        }

        /* Mobile navigation */
        @media (max-width: 767px) {
            body > nav {
                backdrop-filter: none;
                background: rgba(36, 24, 17, .95) !important;
            }
        }

        /* Remove hero image movement */
        #home img {
            transform: none !important;
            transition: none !important;
        }

        /* Navigation: no underline animation */
        nav li a {
            background: none !important;
            background-image: none !important;
            text-decoration: none !important;
        }

        nav li a:hover {
            background: none !important;
            background-image: none !important;
        }
    `);

    // Respect users who prefer reduced motion.
    // The background image is still applied above.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const mouseDevice = matchMedia(
        '(hover: hover) and (pointer: fine)'
    ).matches;

    // ===== Hover, click and scroll styles =====
    addStyle(`
        ${cards} {
            transition:
                transform .25s ease-out,
                box-shadow .4s,
                opacity .9s,
                translate .9s;
        }

        :is(${cards}):hover {
            box-shadow: 0 18px 36px rgba(197, 139, 87, .22);
        }

        :is(${buttons}) {
            transition:
                scale .25s,
                box-shadow .25s,
                background-color .25s;
        }

        :is(${buttons}):hover {
            scale: 1.06;
            box-shadow: 0 8px 22px rgba(197, 139, 87, .35);
        }

        :is(${buttons}):active {
            scale: .94;
        }

        /* Skill bars fill when their card scrolls into view */
        #skills .reveal .h-2 > div {
            transform: scaleX(0);
            transform-origin: left;
            transition: transform 1.4s cubic-bezier(.2, .7, .2, 1) .3s;
        }

        #skills .reveal.in .h-2 > div {
            transform: scaleX(1);
        }

        .reveal {
            opacity: 0;
            translate: 0 20px;
            transition: opacity .9s, translate .9s;
        }

        .reveal.in {
            opacity: 1;
            translate: 0 0;
        }

        #projects .grid > div {
            position: relative;
        }

        #projects .grid > div::after {
            content: "";
            position: absolute;
            inset: 0;
            border-radius: inherit;
            border: 2px solid #c58b57;
            pointer-events: none;
            opacity: 0;
            transition: opacity .4s;
        }

        #projects .grid > div:hover::after {
            opacity: 1;
        }

        #resume .space-y-4 {
            position: relative;
            padding-left: 1.25rem;
        }

        #resume .space-y-4::before {
            content: "";
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 2px;
            background: #c58b57;
            transform-origin: top;
            transform: scaleY(var(--grow, 0));
        }

        .ripple,
        .bit,
        .follow {
            position: fixed;
            left: 0;
            top: 0;
            pointer-events: none;
            z-index: 60;
        }

        .ripple {
            width: 14px;
            height: 14px;
            margin: -7px;
            border: 2px solid #c58b57;
            border-radius: 50%;
        }

        .bit {
            width: 12px;
            height: 12px;
            margin: -6px;
            border-radius: 0 100% 0 100%;
        }

        .caret {
            border-right: 2px solid #c58b57;
            margin-left: 2px;
        }
    `);

    const colors = [
        '#8b5a2b',
        '#b5651d',
        '#e8842c',
        '#c58b57',
        '#e2b783'
    ];

    const rand = (a, b) =>
        a + Math.random() * (b - a);

    const make = (cls) => {
        const el = document.createElement('span');
        el.className = cls;
        document.body.append(el);
        return el;
    };

    // ===== Falling leaves =====
    const canvas = document.createElement('canvas');

    canvas.setAttribute('aria-hidden', 'true');

    canvas.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 40;
        pointer-events: none;
    `;

    document.body.append(canvas);

    const ctx = canvas.getContext('2d');

    const count =
        innerWidth < 700 ||
        (navigator.hardwareConcurrency || 4) <= 4
            ? 10
            : 18;

    let w, h, last = 0;

    const resize = () => {
        w = canvas.width = innerWidth;
        h = canvas.height = innerHeight;
    };

    addEventListener('resize', resize);
    resize();

    const leaf = (y) => ({
        x: rand(-100, w),
        y,
        size: rand(6, 12),
        fall: rand(.4, 1),
        spin: rand(0, 7),
        turn: rand(-.015, .015),
        color: colors[
            Math.floor(rand(0, colors.length))
        ]
    });

    const leaves = Array.from(
        { length: count },
        () => leaf(rand(0, h))
    );

    function draw(time) {
        requestAnimationFrame(draw);

        if (time - last < 32) return;

        const step = Math.min((time - last) / 16.7, 3);

        last = time;

        ctx.clearRect(0, 0, w, h);

        const wind = .6 + Math.sin(time / 3000) * .5;

        leaves.forEach((l, i) => {
            l.spin += l.turn * step;

            l.x += (
                wind + Math.sin(l.spin * 2) * .5
            ) * step;

            l.y += l.fall * step;

            if (l.y > h + 20 || l.x > w + 20) {
                leaves[i] = leaf(-20);
            }

            ctx.fillStyle = l.color;
            ctx.beginPath();

            ctx.ellipse(
                l.x,
                l.y,
                l.size,
                l.size * (
                    .2 + Math.abs(
                        Math.cos(l.spin * 1.5)
                    ) * .35
                ),
                l.spin,
                0,
                7
            );

            ctx.fill();
        });
    }

    requestAnimationFrame(draw);

    // ===== Click ripple and leaf burst =====
    addEventListener('click', (e) => {
        if (!e.clientX && !e.clientY) return;

        const at = `${e.clientX}px ${e.clientY}px`;

        const ring = make('ripple');

        ring.style.translate = at;

        ring.animate(
            [
                { scale: 1, opacity: 1 },
                { scale: 5, opacity: 0 }
            ],
            600
        ).onfinish = () => ring.remove();

        for (let i = 0; i < 7; i++) {
            const bit = make('bit');

            const a = rand(0, 7);
            const d = rand(30, 80);

            bit.style.translate = at;
            bit.style.background = colors[i % colors.length];

            bit.animate(
                [
                    {
                        transform: 'none',
                        opacity: 1
                    },
                    {
                        transform: `
                            translate(
                                ${Math.cos(a) * d}px,
                                ${Math.sin(a) * d + 30}px
                            )
                            rotate(${rand(-360, 360)}deg)
                        `,
                        opacity: 0
                    }
                ],
                {
                    duration: 800,
                    easing: 'ease-out'
                }
            ).onfinish = () => bit.remove();
        }
    });

    // ===== Card tilt only (no mouse cursor follower) =====
if (mouseDevice) {

    const tilt = (el, max, e) => {
        const r = el.getBoundingClientRect();

        const clamp = (v) =>
            Math.max(-1, Math.min(1, v));

        const dx = clamp(
            (e.clientX - r.left - r.width / 2) / r.width
        );

        const dy = clamp(
            (e.clientY - r.top - r.height / 2) / r.height
        );

        el.style.transform = `
            perspective(700px)
            rotateY(${dx * max}deg)
            rotateX(${-dy * max}deg)
        `;
    };

    document.querySelectorAll('#projects .grid > div').forEach(card => {

        card.addEventListener('pointermove', e => {
            tilt(card, 14, e);
        });

        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
        });

    });
}

    // ===== Typing subtitle =====
    const line = document.querySelector('#home p');

    if (line) {
        const words = [
            'web applications',
            'mobile apps',
            'desktop software',
            'games',
            'PC builds'
        ];

        line.innerHTML =
            '<span class="sr-only">' +
            'Full-stack developer building web applications, ' +
            'mobile apps, desktop software, games and PCs' +
            '</span>' +
            '<span aria-hidden="true">' +
            'Full-stack developer building ' +
            '<span></span><span class="caret"></span>' +
            '</span>';

        const out = line.querySelector('[aria-hidden] span');

        let word = 0;
        let n = 0;
        let dir = 1;

        (function type() {
            n += dir;

            out.textContent = words[word].slice(0, n);

            let wait = dir > 0 ? 90 : 45;

            if (n === words[word].length) {
                dir = -1;
                wait = 1600;
            } else if (n === 0) {
                dir = 1;
                word = (word + 1) % words.length;
                wait = 300;
            }

            setTimeout(type, wait);
        })();
    }

    // ===== Fade in on scroll =====
    const seen = new IntersectionObserver(list => {
        list.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                seen.unobserve(e.target);
            }
        });
    });

    document.querySelectorAll(
        'section:not(#home) h2, ' + cards
    ).forEach(el => {
        el.classList.add('reveal');
        seen.observe(el);
    });

    // ===== Resume timeline animation =====
    const vine = document.querySelector(
        '#resume .space-y-4'
    );

    if (vine) {
        const grow = () => {
            vine.querySelectorAll('.xp').forEach(x =>
                x.classList.toggle('on', x.getBoundingClientRect().top < innerHeight * .75));

            const r = vine.getBoundingClientRect();

            vine.style.setProperty(
                '--grow',
                Math.max(
                    0,
                    Math.min(
                        1,
                        (innerHeight * .75 - r.top) / r.height
                    )
                )
            );
        };

        addEventListener('scroll', grow, {
            passive: true
        });

        grow();
    }
})();
