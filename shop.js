(() => {
    const PICK_MS = 1300;
    const TRACK_DELAYS = [2000, 8000, 14000];
    const TOAST_MS = 4500;
    const RESUME_LIMIT_MS = 60000;

    const isHome = o => o.method === 'Курьером на дом';
    const STAGES = [
        {
            icon: '📦',
            accent: '#66c0f4',
            title: 'Заказ комплектуется',
            text: o => `Заказ № ${o.num}: ${o.product} собирают на складе.`
        },
        {
            icon: '🚚',
            accent: '#fdba74',
            title: 'Заказ отправлен',
            text: o => isHome(o)
                ? `Передан в ${o.carrier}, курьер везёт его по адресу: ${o.city}, ${o.address}.`
                : `Передан в ${o.carrier} и едет в ${o.address}, ${o.city}.`
        },
        {
            icon: '✅',
            accent: '#4ade80',
            title: 'Заказ приехал',
            text: o => isHome(o)
                ? `Курьер ${o.carrier} уже на месте: ${o.city}, ${o.address}. Встречайте заказ!`
                : `Заказ ждёт вас: ${o.address}, ${o.city}. Можно забирать!`
        }
    ];

    const NOVA = 'Новая почта';
    const UA = 'Украина';
    const ITEM_H = 36;

    // Списки можно менять и дополнять
    const COUNTRY_CITIES = {
        'Украина': ['Киев', 'Одесса', 'Харьков', 'Днепр', 'Львов', 'Запорожье', 'Винница', 'Полтава',
            'Черкассы', 'Чернигов', 'Житомир', 'Сумы', 'Николаев', 'Херсон', 'Ровно', 'Луцк',
            'Ивано-Франковск', 'Тернополь', 'Ужгород', 'Черновцы', 'Хмельницкий', 'Кропивницкий', 'Белая Церковь'],
        'Польша': ['Варшава', 'Краков', 'Вроцлав', 'Гданьск', 'Познань', 'Лодзь', 'Люблин'],
        'Германия': ['Берлин', 'Мюнхен', 'Гамбург', 'Франкфурт', 'Кёльн', 'Дюссельдорф'],
        'Чехия': ['Прага', 'Брно', 'Острава', 'Пльзень'],
        'Литва': ['Вильнюс', 'Каунас', 'Клайпеда'],
        'Румыния': ['Бухарест', 'Клуж-Напока', 'Тимишоара', 'Яссы'],
        'Молдова': ['Кишинёв', 'Бельцы']
    };

    function createWheel(el, onChange) {
        el.innerHTML = '<div class="wheel-mark"></div><ul class="wheel-list" tabindex="0"></ul>';
        const list = el.querySelector('.wheel-list');
        let items = [];
        let index = 0;
        let timer = null;

        const clamp = i => Math.max(0, Math.min(items.length - 1, i));
        const mark = i => [...list.children].forEach((li, n) => li.classList.toggle('active', n === i));

        function scrollToIndex(i, smooth) {
            index = clamp(i);
            list.scrollTo({ top: index * ITEM_H, behavior: smooth ? 'smooth' : 'auto' });
            mark(index);
            onChange(items[index]);
        }

        list.addEventListener('scroll', () => {
            mark(clamp(Math.round(list.scrollTop / ITEM_H)));
            clearTimeout(timer);
            timer = setTimeout(() => {
                const i = clamp(Math.round(list.scrollTop / ITEM_H));
                if (i !== index) {
                    index = i;
                    onChange(items[index]);
                }
            }, 90);
        });

        list.addEventListener('keydown', e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); scrollToIndex(index + 1, true); }
            if (e.key === 'ArrowUp') { e.preventDefault(); scrollToIndex(index - 1, true); }
        });

        return {
            setItems(arr) {
                items = arr;
                list.innerHTML = '';
                items.forEach((text, i) => {
                    const li = document.createElement('li');
                    li.textContent = text;
                    li.addEventListener('click', () => scrollToIndex(i, true));
                    list.appendChild(li);
                });
                scrollToIndex(0, false);
            },
            select(text) {
                const i = items.indexOf(text);
                scrollToIndex(i < 0 ? 0 : i, false);
            },
            // после показа скрытого блока прокрутку нужно восстановить
            refresh() {
                list.scrollTop = index * ITEM_H;
                mark(index);
            }
        };
    }

    document.body.insertAdjacentHTML('afterbegin', `
        <div class="tg-bg" aria-hidden="true">
            <div class="tg-blob tg-blob--1"></div>
            <div class="tg-blob tg-blob--2"></div>
            <div class="tg-blob tg-blob--3"></div>
            <div class="tg-blob tg-blob--4"></div>
            <div class="tg-pattern"></div>
        </div>`);

    document.body.insertAdjacentHTML('beforeend', `
        <div id="trackStack" class="track-stack"></div>
        <div id="deliveryModal" class="modal-bg hidden">
            <form id="deliveryForm" class="modal-box">
                <h2>Оформление доставки</h2>

                <div class="order-head">
                    <div class="pic"><img id="orderImg" alt=""></div>
                    <div class="info">
                        <div class="brand-text" id="orderBrand"></div>
                        <div id="orderTitle"></div>
                        <b id="orderPrice"></b>
                    </div>
                </div>

                <div class="form-field">
                    <label>Служба доставки</label>
                    <div class="choice-row">
                        <label class="choice" style="--dot:#e2231a"><input type="radio" name="carrier" value="Новая почта" required><span class="dot-c"></span> Новая почта</label>
                        <label class="choice" style="--dot:#f5b800"><input type="radio" name="carrier" value="Укрпочта"><span class="dot-c"></span> Укрпочта</label>
                        <label class="choice" style="--dot:#1d6fe0"><input type="radio" name="carrier" value="Meest"><span class="dot-c"></span> Meest</label>
                    </div>
                </div>

                <div class="form-field">
                    <label>Куда доставить</label>
                    <div class="choice-row">
                        <label class="choice"><input type="radio" name="method" value="branch" required> В отделение</label>
                        <label class="choice"><input type="radio" name="method" value="home"> Курьером на дом</label>
                    </div>
                </div>

                <div id="addressBlock" class="addr-grid hidden">
                    <div class="wheels">
                        <div id="countryField" class="form-field hidden">
                            <label>Страна</label>
                            <div class="wheel" id="countryWheel"></div>
                            <input id="orderCountry" type="hidden" value="Украина">
                        </div>
                        <div class="form-field">
                            <label>Город</label>
                            <div class="wheel" id="cityWheel"></div>
                            <input id="orderCity" type="hidden">
                        </div>
                    </div>
                    <div id="branchField" class="form-field hidden">
                        <label for="orderBranch">Номер отделения</label>
                        <input id="orderBranch" type="text" placeholder="Например: 5">
                    </div>
                    <div id="homeField" class="form-field hidden">
                        <label for="orderHome">Дом (квартира)</label>
                        <input id="orderHome" type="text" placeholder="12 (45)">
                        <span class="hint">Номер дома, а квартира в скобках</span>
                    </div>
                </div>

                <div class="modal-footer">
                    <button type="button" id="orderCancel" class="btn">Отмена</button>
                    <button type="submit" class="btn btn-green">Подтвердить заказ</button>
                </div>
            </form>
        </div>

        <div id="confirmModal" class="modal-bg hidden">
            <div class="modal-box confirm-box">
                <div class="confirm-check">✓</div>
                <h2>Заказ оформлен!</h2>
                <p class="confirm-num" id="cfNum"></p>

                <div class="confirm-product">
                    <div class="pic"><img id="cfImg" alt=""></div>
                    <div>
                        <div class="brand-text" id="cfBrand"></div>
                        <div id="cfTitle"></div>
                        <b id="cfPrice"></b>
                    </div>
                </div>

                <dl class="confirm-list">
                    <dt>Служба доставки</dt><dd id="cfCarrier"></dd>
                    <dt>Способ</dt><dd id="cfMethod"></dd>
                    <dt>Адрес</dt><dd id="cfAddress"></dd>
                    <dt>Дата заказа</dt><dd id="cfDate"></dd>
                    <dt>Время заказа</dt><dd id="cfTime"></dd>
                </dl>

                <div class="modal-footer">
                    <button type="button" id="cfClose" class="btn btn-green">Отлично</button>
                </div>
            </div>
        </div>`);

    const $ = id => document.getElementById(id);
    const grid = $('catalogGrid');
    const modal = $('deliveryModal');
    const form = $('deliveryForm');
    const confirmModal = $('confirmModal');
    const addressBlock = $('addressBlock');
    const city = $('orderCity');
    const branch = $('orderBranch');
    const home = $('orderHome');
    const country = $('orderCountry');
    const countryField = $('countryField');

    const cityWheel = createWheel($('cityWheel'), v => { city.value = v; });
    const countryWheel = createWheel($('countryWheel'), v => {
        country.value = v;
        cityWheel.setItems(COUNTRY_CITIES[v]);
    });
    countryWheel.setItems(Object.keys(COUNTRY_CITIES));

    const refreshWheels = () => requestAnimationFrame(() => {
        countryWheel.refresh();
        cityWheel.refresh();
    });

    function applyCarrier() {
        const nova = form.elements.carrier.value === NOVA;
        countryField.classList.toggle('hidden', !nova);
        // не Новая почта: возвращаем Украину
        if (!nova && country.value !== UA) countryWheel.select(UA);
        refreshWheels();
    }

    let picking = false;
    let current = null;

    function setField(box, input, on) {
        box.classList.toggle('hidden', !on);
        input.required = on;
        if (!on) input.value = '';
    }

    function setImage(img, src) {
        img.style.visibility = 'visible';
        img.onerror = () => { img.style.visibility = 'hidden'; };
        img.src = src;
    }

    grid.addEventListener('click', e => {
        const card = e.target.closest('.product-card');
        if (!card || picking) return;
        if (e.target.closest('button')) return;
        if (document.body.classList.contains('admin-mode')) return;

        current = {
            brand: card.querySelector('.brand-text').textContent,
            title: card.querySelector('.title-text').textContent,
            price: card.querySelector('.price-current').textContent,
            image: card.querySelector('.img-box img').getAttribute('src')
        };
        picking = true;
        card.classList.add('picked');

        setTimeout(() => {
            card.classList.remove('picked');
            picking = false;
            openOrder();
        }, PICK_MS);
    });

    function openOrder() {
        form.reset();
        addressBlock.classList.add('hidden');
        setField(branch.parentElement, branch, false);
        setField(home.parentElement, home, false);
        $('orderBrand').textContent = current.brand;
        $('orderTitle').textContent = current.title;
        $('orderPrice').textContent = current.price;
        setImage($('orderImg'), current.image);
        countryField.classList.add('hidden');
        countryWheel.select(UA);
        modal.classList.remove('hidden');
    }

    function closeAll() {
        modal.classList.add('hidden');
        confirmModal.classList.add('hidden');
    }

    form.addEventListener('change', e => {
        if (e.target.name === 'carrier') {
            applyCarrier();
            return;
        }
        if (e.target.name !== 'method') return;
        const toHome = e.target.value === 'home';
        addressBlock.classList.remove('hidden');
        setField(home.parentElement, home, toHome);
        setField(branch.parentElement, branch, !toHome);
        refreshWheels();
    });

    $('orderCancel').addEventListener('click', closeAll);
    $('cfClose').addEventListener('click', closeAll);
    [modal, confirmModal].forEach(m => m.addEventListener('click', e => { if (e.target === m) closeAll(); }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

    const loadOrders = () => JSON.parse(localStorage.getItem('shop_orders') || '[]');
    const saveOrders = list => localStorage.setItem('shop_orders', JSON.stringify(list));

    function setStage(id, stage) {
        const list = loadOrders();
        const order = list.find(o => o.id === id);
        if (order) {
            order.stage = stage;
            saveOrders(list);
        }
        return order;
    }

    function showTrackToast(index, order) {
        const stage = STAGES[index];
        const el = document.createElement('div');
        el.className = 'track-toast';
        el.style.setProperty('--accent', stage.accent);
        el.style.setProperty('--dur', TOAST_MS + 'ms');
        el.innerHTML = `
            <div class="track-icon">${stage.icon}</div>
            <div class="track-body">
                <div class="track-badge"></div>
                <div class="track-title"></div>
                <p class="track-text"></p>
            </div>`;
        el.querySelector('.track-badge').textContent = `СТАТУС ЗАКАЗА · ${index + 1}/${STAGES.length}`;
        el.querySelector('.track-title').textContent = stage.title;
        el.querySelector('.track-text').textContent = stage.text(order);
        $('trackStack').appendChild(el);

        const close = () => {
            el.classList.add('leaving');
            setTimeout(() => el.remove(), 400);
        };
        el.addEventListener('click', close);
        setTimeout(close, TOAST_MS);
    }

    function track(order) {
        for (let i = order.stage; i < STAGES.length; i++) {
            const wait = Math.max(order.ts + TRACK_DELAYS[i] - Date.now(), (i - order.stage) * 1500 + 300);
            setTimeout(() => {
                const fresh = setStage(order.id, i + 1);
                if (fresh) showTrackToast(i, fresh);
            }, wait);
        }
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        const data = new FormData(form);
        const toHome = data.get('method') === 'home';
        const now = new Date();
        const orders = loadOrders();
        const order = {
            id: now.getTime(),
            ts: now.getTime(),
            stage: 0,
            num: String(orders.length + 1).padStart(4, '0'),
            product: current.title,
            brand: current.brand,
            price: current.price,
            image: current.image.startsWith('data:') ? '' : current.image,
            carrier: data.get('carrier'),
            country: country.value,
            method: toHome ? 'Курьером на дом' : 'В отделение',
            city: city.value.trim(),
            address: toHome ? 'дом ' + home.value.trim() : 'отделение №' + branch.value.trim(),
            date: now.toLocaleDateString('ru-RU'),
            time: now.toLocaleTimeString('ru-RU')
        };

        orders.push(order);
        saveOrders(orders);

        $('cfNum').textContent = 'Заказ № ' + order.num;
        $('cfBrand').textContent = order.brand;
        $('cfTitle').textContent = order.product;
        $('cfPrice').textContent = order.price;
        setImage($('cfImg'), current.image);
        $('cfCarrier').textContent = order.carrier;
        $('cfMethod').textContent = order.method;
        $('cfAddress').textContent = [order.country !== UA ? order.country : '', order.city, order.address]
            .filter(Boolean).join(', ');
        $('cfDate').textContent = order.date;
        $('cfTime').textContent = order.time;

        modal.classList.add('hidden');
        confirmModal.classList.remove('hidden');
        track(order);
    });

    loadOrders().forEach(order => {
        if (!order.ts || order.stage >= STAGES.length) return;
        if (Date.now() - order.ts > RESUME_LIMIT_MS) {
            setStage(order.id, STAGES.length);
            return;
        }
        track(order);
    });
})();F