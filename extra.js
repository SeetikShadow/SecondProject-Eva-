(() => {
    const NO_PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180">' +
        '<rect width="240" height="180" rx="14" fill="#eef1f6"/>' +
        '<g fill="none" stroke="#a9b4c6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="84" y="62" width="72" height="54" rx="8"/><circle cx="120" cy="89" r="14"/><path d="M104 62l5-9h22l5 9"/></g>' +
        '<text x="120" y="146" text-anchor="middle" font-family="Arial" font-size="13" fill="#8a96aa">Нет фото</text></svg>'
    );

    document.addEventListener('error', e => {
        const img = e.target;
        if (img.tagName !== 'IMG' || img.dataset.fallback || !img.closest('.img-box')) return;
        img.dataset.fallback = '1';
        img.src = NO_PHOTO;
    }, true);

    function fixBroken() {
        document.querySelectorAll('.img-box img').forEach(img => {
            if (!img.dataset.fallback && img.getAttribute('src') && img.complete && img.naturalWidth === 0) {
                img.dataset.fallback = '1';
                img.src = NO_PHOTO;
            }
        });
    }

    const grid = document.getElementById('catalogGrid');
    const header = document.querySelector('.topbar');
    const page = document.querySelector('.page');
    if (!grid || !header || !page) return;

    const year = new Date().getFullYear();
    const END = new Date(year, 11, 31, 23, 59, 59);
    const endText = `31.12.${year}`;
    const pad = n => String(n).padStart(2, '0');

    const TILES = [
        { icon: '🎁', badge: 'до −40%', title: 'Подарочные наборы', text: 'Готовые подарки для всей семьи', a: '#dbeafe', b: '#93c5fd', ink: '#0f172a' },
        { icon: '🧴', badge: 'до −60%', title: 'Парфюмерия', text: 'Громкие ароматы по цене сезона', a: '#1e3a8a', b: '#0f172a', ink: '#ffffff' },
        { icon: '🎄', badge: 'хит сезона', title: 'Адвент-календари', text: '24 сюрприза до Нового года', a: '#fed7aa', b: '#fb923c', ink: '#431407' },
        { icon: '❄️', badge: '2 по цене 1', title: 'Уход зимой', text: 'Кремы и сыворотки для холодов', a: '#e0f2fe', b: '#7dd3fc', ink: '#0c4a6e' },
        { icon: '🪒', badge: 'до −30%', title: 'Мужской уход', text: 'Бритьё, уход и ароматы', a: '#5eead4', b: '#0f766e', ink: '#042f2e' },
        { icon: '💄', badge: '−25% на второй', title: 'Праздничный макияж', text: 'Помады, тени и тушь для вечеринок', a: '#fbcfe8', b: '#f472b6', ink: '#500724' }
    ];

    const tileHtml = (t, hidden) => `
        <article class="tile" ${hidden ? 'aria-hidden="true"' : ''} style="--a:${t.a};--b:${t.b};--ink:${t.ink}">
            <div class="tile-art">${t.icon}</div>
            <div>
                <div class="tile-badge">${t.badge}</div>
                <h3>${t.title}</h3>
                <p>${t.text}</p>
            </div>
            <div class="tile-foot">
                <span class="tile-date">Действует до ${endText}</span>
                <span class="tile-more">Полные условия ▸</span>
            </div>
        </article>`;

    header.insertAdjacentHTML('afterend', `
        <section class="topbar promo" id="promoBanner">
            <div class="promo-flake"><span>❄</span></div>
            <div class="promo-main">
                <div class="promo-kicker">Зимняя распродажа</div>
                <div class="promo-title">Скидки до <b id="promoMax">−70%</b> на самые дорогие товары</div>
                <div class="promo-sub">Лучшие цены сезона, пока идёт акция</div>
            </div>
            <div class="promo-timer">
                <span class="promo-until">До конца акции</span>
                <div class="promo-clock" id="promoClock"></div>
            </div>
            <button type="button" id="promoGo" class="btn btn-dark">Смотреть</button>
        </section>`);

    page.insertAdjacentHTML('afterend', `
        <section class="strip wrap">
            <h2 class="strip-title">Популярные акции</h2>
            <div class="strip-view">
                <div class="strip-track">
                    ${TILES.map(t => tileHtml(t, false)).join('')}
                    ${TILES.map(t => tileHtml(t, true)).join('')}
                </div>
            </div>
        </section>
        <footer class="site-footer wrap">
            <div class="foot-grid">
                <div class="foot-col">
                    <div class="foot-logo">Каталог товаров</div>
                    <p>Учебный проект студента школы «Шаг». Это не настоящий интернет-магазин и он не связан с сетью EVA.</p>
                </div>
                <div class="foot-col">
                    <h4>Покупателям</h4>
                    <span class="foot-link">Доставка и оплата</span>
                    <span class="foot-link">Возврат и обмен</span>
                    <span class="foot-link">Акции и скидки</span>
                    <span class="foot-link">Вопросы и ответы</span>
                </div>
                <div class="foot-col">
                    <h4>О проекте</h4>
                    <span class="foot-link">О нас</span>
                    <span class="foot-link">Политика cookies</span>
                    <span class="foot-link">Правила сайта</span>
                    <span class="foot-link">Карта сайта</span>
                </div>
                <div class="foot-col">
                    <h4>Контакты</h4>
                    <span class="foot-link">demo@example.com</span>
                    <span class="foot-link">Ежедневно 9:00–21:00</span>
                    <span class="foot-link">Доставка: Нова пошта, Укрпошта, Meest</span>
                </div>
            </div>
            <div class="foot-bottom">
                <span>© ${year} Учебный проект. Все права не защищены.</span>
                <div class="pay-row">
                    <span class="pay-pill">VISA</span>
                    <span class="pay-pill">Mastercard</span>
                    <span class="pay-pill">Apple Pay</span>
                    <span class="pay-pill">Google Pay</span>
                </div>
            </div>
        </footer>`);

    const promoMax = document.getElementById('promoMax');
    const clock = document.getElementById('promoClock');

    function decorate() {
        let max = 0;
        grid.querySelectorAll('.product-card').forEach(card => {
            const off = parseInt((card.querySelector('.badge-discount')?.textContent || '').replace(/\D/g, ''), 10) || 0;
            max = Math.max(max, off);
            const sale = off >= 50;
            card.classList.toggle('winter', sale);
            if (sale && !card.querySelector('.winter-ribbon')) {
                const ribbon = document.createElement('div');
                ribbon.className = 'winter-ribbon';
                ribbon.textContent = '❄ Зимняя распродажа';
                card.prepend(ribbon);
            }
        });
        promoMax.textContent = '−' + (max || 70) + '%';
        fixBroken();
    }

    function tick() {
        const left = END - Date.now();
        if (left <= 0) {
            clock.textContent = 'Акция завершена';
            return;
        }
        const s = Math.floor(left / 1000);
        clock.textContent = `${Math.floor(s / 86400)} д ${pad(Math.floor(s % 86400 / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
    }

    document.getElementById('promoGo').addEventListener('click', () => {
        const card = grid.querySelector('.product-card.winter') || grid.querySelector('.product-card');
        if (!card) return;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('flash');
        setTimeout(() => card.classList.remove('flash'), 1600);
    });

    new MutationObserver(decorate).observe(grid, { childList: true });
    decorate();
    window.addEventListener('load', fixBroken);
    tick();
    setInterval(tick, 1000);
})();