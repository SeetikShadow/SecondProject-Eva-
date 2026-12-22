(() => {
    document.addEventListener('error', e => {
        const img = e.target;
        if (img.tagName !== 'IMG' || img.dataset.fallback || !img.closest('.img-box')) return;
        img.dataset.fallback = '1';
        img.src = fallbackIcon(img.getAttribute('src'));
    }, true);

    function fixBroken() {
        document.querySelectorAll('.img-box img').forEach(img => {
            if (!img.dataset.fallback && img.getAttribute('src') && img.complete && img.naturalWidth === 0) {
                img.dataset.fallback = '1';
                img.src = fallbackIcon(img.getAttribute('src'));
            }
        });
    }

    const grid = document.getElementById('catalogGrid');
    const header = document.querySelector('.topbar');
    const page = document.querySelector('.page');
    if (!grid || !header || !page) return;

    const BANNER_KEY = 'promo_banner_v1';
    const TILES_KEY = 'promo_tiles_v2';
    const TILES2_KEY = 'promo_tiles2_v2';
    const year = new Date().getFullYear();
    const pad = n => String(n).padStart(2, '0');
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const PALETTES = [
        { a: '#dbeafe', b: '#93c5fd', ink: '#0f172a' },
        { a: '#1e3a8a', b: '#0f172a', ink: '#ffffff' },
        { a: '#fed7aa', b: '#fb923c', ink: '#431407' },
        { a: '#e0f2fe', b: '#7dd3fc', ink: '#0c4a6e' },
        { a: '#5eead4', b: '#0f766e', ink: '#042f2e' },
        { a: '#fbcfe8', b: '#f472b6', ink: '#500724' },
        { a: '#bbf7d0', b: '#4ade80', ink: '#052e16' },
        { a: '#ddd6fe', b: '#8b5cf6', ink: '#1e1b4b' }
    ];

    const DEFAULT_TILES = [
        { id: 'd1', icon: '🎁', badge: 'до −40%', title: 'Подарочные наборы', text: 'Готовые подарки для всей семьи', ...PALETTES[0], img: 'promo/gifts.jpg' },
        { id: 'd2', icon: '🧴', badge: 'до −60%', title: 'Парфюмерия', text: 'Громкие ароматы по цене сезона', ...PALETTES[1], img: 'promo/perfume.jpg' },
        { id: 'd3', icon: '🎄', badge: 'хит сезона', title: 'Адвент-календари', text: '24 сюрприза до Нового года', ...PALETTES[2], img: 'promo/advent.jpg' },
        { id: 'd4', icon: '❄️', badge: '2 по цене 1', title: 'Уход зимой', text: 'Кремы и сыворотки для холодов', ...PALETTES[3], img: 'promo/winter-care.jpg' },
        { id: 'd5', icon: '🪒', badge: 'до −30%', title: 'Мужской уход', text: 'Бритьё, уход и ароматы', ...PALETTES[4], img: 'promo/men-care.jpg' },
        { id: 'd6', icon: '💄', badge: '−25% на второй', title: 'Праздничный макияж', text: 'Помады, тени и тушь для вечеринок', ...PALETTES[5], img: 'promo/lipsticks.jpg' }
    ];

    const DEFAULT_TILES2 = [
        { id: 'e1', icon: '🆕', badge: 'новинки', title: 'Новинки сезона', text: 'Свежие поступления этой недели', ...PALETTES[6], img: 'promo/pink-care.jpg' },
        { id: 'e2', icon: '🎀', badge: 'бесплатно', title: 'Красивая упаковка', text: 'Упакуем ваш заказ в подарок', ...PALETTES[2], img: 'promo/gift-wrap.jpg' },
        { id: 'e3', icon: '🏠', badge: 'до −20%', title: 'Для дома', text: 'Уют и порядок в каждой комнате', ...PALETTES[7], img: 'promo/candles.jpg' },
        { id: 'e4', icon: '👩', badge: 'для неё', title: 'Красота и уход', text: 'Косметика, парфюм и аксессуары', ...PALETTES[5], img: 'promo/cherry-box.jpg' },
        { id: 'e5', icon: '👨', badge: 'для него', title: 'Мужская линия', text: 'Всё для ухода и стиля', ...PALETTES[1], img: 'promo/shaving.jpg' },
        { id: 'e6', icon: '💝', badge: 'до 20$', title: 'Недорогие подарки', text: 'Приятные мелочи к празднику', ...PALETTES[0], img: 'promo/sweets.jpg' }
    ];

    const STRIPS = [
        { key: TILES_KEY, defaults: DEFAULT_TILES, id: 'offers', title: 'stripTitle', name: 'Популярные акции' },
        { key: TILES2_KEY, defaults: DEFAULT_TILES2, id: 'offers2', title: 'stripTitle2', name: 'Новинки и подборки' }
    ];

    const DEFAULT_BANNER = {
        kicker: 'Зимняя распродажа',
        headline: 'Скидки до {max} на самые дорогие товары',
        sub: 'Лучшие цены сезона, пока идёт акция',
        button: 'Смотреть',
        stripTitle: 'Популярные акции',
        stripTitle2: 'Новинки и подборки',
        end: `${year}-12-31`
    };

    function read(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch {
            return fallback;
        }
    }

    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    }

    const loadBanner = () => ({ ...DEFAULT_BANNER, ...read(BANNER_KEY, {}) });
    const loadTiles = (n = 0) => {
        const saved = read(STRIPS[n].key, null);
        const list = Array.isArray(saved) ? saved : STRIPS[n].defaults;
        return list.map(t => ({ ...DEFAULT_TILES[0], img: '', ...t }));
    };

    function endDate(banner) {
        const [y, m, d] = String(banner.end).split('-').map(Number);
        const date = new Date(y, (m || 12) - 1, d || 31, 23, 59, 59);
        return isNaN(date) ? new Date(year, 11, 31, 23, 59, 59) : date;
    }

    const endText = banner => {
        const d = endDate(banner);
        return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
    };

    const tileHtml = (t, banner, hidden) => {
        const cover = t.cover && t.img;
        return `
        <article class="tile${cover ? ' cover' : ''}" ${hidden ? 'aria-hidden="true"' : ''} style="--a:${esc(t.a)};--b:${esc(t.b)};--ink:${esc(t.ink)}">
            ${cover
                ? `<img class="tile-bg" src="${esc(t.img)}" alt="" onerror="this.remove()">`
                : `<div class="tile-art"><span>${esc(t.icon)}</span>${t.img ? `<img src="${esc(t.img)}" alt="" onerror="this.remove()">` : ''}</div>`}
            <div>
                <div class="tile-badge">${esc(t.badge)}</div>
                <h3>${esc(t.title)}</h3>
                <p>${esc(t.text)}</p>
            </div>
            <div class="tile-foot">
                <span class="tile-date">Действует до ${endText(banner)}</span>
                <span class="tile-more">Полные условия ▸</span>
            </div>
        </article>`;
    };

    header.insertAdjacentHTML('afterend', `
        <section class="topbar promo" id="promoBanner">
            <div class="promo-flake"><span>❄</span></div>
            <div class="promo-main">
                <div class="promo-kicker" id="promoKicker"></div>
                <div class="promo-title" id="promoTitle"></div>
                <div class="promo-sub" id="promoSub"></div>
            </div>
            <div class="promo-timer">
                <span class="promo-until">До конца акции</span>
                <div class="promo-clock" id="promoClock"></div>
            </div>
            <button type="button" id="promoGo" class="btn btn-dark"></button>
        </section>`);

    page.insertAdjacentHTML('afterend', STRIPS.map((st, n) => `
        <section class="strip wrap${n ? ' strip-rev' : ''}" id="${st.id}">
            <h2 class="strip-title" id="stripTitle${n}"></h2>
            <div class="strip-view">
                <div class="strip-track" id="stripTrack${n}"></div>
            </div>
            ${st.slider ? `<div class="strip-dots" id="stripDots${n}" hidden></div>` : ''}
        </section>`).join(''));

    const clock = document.getElementById('promoClock');
    let END = endDate(DEFAULT_BANNER);
    let maxOff = 0;

    function paintMax() {
        const el = document.getElementById('promoMax');
        if (el) el.textContent = '−' + (maxOff || 70) + '%';
    }

    function renderBanner() {
        const b = loadBanner();
        END = endDate(b);
        document.getElementById('promoKicker').textContent = b.kicker;
        document.getElementById('promoTitle').innerHTML = esc(b.headline).replace('{max}', '<b id="promoMax"></b>');
        document.getElementById('promoSub').textContent = b.sub;
        document.getElementById('promoGo').textContent = b.button;
        STRIPS.forEach((st, n) => { document.getElementById('stripTitle' + n).textContent = b[st.title]; });
        paintMax();
        tick();
    }

    const sliders = {};

    function initSlider(n) {
        const view = document.querySelector('#' + STRIPS[n].id + ' .strip-view');
        const track = document.getElementById('stripTrack' + n);
        const dots = document.getElementById('stripDots' + n);
        let hover = false;
        let holdUntil = 0;
        if (sliders[n]) clearInterval(sliders[n].timer);

        function metrics() {
            const first = track.firstElementChild;
            const step = first.offsetWidth + 16;
            const per = Math.max(1, Math.round((view.clientWidth + 16) / step));
            return { step, per, pages: Math.ceil(track.children.length / per) };
        }

        function currentPage() {
            const { step, per, pages } = metrics();
            if (view.scrollLeft >= view.scrollWidth - view.clientWidth - 4) return pages - 1;
            return Math.min(pages - 1, Math.round(view.scrollLeft / (step * per)));
        }

        function markDots() {
            const page = currentPage();
            dots.querySelectorAll('.strip-dot').forEach((dot, i) => {
                dot.classList.toggle('on', i === page);
                if (i === page) dot.setAttribute('aria-current', 'true');
                else dot.removeAttribute('aria-current');
            });
        }

        function drawDots() {
            const { pages } = metrics();
            dots.hidden = pages < 2;
            dots.innerHTML = Array.from({ length: pages }, (_, i) =>
                `<button type="button" class="strip-dot" data-page="${i}" aria-label="Слайд ${i + 1} из ${pages}"></button>`).join('');
            markDots();
        }

        function goTo(i) {
            const { step, per, pages } = metrics();
            view.scrollTo({ left: ((i % pages) + pages) % pages * step * per, behavior: 'smooth' });
        }

        let frame = 0;
        view.onscroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(markDots);
        };
        view.onmouseenter = () => { hover = true; };
        view.onmouseleave = () => { hover = false; };
        view.ontouchstart = () => { holdUntil = Date.now() + 8000; };
        dots.onclick = e => {
            const dot = e.target.closest('.strip-dot');
            if (!dot) return;
            holdUntil = Date.now() + 8000;
            goTo(Number(dot.dataset.page));
        };

        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const timer = calm ? 0 : setInterval(() => {
            if (hover || document.hidden || Date.now() < holdUntil || dots.hidden) return;
            goTo(currentPage() + 1);
        }, 5000);

        sliders[n] = { timer, redraw: drawDots };
        drawDots();
    }

    window.addEventListener('resize', () => {
        Object.values(sliders).forEach(item => item.redraw());
    });

    function renderStrip() {
        const b = loadBanner();
        STRIPS.forEach((st, n) => {
            const strip = document.getElementById(st.id);
            const track = document.getElementById('stripTrack' + n);
            const tiles = loadTiles(n);
            strip.hidden = !tiles.length;
            strip.classList.toggle('strip-slider', !!st.slider);
            if (!tiles.length) {
                track.innerHTML = '';
                return;
            }
            if (st.slider) {
                track.innerHTML = tiles.map(t => tileHtml(t, b, false)).join('');
                initSlider(n);
                return;
            }
            const half = [];
            for (let k = 0; k < Math.max(1, Math.ceil(4 / tiles.length)); k++) half.push(...tiles);
            track.style.setProperty('--count', half.length);
            track.innerHTML = half.map(t => tileHtml(t, b, false)).join('') + half.map(t => tileHtml(t, b, true)).join('');
        });
    }

    function renderPromo() {
        renderBanner();
        renderStrip();
    }

    function decorate() {
        maxOff = 0;
        grid.querySelectorAll('.product-card').forEach(card => {
            const off = parseInt((card.querySelector('.badge-discount')?.textContent || '').replace(/\D/g, ''), 10) || 0;
            maxOff = Math.max(maxOff, off);
            const sale = off >= 50;
            card.classList.toggle('winter', sale);
            if (sale && !card.querySelector('.winter-ribbon')) {
                const ribbon = document.createElement('div');
                ribbon.className = 'winter-ribbon';
                ribbon.textContent = '❄ Зимняя распродажа';
                card.prepend(ribbon);
            }
        });
        paintMax();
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
    renderPromo();
    decorate();
    window.addEventListener('load', fixBroken);
    window.addEventListener('storage', e => {
        if (e.key === BANNER_KEY || e.key === TILES_KEY || e.key === TILES2_KEY) renderPromo();
    });
    setInterval(tick, 1000);

    function initAdmin() {
        const panel = document.getElementById('adminPanel');
        const filters = document.getElementById('filters');
        const goodsDesk = panel && panel.querySelector('.desk');
        if (!panel || !filters || !goodsDesk) return;

        filters.insertAdjacentHTML('beforebegin', `
            <nav id="adminTabs" aria-label="Разделы">
                <button type="button" data-tab="goods" aria-pressed="true">Каталог</button>
                <button type="button" data-tab="promo" aria-pressed="false">Акции и блоки</button>
            </nav>`);

        goodsDesk.insertAdjacentHTML('afterend', `
            <div class="desk" id="promoDesk">
                <div class="deskTitle"><h2>Акции и блоки</h2></div>
                <div class="metrics">
                    <div>Блоков в ленте<strong id="pmCount"></strong></div>
                    <div>Макс. скидка<strong id="pmMax"></strong></div>
                    <div>Дней до конца акции<strong id="pmDays"></strong></div>
                </div>

                <div class="inventory pmBox">
                    <div class="pmHead"><h3>Баннер распродажи</h3><span>Блок под шапкой сайта и название ленты акций</span></div>
                    <form id="bannerForm" class="pmFields">
                        <label>Надпись над заголовком<input name="kicker" maxlength="40" required></label>
                        <label>Кнопка<input name="button" maxlength="20" required></label>
                        <label class="wide">Заголовок <small>(слово {max} заменится на самую большую скидку)</small><input name="headline" maxlength="90" required></label>
                        <label class="wide">Подзаголовок<input name="sub" maxlength="100"></label>
                        <label>Конец акции<input name="end" type="date" required></label>
                        <label>Название первой ленты<input name="stripTitle" maxlength="40" required></label>
                        <label>Название второй ленты<input name="stripTitle2" maxlength="40" required></label>
                        <div class="pmActions wide">
                            <button type="button" id="bannerReset">Вернуть как было</button>
                            <button type="submit" class="primary">Сохранить баннер</button>
                        </div>
                    </form>
                </div>

                ${STRIPS.map((st, n) => `
                <div class="inventory pmBox">
                    <div class="pmHead"><h3 id="pmH${n}"></h3><span>${n ? 'Вторая лента листается слайдами с кружочками. ' : 'Первая лента под товарами. '}Порядок меняется стрелками</span></div>
                    <div class="line labels promoLine"><span>Блок</span><span>Бейдж</span><span>Цвет</span><span>Действия</span></div>
                    <div id="pmList${n}"></div>
                    <div id="pmEmpty${n}" class="pmEmpty hidden">Блоков нет, лента на сайте скрыта. Добавьте первый блок.</div>
                    <div class="pmFoot"><button type="button" class="primary" data-add="${n}">＋ Добавить блок</button><button type="button" data-reset="${n}">Вернуть исходные блоки</button></div>
                </div>`).join('')}
            </div>`);

        document.body.insertAdjacentHTML('beforeend', `
            <div id="promoModal" class="modal-bg hidden">
                <form id="promoForm" class="modal-box">
                    <h2 id="pmModalTitle">Блок акции</h2>
                    <div class="pmPreviewWrap"><div id="pmPreview"></div></div>
                    <label>Заголовок<input id="pmTitle" maxlength="40" required></label>
                    <label>Бейдж<input id="pmBadge" maxlength="20" placeholder="до −40%" required></label>
                    <label class="wide">Описание<input id="pmText" maxlength="80"></label>
                    <label>Иконка (эмодзи)<input id="pmIcon" maxlength="4" placeholder="🎁"></label>
                    <label>Путь к картинке<input id="pmPath" placeholder="image/promo-1.png"></label>
                    <div class="wide">
                        <span class="pmLabel">Цвет блока</span>
                        <div class="swatches" id="pmSwatches"></div>
                    </div>
                    <div class="wide">
                        <span class="pmLabel">Фото</span>
                        <div id="pmDrop" class="dropzone" tabindex="0" role="button" aria-label="Загрузить фото">
                            <div class="dz-thumb"><span>⇪</span><img alt="" class="hidden"></div>
                            <div class="dz-text">
                                <b>Перетащите фото сюда</b>
                                <span>или нажмите, чтобы выбрать файл</span>
                                <em></em>
                            </div>
                            <button type="button" class="dz-clear hidden" title="Убрать фото" aria-label="Убрать фото">✕</button>
                        </div>
                        <input id="pmFile" type="file" accept="image/*" class="hidden">
                    </div>
                    <label class="wide pmCheck"><input type="checkbox" id="pmCover"><span>Фото на весь блок (вместо маленькой картинки справа)</span></label>
                    <div class="modal-footer wide">
                        <button type="button" id="pmCancel" class="btn">Отмена</button>
                        <button type="submit" class="btn btn-green">Сохранить</button>
                    </div>
                </form>
            </div>`);

        const $ = id => document.getElementById(id);
        const tabs = $('adminTabs');
        let curStrip = 0;
        const bannerForm = $('bannerForm');
        const modal = $('promoModal');
        const form = $('promoForm');
        const swatches = $('pmSwatches');
        const drop = $('pmDrop');
        const fileInput = $('pmFile');
        const dzIcon = drop.querySelector('.dz-thumb span');
        const dzImg = drop.querySelector('.dz-thumb img');
        const dzNote = drop.querySelector('em');
        const dzClear = drop.querySelector('.dz-clear');
        const pathInput = $('pmPath');
        let editing = null;
        let pending = '';

        swatches.innerHTML = PALETTES.map((p, i) =>
            `<label title="Цвет ${i + 1}"><input type="radio" name="pal" value="${i}"><span style="background:linear-gradient(135deg,${p.a},${p.b})"></span></label>`).join('');

        function setTab(tab) {
            panel.classList.toggle('tab-promo', tab === 'promo');
            tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
            if (tab === 'promo') renderAdminPromo();
        }

        tabs.addEventListener('click', e => {
            const btn = e.target.closest('button');
            if (btn) setTab(btn.dataset.tab);
        });

        function goodsMax() {
            try {
                return Math.max(0, ...items.map(i => Math.abs(parseFloat(i.discount)) || 0));
            } catch {
                return 0;
            }
        }

        function fillBanner() {
            const b = loadBanner();
            for (const [name, value] of Object.entries(b)) {
                if (bannerForm.elements[name]) bannerForm.elements[name].value = value;
            }
        }

        function thumb(t) {
            return `<span class="pmThumb" style="background:linear-gradient(135deg,${esc(t.a)},${esc(t.b)})">${t.img ? `<img src="${esc(t.img)}" alt="" onerror="this.remove()">` : ''}<span class="pmEmoji">${esc(t.icon)}</span></span>`;
        }

        function renderAdminPromo() {
            const b = loadBanner();
            $('pmCount').textContent = STRIPS.reduce((sum, st, n) => sum + loadTiles(n).length, 0);
            $('pmMax').textContent = '−' + (goodsMax() || maxOff || 0) + '%';
            $('pmDays').textContent = Math.max(0, Math.ceil((endDate(b) - Date.now()) / 86400000));
            STRIPS.forEach((st, n) => drawList(n));
        }

        function drawList(n) {
            const tiles = loadTiles(n);
            $('pmH' + n).textContent = 'Блоки «' + loadBanner()[STRIPS[n].title] + '»';
            $('pmEmpty' + n).classList.toggle('hidden', tiles.length > 0);
            $('pmList' + n).innerHTML = tiles.map((t, i) => `
                <div class="line promoLine productLine" data-id="${esc(t.id)}">
                    <div class="identity">${thumb(t)}<div><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div></div>
                    <span><i>${esc(t.badge)}</i></span>
                    <span class="pmColor" style="background:linear-gradient(135deg,${esc(t.a)},${esc(t.b)})"></span>
                    <div class="operations">
                        <button type="button" data-act="up" title="Выше" aria-label="Выше" ${i === 0 ? 'disabled' : ''}>↑</button>
                        <button type="button" data-act="down" title="Ниже" aria-label="Ниже" ${i === tiles.length - 1 ? 'disabled' : ''}>↓</button>
                        <button type="button" data-act="edit">Изменить</button>
                        <button type="button" data-act="del" aria-label="Удалить" title="Удалить"></button>
                    </div>
                </div>`).join('');
        }

        function saveTiles(next, message, n = curStrip) {
            if (!write(STRIPS[n].key, next)) {
                notify('Не удалось сохранить: мало места в браузере. Уберите лишние фото или укажите путь к файлу');
                return false;
            }
            renderPromo();
            renderAdminPromo();
            if (message) notify(message);
            return true;
        }

        STRIPS.forEach((st, n) => {
            $('pmList' + n).addEventListener('click', e => {
                const btn = e.target.closest('button[data-act]');
                if (!btn) return;
                const id = btn.closest('.promoLine').dataset.id;
                const tiles = loadTiles(n);
                const i = tiles.findIndex(t => t.id === id);
                if (i < 0) return;
                const act = btn.dataset.act;
                if (act === 'edit') return openModal(tiles[i], n);
                if (act === 'del') {
                    return ask('Удалить блок?', tiles[i].title, 'Удалить', () => {
                        saveTiles(loadTiles(n).filter(t => t.id !== id), 'Блок удалён', n);
                    });
                }
                const j = act === 'up' ? i - 1 : i + 1;
                if (j < 0 || j >= tiles.length) return;
                [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
                saveTiles(tiles, '', n);
            });
        });

        $('promoDesk').addEventListener('click', e => {
            const add = e.target.closest('button[data-add]');
            if (add) return openModal(null, Number(add.dataset.add));
            const reset = e.target.closest('button[data-reset]');
            if (!reset) return;
            const n = Number(reset.dataset.reset);
            ask('Вернуть исходные блоки?', 'Все свои правки и добавленные блоки в этой ленте вы потеряете.', 'Вернуть', () => {
                localStorage.removeItem(STRIPS[n].key);
                renderPromo();
                renderAdminPromo();
                notify('Исходные блоки восстановлены');
            });
        });

        bannerForm.addEventListener('submit', e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(bannerForm));
            if (!write(BANNER_KEY, data)) return notify('Не удалось сохранить баннер');
            renderPromo();
            renderAdminPromo();
            notify('Баннер сохранён');
        });

        $('bannerReset').addEventListener('click', () => {
            ask('Вернуть баннер как было?', 'Тексты и дата окончания станут исходными.', 'Вернуть', () => {
                localStorage.removeItem(BANNER_KEY);
                fillBanner();
                renderPromo();
                renderAdminPromo();
                notify('Баннер восстановлен');
            });
        });

        function currentImage() {
            return pending || pathInput.value.trim();
        }

        function drawDrop() {
            const src = currentImage();
            drop.classList.remove('error');
            dzClear.classList.toggle('hidden', !pending);
            dzNote.textContent = pending ? 'Фото загружено и сжато' : src ? 'Сейчас: ' + src : '';
            if (!src) {
                dzImg.classList.add('hidden');
                dzIcon.classList.remove('hidden');
                return;
            }
            dzImg.onload = () => {
                dzImg.classList.remove('hidden');
                dzIcon.classList.add('hidden');
            };
            dzImg.onerror = () => {
                dzImg.classList.add('hidden');
                dzIcon.classList.remove('hidden');
            };
            dzImg.src = src;
        }

        function chosenPalette() {
            const radio = form.querySelector('input[name="pal"]:checked');
            if (radio) return PALETTES[Number(radio.value)];
            return editing && editing.a ? { a: editing.a, b: editing.b, ink: editing.ink } : PALETTES[0];
        }

        function draft() {
            return {
                id: editing ? editing.id : '',
                icon: $('pmIcon').value.trim() || '🎁',
                badge: $('pmBadge').value.trim() || 'бейдж',
                title: $('pmTitle').value.trim() || 'Заголовок',
                text: $('pmText').value.trim(),
                ...chosenPalette(),
                img: currentImage(),
                cover: $('pmCover').checked
            };
        }

        function drawPreview() {
            $('pmPreview').innerHTML = tileHtml(draft(), loadBanner(), false);
            drawDrop();
        }

        function openModal(tile, n = 0) {
            curStrip = n;
            editing = tile || null;
            const t = tile || { icon: '🎁', badge: '', title: '', text: '', ...PALETTES[0], img: '', cover: false };
            $('pmModalTitle').textContent = tile ? 'Редактировать блок' : 'Новый блок';
            $('pmTitle').value = t.title;
            $('pmBadge').value = t.badge;
            $('pmText').value = t.text;
            $('pmIcon').value = t.icon;
            $('pmCover').checked = !!t.cover;
            pending = t.img && t.img.startsWith('data:') ? t.img : '';
            pathInput.value = pending ? '' : t.img || '';
            fileInput.value = '';
            const idx = PALETTES.findIndex(p => p.a === t.a && p.b === t.b);
            form.querySelectorAll('input[name="pal"]').forEach(r => { r.checked = Number(r.value) === idx; });
            modal.classList.remove('hidden');
            drawPreview();
            $('pmTitle').focus();
        }

        const closeModal = () => modal.classList.add('hidden');

        function shrink(file) {
            return new Promise((resolve, reject) => {
                const url = URL.createObjectURL(file);
                const img = new Image();
                img.onload = () => {
                    const k = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
                    canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
                    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                    URL.revokeObjectURL(url);
                    resolve(canvas.toDataURL('image/webp', 0.9));
                };
                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject(new Error('bad image'));
                };
                img.src = url;
            });
        }

        async function takeFile(file) {
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                drop.classList.add('error');
                dzNote.textContent = 'Нужен файл-картинка (png, jpg, webp…)';
                return;
            }
            try {
                pending = await shrink(file);
                pathInput.value = '';
                drawPreview();
            } catch {
                drop.classList.add('error');
                dzNote.textContent = 'Не получилось прочитать картинку';
            }
        }

        drop.addEventListener('click', e => {
            if (!e.target.closest('.dz-clear')) fileInput.click();
        });
        drop.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInput.click();
            }
        });
        fileInput.addEventListener('change', () => takeFile(fileInput.files[0]));
        dzClear.addEventListener('click', e => {
            e.stopPropagation();
            pending = '';
            fileInput.value = '';
            drawPreview();
        });
        ['dragenter', 'dragover'].forEach(type => drop.addEventListener(type, e => {
            e.preventDefault();
            drop.classList.add('over');
        }));
        drop.addEventListener('dragleave', e => {
            if (!drop.contains(e.relatedTarget)) drop.classList.remove('over');
        });
        drop.addEventListener('drop', e => {
            e.preventDefault();
            drop.classList.remove('over');
            takeFile(e.dataTransfer.files[0]);
        });

        form.addEventListener('input', drawPreview);
        form.addEventListener('change', drawPreview);
        $('pmCancel').addEventListener('click', closeModal);
        modal.addEventListener('click', e => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') closeModal();
        });

        form.addEventListener('submit', e => {
            e.preventDefault();
            const t = draft();
            const tiles = loadTiles(curStrip);
            if (editing) {
                const i = tiles.findIndex(x => x.id === editing.id);
                if (i >= 0) tiles[i] = t;
            } else {
                t.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
                tiles.push(t);
            }
            if (saveTiles(tiles, editing ? 'Блок сохранён' : 'Блок добавлен')) closeModal();
        });

        fillBanner();
        setTab('goods');
        window.addEventListener('storage', e => {
            if (e.key === TILES_KEY || e.key === TILES2_KEY || e.key === BANNER_KEY) renderAdminPromo();
        });
    }

    initAdmin();
    tick();
})();