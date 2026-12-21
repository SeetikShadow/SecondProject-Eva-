const byId = id => document.getElementById(id);
const searchGoods = byId('searchGoods');
const sortGoods = byId('sortGoods');
let view = 'all';
let noticeTimer;

function notify(message) {
    byId('notice').textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => byId('notice').textContent = '', 2800);
}

function ask(question, details, label, action) {
    const dialog = byId('confirmAction');
    byId('question').textContent = question;
    byId('details').textContent = details;
    byId('agree').textContent = label;
    dialog.returnValue = '';
    dialog.onclose = () => {
        if (dialog.returnValue === 'yes') action();
    };
    dialog.showModal();
}

function discount(item) {
    return Math.abs(parseFloat(item.discount)) || 0;
}

function renderAdmin() {
    byId('totalCount').textContent = items.length;
    byId('saleCount').textContent = items.filter(discount).length;
    byId('brandCount').textContent = new Set(items.map(item => item.brand.toLowerCase())).size;

    const query = searchGoods.value.trim().toLowerCase();
    const matches = items.filter(item => {
        if (view === 'sale' && !discount(item)) return false;
        if (view === 'new' && item.tag !== 'Новинка') return false;
        if (view === 'featured' && !item.featured) return false;
        return (item.brand + ' ' + item.title).toLowerCase().includes(query);
    });
    switch (sortGoods.value) {
        case 'low': matches.sort((a,b) => a.price - b.price); break;
        case 'high': matches.sort((a,b) => b.price - a.price); break;
        case 'rating': matches.sort((a,b) => b.rating - a.rating); break;
        case 'sale': matches.sort((a,b) => discount(b) - discount(a)); break;
    }
    const list = byId('goodsList');
    list.replaceChildren();
    matches.forEach(item => {
        const row = document.createElement('div');
        row.className = 'line productLine';
        row.innerHTML = `
            <div class="identity"><img alt=""><div><b></b><p></p></div></div>
            <strong></strong><span><i></i></span><span class="score"></span>
            <div class="operations"><button>Изменить</button><button aria-label="Удалить" title="Удалить"></button></div>`;
        const image = row.querySelector('img');
        image.onerror = () => { image.onerror = null; image.src = fallbackIcon(item.image); };
        image.src = item.image;
        row.querySelector('b').textContent = item.brand;
        row.querySelector('p').textContent = item.title;
        row.querySelector('strong').textContent = '$' + item.price;
        row.querySelector('i').textContent = item.discount || '—';
        row.querySelector('.score').textContent = '★ ' + item.rating;
        const [edit, remove] = row.querySelectorAll('button');
        edit.onclick = () => startEditCard(item);
        remove.onclick = () => ask('Удалить товар?', item.title, 'Удалить', () => removeCard(item.id));
        list.append(row);
    });
    byId('found').textContent = matches.length ? 'Показано ' + matches.length + ' из ' + items.length :
        items.length ? 'Ничего не найдено. Измените поиск или фильтр.' : 'Каталог пуст. Добавьте первый товар.';
}

function selectView(button) {
    view = button.dataset.view;
    for (const tab of byId('filters').children) tab.setAttribute('aria-pressed', tab === button);
    renderAdmin();
}

function resetView() {
    searchGoods.value = '';
    sortGoods.value = '';
    selectView(byId('filters').firstElementChild);
}

for (const button of byId('filters').children) button.onclick = () => selectView(button);
searchGoods.oninput = renderAdmin;
sortGoods.onchange = renderAdmin;
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        byId('loginModal').classList.add('hidden');
        byId('editModal').classList.add('hidden');
    }
});

function fallbackIcon(path) {
    const match = /^image\/image(?:-(\d))?\.png$/.exec(path);
    return 'icons/' + (match && Number(match[1] || '0') <= 7 ? match[1] || '0' : 'box') + '.svg';
}
