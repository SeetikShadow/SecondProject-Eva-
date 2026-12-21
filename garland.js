(() => {
    const box = document.querySelector('.contact-container');
    const svg = document.getElementById('garlandBg');
    if (!box || !svg) return;

    const NS = 'http://www.w3.org/2000/svg';
    const COLORS = ['#ffd36b', '#ff6f7d', '#7fd1ff', '#8be9a8', '#d9a6ff', '#ffa94d'];
    const PERIOD = 3;
    const LAG = 0.12;

    function seeded(seed) {
        return () => {
            seed |= 0; seed = seed + 0x6D2B79F5 | 0;
            let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }

    function starPath(cx, cy, R, r) {
        let d = '';
        for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + i * Math.PI / 5;
            const rad = i % 2 ? r : R;
            d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2);
        }
        return d + 'Z';
    }

    const BULB = 'M-4.2 5C-8.5 13-3 20.5 0 20.5C3 20.5 8.5 13 4.2 5Z';
    const HEART = 'M0 21C-11 13-8 5-3 5C-1 5 0 6.5 0 7.5C0 6.5 1 5 3 5C8 5 11 13 0 21Z';
    const STAR = starPath(0, 12.5, 10.5, 4.6);
    const inner = d => `<path d="${d}" fill="#fff" opacity=".3" transform="translate(0 12.5) scale(.5) translate(0 -12.5)"/>`;

    const SHAPES = [
        () => `<path d="${BULB}" fill="currentColor"/>${inner(BULB)}<ellipse cx="-2" cy="11" rx="1.1" ry="3" fill="#fff" opacity=".6"/>`,
        () => `<path d="${STAR}" fill="currentColor"/>${inner(STAR)}`,
        () => `<path d="${HEART}" fill="currentColor"/>${inner(HEART)}<ellipse cx="-3.5" cy="9.5" rx="1.2" ry="1.8" fill="#fff" opacity=".6"/>`,
        () => `<circle cy="13" r="7.5" fill="currentColor"/><circle cy="13" r="4" fill="#fff" opacity=".25"/><ellipse cx="-2.5" cy="10" rx="1.4" ry="2.2" fill="#fff" opacity=".65"/>`,
        () => `<g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M0 4V21M-7.4 8.3L7.4 16.7M7.4 8.3L-7.4 16.7"/><path d="M-2 5.5L0 7.5L2 5.5M-2 19.5L0 17.5L2 19.5" stroke-width="1.4"/></g><circle cy="12.5" r="2" fill="#fff" opacity=".8"/>`
    ];

    function build() {
        const rnd = seeded(11);
        const w = box.clientWidth;
        const h = box.clientHeight;
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        svg.innerHTML = '';

        const wires = [
            `M ${w * 0.12} -12 C ${w * 0.10} ${h * 0.30}, ${w * 0.42} ${h * 0.50}, ${w + 12} ${h * 0.56}`,
            `M -12 ${h * 0.30} C ${w * 0.08} ${h * 0.62}, ${w * 0.45} ${h * 0.80}, ${w + 12} ${h * 0.97}`
        ];

        let n = 0;
        wires.forEach(d => {
            const path = document.createElementNS(NS, 'path');
            path.setAttribute('d', d);
            path.setAttribute('class', 'g-wire');
            svg.appendChild(path);

            const len = path.getTotalLength();
            let s = 26 + rnd() * 30;
            while (s < len - 14) {
                const p = path.getPointAtLength(s);
                const cord = 4 + rnd() * 13;
                const scale = 0.95 + rnd() * 0.5;
                const shape = SHAPES[Math.floor(rnd() * SHAPES.length)];
                const color = COLORS[Math.floor(rnd() * COLORS.length)];
                const sway = (2.4 + rnd() * 2.4).toFixed(2);
                const swayDelay = (-rnd() * 4).toFixed(2);

                const g = document.createElementNS(NS, 'g');
                g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
                g.innerHTML =
                    `<g class="g-sway" style="animation-duration:${sway}s;animation-delay:${swayDelay}s">` +
                    `<path class="g-cord" d="M0 0V${cord.toFixed(1)}"/>` +
                    `<g transform="translate(0 ${cord.toFixed(1)}) scale(${scale.toFixed(2)})">` +
                    `<g class="g-lit" style="color:${color};animation-duration:${PERIOD}s;animation-delay:${((n * LAG) % PERIOD - PERIOD).toFixed(2)}s">` +
                    `<circle class="g-halo" cy="12" r="15" fill="currentColor"/>` +
                    `<rect x="-3" y="0" width="6" height="5.5" rx="1.2" fill="#6b86a6"/>` +
                    `<path d="M-3 2H3" stroke="#41546d" stroke-width=".9"/>` +
                    shape() +
                    `</g>` +
                    `</g>` +
                    `</g>` +
                    `<circle r="2.4" fill="#cfe8ff"/>`;
                svg.appendChild(g);
                n++;

                s += 38 + rnd() * 52;
            }
        });
    }

    build();
    new ResizeObserver(build).observe(box);
})();