(() => {
    const box = document.querySelector('.contact-container');
    const svg = document.getElementById('garlandBg');
    if (!box || !svg) return;

    const NS = 'http://www.w3.org/2000/svg';
    const COLORS = ['#ffd36b', '#ff6f7d', '#7fd1ff', '#8be9a8'];
    const STEP = 36;
    const PERIOD = 2.6;
    const LAG = 0.09;

    function build() {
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
            for (let s = STEP / 2; s < len; s += STEP) {
                const p = path.getPointAtLength(s);
                const g = document.createElementNS(NS, 'g');
                g.setAttribute('class', 'g-bulb');
                g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
                g.style.color = COLORS[n % COLORS.length];
                g.style.animationDuration = PERIOD + 's';
                g.style.animationDelay = ((n * LAG) % PERIOD - PERIOD).toFixed(2) + 's';
                g.innerHTML =
                    '<circle class="g-halo" cy="12" r="13"/>' +
                    '<rect x="-2.6" y="0" width="5.2" height="5" rx="1" fill="#6b86a6"/>' +
                    '<path d="M-4 5C-7 13-3 19 0 19C3 19 7 13 4 5Z"/>' +
                    '<ellipse cx="-1.4" cy="11" rx="1" ry="2.6" fill="#fff" opacity=".55"/>';
                svg.appendChild(g);
                n++;
            }
        });
    }

    build();
    new ResizeObserver(build).observe(box);
})();