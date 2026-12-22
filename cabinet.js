(() => {
    const $ = id => document.getElementById(id);
    const ACC_KEY = 'evaAccounts';
    const CONSENT_KEY = 'evaCookieConsent';

    function consent() {
        try {
            const v = localStorage.getItem(CONSENT_KEY);
            return v === 'accepted' || v === 'declined' ? v : null;
        } catch {
            return null;
        }
    }

    const store = () => (consent() === 'declined' ? sessionStorage : localStorage);

    function load() {
        try {
            const data = JSON.parse(store().getItem(ACC_KEY));
            if (data && Array.isArray(data.accounts) && data.accounts.length) return data;
        } catch {}
        const guest = newAccount('Гость', '');
        return { accounts: [guest], active: guest.id };
    }

    function save() {
        try {
            store().setItem(ACC_KEY, JSON.stringify(state));
        } catch {
            notify('Не удалось сохранить данные в браузере');
        }
    }

    function newAccount(name, email) {
        return {
            id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            name, email, phone: '', city: '',
            notify: { promo: true, orders: true },
            privacyAt: null,
            created: new Date().toISOString()
        };
    }

    let state = load();
    const active = () => state.accounts.find(a => a.id === state.active) || state.accounts[0];
    const initials = name => (name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('') || '?').toUpperCase();

    let noticeTimer;
    function notify(text) {
        $('notice').textContent = text;
        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(() => $('notice').textContent = '', 2800);
    }

    function ask(question, details, label, action) {
        const dlg = $('confirmDialog');
        $('cQuestion').textContent = question;
        $('cDetails').textContent = details;
        $('cAgree').textContent = label;
        dlg.returnValue = '';
        dlg.onclose = () => { if (dlg.returnValue === 'yes') action(); };
        dlg.showModal();
    }

    function showTab(name) {
        document.querySelectorAll('#tabs button').forEach(b =>
            b.setAttribute('aria-pressed', String(b.dataset.tab === name)));
        document.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== name);
        if (name === 'privacy') renderPrivacy();
        if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    }

    document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));

    function renderAccounts() {
        const list = $('accountList');
        list.replaceChildren();
        state.accounts.forEach(acc => {
            const row = document.createElement('div');
            row.className = 'acc' + (acc.id === state.active ? ' active' : '');
            row.innerHTML = `
                <span class="ava"></span>
                <div class="info"><b></b><span></span></div>
                <div class="ops"></div>`;
            row.querySelector('.ava').textContent = initials(acc.name);
            row.querySelector('b').textContent = acc.name;
            row.querySelector('.info span').textContent = acc.email || 'Почта не указана';

            const ops = row.querySelector('.ops');
            if (acc.id === state.active) {
                const badge = document.createElement('span');
                badge.className = 'badge-active';
                badge.textContent = 'Активный';
                ops.append(badge);
            } else {
                const use = document.createElement('button');
                use.textContent = 'Выбрать';
                use.onclick = () => {
                    state.active = acc.id;
                    save();
                    renderAll();
                    notify('Вы вошли как ' + acc.name);
                };
                ops.append(use);
            }
            if (state.accounts.length > 1) {
                const del = document.createElement('button');
                del.className = 'danger';
                del.textContent = 'Удалить';
                del.onclick = () => ask('Удалить аккаунт?', acc.name, 'Удалить', () => removeAccount(acc.id));
                ops.append(del);
            }
            list.append(row);
        });
    }

    function removeAccount(id) {
        state.accounts = state.accounts.filter(a => a.id !== id);
        if (!state.accounts.length) {
            const guest = newAccount('Гость', '');
            state.accounts.push(guest);
        }
        if (!state.accounts.some(a => a.id === state.active)) state.active = state.accounts[0].id;
        save();
        renderAll();
        notify('Аккаунт удалён');
    }

    $('addAccountBtn').onclick = () => {
        $('addForm').reset();
        $('addDialog').showModal();
        $('aName').focus();
    };
    $('addCancel').onclick = () => $('addDialog').close();
    $('addForm').addEventListener('submit', e => {
        e.preventDefault();
        const name = $('aName').value.trim();
        if (!name) return;
        const acc = newAccount(name, $('aEmail').value.trim());
        state.accounts.push(acc);
        state.active = acc.id;
        save();
        $('addDialog').close();
        renderAll();
        notify('Аккаунт создан и выбран');
    });

    function renderSettings() {
        const a = active();
        $('settingsFor').textContent = a.name;
        $('sName').value = a.name;
        $('sEmail').value = a.email || '';
        $('sPhone').value = a.phone || '';
        $('sCity').value = a.city || '';
        $('nPromo').checked = !!a.notify?.promo;
        $('nOrders').checked = !!a.notify?.orders;
    }

    $('settingsForm').addEventListener('submit', e => {
        e.preventDefault();
        const a = active();
        a.name = $('sName').value.trim() || a.name;
        a.email = $('sEmail').value.trim();
        a.phone = $('sPhone').value.trim();
        a.city = $('sCity').value.trim();
        a.notify = { promo: $('nPromo').checked, orders: $('nOrders').checked };
        save();
        renderAll();
        notify('Настройки сохранены');
    });

    function renderTheme() {
        const current = window.EvaTheme.get();
        document.querySelectorAll('[data-theme-pick]').forEach(b =>
            b.setAttribute('aria-pressed', String(b.dataset.themePick === current)));
    }

    document.querySelectorAll('[data-theme-pick]').forEach(b => b.onclick = () => {
        window.EvaTheme.set(b.dataset.themePick);
        renderTheme();
        notify('Тема применена: ' + b.querySelector('b').textContent);
    });

    const policy = $('policy');
    const accept = $('acceptPolicy');

    function fmtDate(iso) {
        return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    function renderPrivacy() {
        const a = active();
        const done = !!a.privacyAt;
        const scrolled = policy.scrollTop + policy.clientHeight >= policy.scrollHeight - 8;
        accept.checked = done;
        accept.disabled = !done && !scrolled && policy.scrollHeight > policy.clientHeight;
        $('acceptText').textContent = done
            ? 'Политика принята ' + fmtDate(a.privacyAt)
            : 'Я прочитал(а) политику и принимаю её';
        const c = consent();
        $('cookieState').textContent = c === 'accepted' ? 'Разрешены — данные профиля сохраняются надолго.'
            : c === 'declined' ? 'Отклонены — аккаунты хранятся только до закрытия вкладки.'
                : 'Вы ещё не выбирали.';
        $('cookieYes').disabled = c === 'accepted';
        $('cookieNo').disabled = c === 'declined';
    }

    policy.addEventListener('scroll', renderPrivacy);

    accept.addEventListener('change', () => {
        const a = active();
        a.privacyAt = accept.checked ? new Date().toISOString() : null;
        save();
        renderAll();
        notify(accept.checked ? 'Политика принята' : 'Согласие отозвано');
    });

    function setConsent(value) {
        const data = JSON.stringify(state);
        try {
            localStorage.setItem(CONSENT_KEY, value);
        } catch {}
        if (value === 'accepted') {
            const maxAge = 30 * 24 * 60 * 60;
            document.cookie = `${CONSENT_KEY}=${encodeURIComponent(JSON.stringify(value))}; max-age=${maxAge}; path=/; SameSite=Lax`;
            try { localStorage.setItem(ACC_KEY, data); sessionStorage.removeItem(ACC_KEY); } catch {}
        } else {
            document.cookie = `${CONSENT_KEY}=; max-age=0; path=/`;
            try { sessionStorage.setItem(ACC_KEY, data); localStorage.removeItem(ACC_KEY); } catch {}
        }
        renderPrivacy();
        notify(value === 'accepted' ? 'Cookie разрешены' : 'Cookie отклонены');
    }

    $('cookieYes').onclick = () => setConsent('accepted');
    $('cookieNo').onclick = () => setConsent('declined');

    $('exportBtn').onclick = () => {
        const a = active();
        const blob = new Blob([JSON.stringify({ account: a, theme: window.EvaTheme.get(), cookies: consent() }, null, 2)],
            { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'my-data.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    $('deleteBtn').onclick = () => {
        const a = active();
        ask('Удалить аккаунт?', a.name + ' — данные нельзя будет восстановить.', 'Удалить', () => removeAccount(a.id));
    };

    function renderAll() {
        const a = active();
        $('chipAva').textContent = initials(a.name);
        $('chipName').textContent = a.name;
        $('mCount').textContent = state.accounts.length;
        $('mActive').textContent = a.name;
        $('mPrivacy').textContent = a.privacyAt ? 'Принята' : 'Не принята';
        renderAccounts();
        renderSettings();
        renderTheme();
        renderPrivacy();
    }

    renderAll();
    save();
    const start = location.hash.slice(1);
    showTab(['accounts', 'settings', 'theme', 'privacy'].includes(start) ? start : 'accounts');
    renderPrivacy();
    window.addEventListener('hashchange', () => {
        const h = location.hash.slice(1);
        if (['accounts', 'settings', 'theme', 'privacy'].includes(h)) showTab(h);
    });
})();