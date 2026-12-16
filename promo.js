(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GAP = 24;
    const EVERY_MS = 4500;
    const CARDS = [
        { img: 'promo/gift.jpg', badge: 'до −40%', title: 'Подарочные наборы к празднику', bg: 'linear-gradient(135deg,#dbeafe,#93c5fd)' },
        { img: 'promo/perfume.jpg', badge: 'до −60%', title: 'До −60% на элитные парфюмы', bg: 'linear-gradient(135deg,#1e3a8a,#0f172a)' },
        { img: 'promo/makeup.jpg', badge: '−25% на второй', title: 'Праздничный макияж: помады, тени, тушь', bg: 'linear-gradient(135deg,#fbcfe8,#f472b6)' },
        { img: 'promo/care.jpg', badge: '2 по цене 1', title: 'Зимний уход за кожей', bg: 'linear-gradient(135deg,#e0f2fe,#7dd3fc)' },
        { img: 'promo/advent.jpg', badge: 'хит сезона', title: 'Адвент-календари', bg: 'linear-gradient(135deg,#fed7aa,#fb923c)' },
        { img: 'promo/men.jpg', badge: 'до −30%', title: 'Мужской уход и ароматы', bg: 'linear-gradient(135deg,#5eead4,#0f766e)' }
    ];

    const main = document.querySelector('main.page');
    if (main) {
        const sec = document.createElement('section');
        sec.className = 'pc-wrap';
        sec.innerHTML = `
            <div class="pc-head">
                <h2>Популярные акции</h2>
                <div class="pc-arrows">
                    <button type="button" id="pcPrev" aria-label="Назад">‹</button>
                    <button type="button" id="pcNext" aria-label="Вперёд">›</button>
                </div>
            </div>
            <div class="pc-view"><div class="pc-track"></div></div>
            <div class="pc-dots"></div>`;
        main.after(sec);

        const track = sec.querySelector('.pc-track');
        const dotsBox = sec.querySelector('.pc-dots');

        CARDS.forEach(c => {
            const card = document.createElement('article');
            card.className = 'pc-card';
            card.innerHTML = `
                <div class="pc-img" style="background:${c.bg}">
                    <img alt="" loading="lazy">
                    <span class="pc-badge"></span>
                    <span class="pc-more">Полные условия ▸</span>
                </div>
                <div class="pc-cap">
                    <div class="pc-where">🛍 На сайте</div>
                    <div class="pc-title"></div>
                </div>`;
            const img = card.querySelector('img');
            img.alt = c.title;
            img.onerror = () => img.remove();
            img.src = c.img;
            card.querySelector('.pc-badge').textContent = c.badge;
            card.querySelector('.pc-title').textContent = c.title;
            track.appendChild(card);
        });

        let idx = 0;
        let timer = null;
        const perView = () => (innerWidth <= 900 ? 1 : 2);
        const maxIdx = () => CARDS.length - perView();

        function layout() {
            const pv = perView();
            const w = (sec.querySelector('.pc-view').clientWidth - GAP * (pv - 1)) / pv;
            track.style.gap = GAP + 'px';
            [...track.children].forEach(c => { c.style.flex = `0 0 ${w}px`; });
            dotsBox.innerHTML = '';
            for (let i = 0; i <= maxIdx(); i++) {
                const d = document.createElement('button');
                d.type = 'button';
                d.setAttribute('aria-label', 'Слайд ' + (i + 1));
                d.addEventListener('click', () => { go(i); restart(); });
                dotsBox.appendChild(d);
            }
            go(Math.min(idx, maxIdx()), true);
        }

        function go(i, instant) {
            idx = i > maxIdx() ? 0 : i < 0 ? maxIdx() : i;
            const step = track.children[0].getBoundingClientRect().width + GAP;
            track.style.transition = instant || reduce ? 'none' : 'transform 0.7s ease';
            track.style.transform = `translateX(${-idx * step}px)`;
            [...dotsBox.children].forEach((d, n) => d.classList.toggle('active', n === idx));
        }

        function restart() {
            clearInterval(timer);
            if (!reduce) timer = setInterval(() => go(idx + 1), EVERY_MS);
        }

        sec.querySelector('#pcPrev').addEventListener('click', () => { go(idx - 1); restart(); });
        sec.querySelector('#pcNext').addEventListener('click', () => { go(idx + 1); restart(); });
        sec.addEventListener('mouseenter', () => clearInterval(timer));
        sec.addEventListener('mouseleave', restart);
        addEventListener('resize', layout);
        layout();
        restart();
    }

    // футер
    const year = document.getElementById('footerYear');
    if (year) year.textContent = new Date().getFullYear();

    document.getElementById('toTop')?.addEventListener('click', () => {
        scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    document.getElementById('footerNews')?.addEventListener('submit', e => {
        e.preventDefault();
        document.getElementById('footerMsg').textContent = 'Спасибо! Это демо, письмо никуда не отправляется.';
        e.target.reset();
    });
})();