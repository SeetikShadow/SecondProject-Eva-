class Card {
    constructor(data) {
        this.id = data.id;
        this.brand = data.brand;
        this.title = data.title;
        this.price = data.price;
        this.oldPrice = data.oldPrice ?? null;
        this.discount = data.discount ?? "";
        this.tag = data.tag ?? "";
        this.rating = data.rating ?? 5;
        this.delivery = data.delivery ?? "Доставка";
        this.stock = data.stock ?? "В наявності";
        this.image = data.image;
        this.featured = Boolean(data.featured);
        this.favorite = Boolean(data.favorite);
    }
}

const STORAGE_KEY = "catalog_cards_v8";
const ADMIN_SESSION_KEY = "catalog_admin_active";
const ADMIN_USER = "admin228";
const ADMIN_PASSWORD = "1234567890";

const PHOTOS = {
    1: "https://u.makeup.com.ua/600x600/dfd80ghsqqnl.jpg",
    2: "https://u.makeup.com.ua/600x600/7ruofjzurtlu.jpg",
    3: "https://www.maybelline.com/-/media/project/loreal/brand-sites/mny/americas/us/lips-makeup/lipstick/made-for-all/maybelline-lipstick-color-sensational-made-for-all-ruby-for-you-041554564853-o.jpg?rev=9b9e4b0535c94472a0726d91ed3d31b0&cx=0&cy=0&cw=760&ch=1130&hash=E74CFA97EF2F7CCDFA789885CB8BA8C4",
    4: "https://u.makeup.com.ua/600x600/crd4tc8z0i4s.jpg",
    5: "https://assets.beiersdorf.com/-/media/images/b/2/3/e/6d77ed06da1149fa98d13e90a7c7dd55-web_1010x1180_transparent_png.png?mh=1200&mw=1200",
    6: "https://cloudinary.images-iherb.com/image/upload/f_auto,q_auto:eco/images/gnr/gnr45450/l/20.jpg",
    7: "https://i.makeup.uk/600x600/ehdvaunaursk.jpg",
    8: "https://lyko.com/globalassets/product-images/essie-nail-lacquer-312-spin-the-bottle-1103-300-0141_1.jpg?ref=BC28D752D2&w=800&h=800&quality=75",
    9: "https://u.makeup.com.ua/600x600/fwlld9jaobzt.jpg",
    10: "https://content2.rozetka.com.ua/goods/images/big/612431935.jpg",
    11: "https://nearstore.com/cdn/shop/files/FXP498150_1200x1200.jpg?v=1762198273",
    12: "https://nearstore.com/cdn/shop/files/IMG-2376_1200x1200.jpg?v=1754341135",
    13: "https://cdn.27.ua/sc--media--prod/default/09/d7/96/09d796b5-7a6e-4a27-bb9f-8a0c97a72447.png",
    14: "https://i.moyo.ua/img/products/5246/25_600.jpg?1749469529",
    15: "https://i.moyo.ua/img/products/6634/96_600.jpg?1753858194",
    16: "https://www.watsons.ua/medias/sys_master/front-prd/front-prd/9392164339742/-Nivea-Men-100-100-BP-270310.jpg"
};

const INITIAL_ITEMS = [
    {
        id: 1, brand: "L'ORÉAL PARIS", title: "Тушь для ресниц Telescopic Extra-Black, чёрная", price: 9, oldPrice: 15, discount: "-40%", tag: "Чудова пропозиція", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-6.png", featured: false, favorite: false
    },
    {
        id: 2, brand: "LANCÔME", title: "Парфюмерная вода La Vie Est Belle", price: 48, oldPrice: 120, discount: "-60%", tag: "Чудова пропозиція", rating: 4, delivery: "Доставка", stock: "В наявності", image: "image/image-3.png", featured: false, favorite: false
    },
    {
        id: 3, brand: "MAYBELLINE", title: "Помада Color Sensational Made For All, Ruby For Me", price: 8, oldPrice: 10, discount: "-20%", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-1.png", featured: false, favorite: false
    },
    {
        id: 4, brand: "ESSENCE", title: "Палетка теней The Rose Edition, 9 оттенков", price: 6, oldPrice: null, discount: "", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 5, brand: "NIVEA", title: "Soft, увлажняющий крем, 200 мл", price: 5, oldPrice: 6, discount: "-17%", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-2.png", featured: false, favorite: false
    },
    {
        id: 6, brand: "GARNIER", title: "SkinActive, мицеллярная вода, 400 мл", price: 7, oldPrice: 8, discount: "-13%", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-4.png", featured: false, favorite: false
    },
    {
        id: 7, brand: "DIOR", title: "Парфюмерная вода J'adore, Limited Edition", price: 85, oldPrice: null, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-5.png", featured: true, favorite: false
    },
    {
        id: 8, brand: "ESSIE", title: "Лак для ногтей 312 Spin the Bottle, розовый", price: 7, oldPrice: null, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-7.png", featured: false, favorite: false
    },
    {
        id: 9, brand: "DIOR", title: "Туалетная вода Sauvage, 60 мл", price: 75, oldPrice: null, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: true, favorite: false
    },
    {
        id: 10, brand: "CHANEL", title: "Парфюмерная вода Bleu de Chanel, 50 мл", price: 95, oldPrice: null, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 11, brand: "VERSACE", title: "Туалетная вода Eros, 50 мл", price: 55, oldPrice: 70, discount: "-21%", tag: "Чудова пропозиція", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 12, brand: "PACO RABANNE", title: "Туалетная вода 1 Million, 50 мл", price: 58, oldPrice: 70, discount: "-17%", tag: "", rating: 4.5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 13, brand: "GILLETTE", title: "Станок для бритья Fusion5 + 2 кассеты", price: 14, oldPrice: null, discount: "", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 14, brand: "GILLETTE", title: "Станок для бритья Mach3 + 2 кассеты", price: 11, oldPrice: 13, discount: "-15%", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 15, brand: "GILLETTE", title: "Гель для бритья Series Sensitive, 200 мл", price: 4, oldPrice: null, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    },
    {
        id: 16, brand: "NIVEA MEN", title: "Лосьон после бритья Sensitive, 100 мл", price: 6, oldPrice: 7, discount: "-14%", tag: "Новинка", rating: 4.5, delivery: "Доставка", stock: "В наявності", image: "icons/box.svg", featured: false, favorite: false
    }
];

let items = [];
let isAdminMode = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";

function persistItems() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return true;
    } catch (error) {
        console.error(error);
        alert("Не удалось сохранить: фото слишком большое. Положи его в папку image и укажи путь.");
    }
}

function initItems() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        items = INITIAL_ITEMS.map(obj => new Card({ ...obj, image: PHOTOS[obj.id] || obj.image }));
        persistItems();
        return;
    }
    const parsed = JSON.parse(saved);
    items = parsed.map(obj => new Card(obj));
}

const catalogGrid = document.getElementById("catalogGrid");
const openLoginBtn = document.getElementById("openLoginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const adminPanel = document.getElementById("adminPanel");
const addCardBtn = document.getElementById("addCardBtn");
const resetCardsBtn = document.getElementById("resetCardsBtn");

const loginModal = document.getElementById("loginModal");
const loginForm = document.getElementById("loginForm");
const loginInput = document.getElementById("loginInput");
const passInput = document.getElementById("passInput");
const loginError = document.getElementById("loginError");
const cancelLoginBtn = document.getElementById("cancelLoginBtn");

const editModal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const editModalTitle = document.getElementById("editModalTitle");
const editId = document.getElementById("editId");
const editBrand = document.getElementById("editBrand");
const editTitle = document.getElementById("editTitle");
const editPrice = document.getElementById("editPrice");
const editOldPrice = document.getElementById("editOldPrice");
const editDiscount = document.getElementById("editDiscount");
const editTag = document.getElementById("editTag");
const editRating = document.getElementById("editRating");
const editDelivery = document.getElementById("editDelivery");
const editStock = document.getElementById("editStock");
const editImgPath = document.getElementById("editImgPath");
const editImgFile = document.getElementById("editImgFile");
const editFeatured = document.getElementById("editFeatured");
const cancelEditBtn = document.getElementById("cancelEditBtn");

function normalizeRating(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const clamped = Math.max(0, Math.min(5, num));
    return Math.round(clamped * 2) / 2;
}

function getStarFillPercent(rating, starIndex) {
    const diff = rating - (starIndex - 1);
    if (diff >= 1) return 100;
    if (diff >= 0.5) return 50;
    return 0;
}

function renderStars(item) {
    const wrap = document.createElement("div");
    wrap.className = "rating-stars";

    const currentRating = normalizeRating(item.rating);

    for (let starIndex = 1; starIndex <= 5; starIndex++) {
        const starBox = document.createElement("div");
        starBox.className = "star-slot";

        const baseSymbol = document.createElement("span");
        baseSymbol.className = "star-base";
        baseSymbol.textContent = "★";

        const fillLayer = document.createElement("span");
        fillLayer.className = "star-fill";
        fillLayer.style.width = `${getStarFillPercent(currentRating, starIndex)}%`;
        fillLayer.textContent = "★";

        const halfBtn = document.createElement("button");
        halfBtn.type = "button";
        halfBtn.className = "star-hit star-hit-half";
        const halfValue = starIndex - 0.5;
        halfBtn.title = `Поставить ${halfValue}`;
        halfBtn.setAttribute("aria-label", `Поставить ${halfValue}`);

        const fullBtn = document.createElement("button");
        fullBtn.type = "button";
        fullBtn.className = "star-hit star-hit-full";
        const fullValue = starIndex;
        fullBtn.title = `Поставить ${fullValue}`;
        fullBtn.setAttribute("aria-label", `Поставить ${fullValue}`);

        const applyNewRating = (newValue, e) => {
            e.stopPropagation();
            item.rating = normalizeRating(newValue);
            persistItems();
            renderCatalog();
        };

        halfBtn.addEventListener("click", e => applyNewRating(halfValue, e));
        fullBtn.addEventListener("click", e => applyNewRating(fullValue, e));

        starBox.appendChild(baseSymbol);
        starBox.appendChild(fillLayer);
        starBox.appendChild(halfBtn);
        starBox.appendChild(fullBtn);
        wrap.appendChild(starBox);
    }

    const valueLabel = document.createElement("span");
    valueLabel.className = "rating-value";
    valueLabel.textContent = `${currentRating.toFixed(1)}`;
    wrap.appendChild(valueLabel);

    return wrap;
}

function syncAdminState() {
    document.body.classList.toggle("admin-mode", isAdminMode);
    if (isAdminMode) {
        openLoginBtn.classList.add("hidden");
        logoutBtn.classList.remove("hidden");
        adminPanel.classList.remove("hidden");
    } else {
        openLoginBtn.classList.remove("hidden");
        logoutBtn.classList.add("hidden");
        adminPanel.classList.add("hidden");
    }
}

// ===== Переключение страниц каталога (по 8 карточек) =====
const PAGE_SIZE = 8;
let currentPage = 0;
let pageBusy = false;

const pagerStyle = document.createElement("style");
pagerStyle.textContent = `
.catalog-grid { transition: opacity .16s ease, transform .16s ease; }
.catalog-grid.page-out { opacity: 0; transform: translateX(var(--shift, 0px)); }
.catalog-pager { display: flex; justify-content: center; align-items: center; gap: 6px; margin: 22px auto 8px; width: fit-content; padding: 8px 14px; background: rgba(255,255,255,.92); border-radius: 999px; box-shadow: 0 4px 16px rgba(0,0,0,.18); }
.catalog-pager.hidden { display: none; }
.pg-btn { min-width: 38px; height: 38px; padding: 0 10px; border: none; border-radius: 999px; background: transparent; color: #222; font-size: 15px; font-weight: 700; cursor: pointer; transition: background .15s, color .15s, transform .15s; }
.pg-btn:hover:not(:disabled):not(.active) { background: #e5e7eb; }
.pg-btn:active:not(:disabled) { transform: scale(.94); }
.pg-btn.active { background: #222; color: #fff; cursor: default; }
.pg-btn:disabled { opacity: .35; cursor: not-allowed; }
.pg-arrow { font-size: 20px; line-height: 1; }
@media (prefers-reduced-motion: reduce) { .catalog-grid { transition: none; } }
`;
document.head.appendChild(pagerStyle);

const pager = document.createElement("nav");
pager.id = "catalogPager";
pager.className = "catalog-pager hidden";
pager.setAttribute("aria-label", "Страницы каталога");
catalogGrid.after(pager);

function pageCount() {
    return Math.max(1, Math.ceil(items.length / PAGE_SIZE));
}

function pageItems() {
    currentPage = Math.min(currentPage, pageCount() - 1);
    return items.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
}

function goToPage(n) {
    n = Math.max(0, Math.min(pageCount() - 1, n));
    if (n === currentPage || pageBusy) return;
    const dir = n > currentPage ? 1 : -1;
    pageBusy = true;
    catalogGrid.style.setProperty("--shift", `${-24 * dir}px`);
    catalogGrid.classList.add("page-out");
    setTimeout(() => {
        // меняем карточки, пока сетка невидима, и выезжаем с другой стороны
        catalogGrid.style.transition = "none";
        catalogGrid.style.setProperty("--shift", `${24 * dir}px`);
        currentPage = n;
        renderCatalog();
        void catalogGrid.offsetWidth;
        catalogGrid.style.transition = "";
        catalogGrid.classList.remove("page-out");
        setTimeout(() => { pageBusy = false; }, 160);
    }, 160);
}

function renderPager() {
    const total = pageCount();
    const hide = isAdminMode || total < 2;
    pager.classList.toggle("hidden", hide);
    pager.replaceChildren();
    if (hide) return;

    const makeBtn = (label, aria, page, extraClass, disabled) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pg-btn " + extraClass;
        b.textContent = label;
        b.setAttribute("aria-label", aria);
        b.disabled = disabled;
        b.addEventListener("click", () => goToPage(page));
        return b;
    };

    pager.appendChild(makeBtn("‹", "Предыдущая страница", currentPage - 1, "pg-arrow", currentPage === 0));
    for (let i = 0; i < total; i++) {
        const active = i === currentPage;
        const b = makeBtn(String(i + 1), "Страница " + (i + 1), i, "pg-num" + (active ? " active" : ""), false);
        if (active) b.setAttribute("aria-current", "page");
        pager.appendChild(b);
    }
    pager.appendChild(makeBtn("›", "Следующая страница", currentPage + 1, "pg-arrow", currentPage === total - 1));
}

function renderCatalog() {

    catalogGrid.innerHTML = "";
    renderPager();
    if (isAdminMode) return renderAdmin();

    pageItems().forEach(item => {
        const cardEl = document.createElement("article");
        cardEl.className = item.featured ? "product-card featured" : "product-card";

        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = item.favorite ? "fav-btn active" : "fav-btn";
        favBtn.textContent = item.favorite ? "♥" : "♡";
        favBtn.addEventListener("click", e => {
            e.stopPropagation();
            item.favorite = !item.favorite;
            persistItems();
            renderCatalog();
        });

        const imgBox = document.createElement("div");
        imgBox.className = "img-box";

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        img.referrerPolicy = "no-referrer";
        img.addEventListener("error", () => {
            // 1-я попытка: загрузить фото через прокси-сервис (обходит блокировку чужих сайтов)
            if (!img.dataset.proxied && /^https?:/.test(item.image)) {
                img.dataset.proxied = "1";
                img.src = "https://wsrv.nl/?url=" + encodeURIComponent(item.image) + "&w=600&h=600&fit=contain";
                return;
            }
            // 2-я попытка: заглушка
            if (!img.src.endsWith("icons/box.svg")) img.src = "icons/box.svg";
        });
        imgBox.appendChild(img);

        const badgesRow = document.createElement("div");
        badgesRow.className = "badges-row";

        if (item.discount) {
            const disc = document.createElement("span");
            disc.className = "badge badge-discount";
            disc.textContent = item.discount;
            badgesRow.appendChild(disc);
        }

        if (item.tag) {
            const tagEl = document.createElement("span");
            tagEl.className = item.tag === "Чудова пропозиція" ? "badge badge-offer" : "badge badge-new";
            tagEl.textContent = item.tag;
            badgesRow.appendChild(tagEl);
        }

        const brandEl = document.createElement("div");
        brandEl.className = "brand-text";
        brandEl.textContent = item.brand;

        const titleEl = document.createElement("div");
        titleEl.className = "title-text";
        titleEl.textContent = item.title;

        const ratingEl = document.createElement("div");
        ratingEl.className = "rating-row";
        ratingEl.appendChild(renderStars(item));

        const priceBlock = document.createElement("div");
        priceBlock.className = "price-block";

        const priceEl = document.createElement("div");
        priceEl.className = "price-current";
        priceEl.textContent = `${item.price}$`;
        priceBlock.appendChild(priceEl);

        if (item.oldPrice) {
            const oldEl = document.createElement("div");
            oldEl.className = "price-old";
            oldEl.textContent = `${item.oldPrice}$`;
            priceBlock.appendChild(oldEl);
        }

        const metaList = document.createElement("div");
        metaList.className = "meta-list";

        const delivRow = document.createElement("div");
        delivRow.className = "meta-item";
        const delivDot = document.createElement("span");
        delivDot.className = "dot dot-red";
        const delivText = document.createElement("span");
        delivText.textContent = item.delivery;
        delivRow.appendChild(delivDot);
        delivRow.appendChild(delivText);

        const stockRow = document.createElement("div");
        stockRow.className = "meta-item";
        const stockDot = document.createElement("span");
        stockDot.className = "dot dot-green";
        const stockText = document.createElement("span");
        stockText.textContent = item.stock;
        stockRow.appendChild(stockDot);
        stockRow.appendChild(stockText);

        metaList.appendChild(delivRow);
        metaList.appendChild(stockRow);

        cardEl.appendChild(favBtn);
        cardEl.appendChild(imgBox);
        cardEl.appendChild(badgesRow);
        cardEl.appendChild(brandEl);
        cardEl.appendChild(titleEl);
        cardEl.appendChild(ratingEl);
        cardEl.appendChild(priceBlock);
        cardEl.appendChild(metaList);

        catalogGrid.appendChild(cardEl);
    });
}

function removeCard(id) {
    items = items.filter(c => c.id !== id);
    if (!persistItems()) return initItems();
    renderCatalog();
    notify('Товар удалён');
}

function startAddCard() {
    editModalTitle.textContent = "Новая карточка";
    editId.value = "";
    editBrand.value = "";
    editTitle.value = "";
    editPrice.value = "60";
    editOldPrice.value = "100";
    editDiscount.value = "-40%";
    editTag.value = "Новинка";
    editRating.value = "5";
    editDelivery.value = "Доставка";
    editStock.value = "В наявності";
    editImgPath.value = "icons/box.svg";
    editImgFile.value = "";
    editFeatured.checked = false;
    editModal.classList.remove("hidden");
    editBrand.focus();
}

function startEditCard(item) {
    editModalTitle.textContent = "Редактировать карточку";
    editId.value = String(item.id);
    editBrand.value = item.brand;
    editTitle.value = item.title;
    editPrice.value = String(item.price);
    editOldPrice.value = item.oldPrice ? String(item.oldPrice) : "";
    editDiscount.value = item.discount || "";
    editTag.value = item.tag || "";
    editRating.value = String(item.rating ?? 5);
    editDelivery.value = item.delivery || "Доставка";
    editStock.value = item.stock || "В наявності";
    editImgPath.value = item.image || "";
    editImgFile.value = "";
    editFeatured.checked = Boolean(item.featured);
    editModal.classList.remove("hidden");
    editBrand.focus();
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

openLoginBtn.addEventListener("click", () => {
    loginError.classList.add("hidden");
    loginInput.value = "";
    passInput.value = "";
    loginModal.classList.remove("hidden");
    loginInput.focus();
});

cancelLoginBtn.addEventListener("click", () => {
    loginModal.classList.add("hidden");
});

loginForm.addEventListener("submit", e => {
    e.preventDefault();
    if (loginInput.value.trim() === ADMIN_USER && passInput.value === ADMIN_PASSWORD) {
        isAdminMode = true;
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        loginModal.classList.add("hidden");
        syncAdminState();
        renderCatalog();
    } else {
        loginError.classList.remove("hidden");
    }
});

logoutBtn.addEventListener("click", () => {
    isAdminMode = false;
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    syncAdminState();
    renderCatalog();
});

addCardBtn.addEventListener("click", startAddCard);

resetCardsBtn.addEventListener("click", () => {
    ask("Сбросить каталог?", "Все правки и добавленные товары будут потеряны.", "Сбросить", () => {
        localStorage.removeItem(STORAGE_KEY);
        initItems();
        resetView();
        notify("Исходный каталог восстановлен");
    });
});

cancelEditBtn.addEventListener("click", () => {
    editModal.classList.add("hidden");
});

editForm.addEventListener("submit", async e => {
    e.preventDefault();

    if (!editBrand.value.trim() || !editTitle.value.trim()) return notify("Заполните бренд и название");
    if (editOldPrice.value && Number(editOldPrice.value) <= Number(editPrice.value)) {
        return notify("Старая цена должна быть выше текущей");
    }
    if (editDiscount.value.trim() && !/^-?([1-9]\d?|100)%$/.test(editDiscount.value.trim())) {
        return notify("Укажите скидку от 1% до 100% или очистите поле");
    }
    let imgValue = editImgPath.value.trim() || "icons/box.svg";
    const uploadedFile = editImgFile.files[0];
    if (uploadedFile) {
        imgValue = await fileToDataUrl(uploadedFile);
    }

    const payload = {
        brand: editBrand.value.trim(),
        title: editTitle.value.trim(),
        price: Number(editPrice.value),
        oldPrice: editOldPrice.value ? Number(editOldPrice.value) : null,
        discount: editDiscount.value.trim().replace(/^(?=\d)/, "-"),
        tag: editTag.value,
        rating: normalizeRating(editRating.value),
        delivery: editDelivery.value.trim() || "Доставка",
        stock: editStock.value.trim() || "В наявності",
        image: imgValue,
        featured: editFeatured.checked
    };

    const targetId = editId.value ? Number(editId.value) : null;
    if (targetId !== null) {
        const found = items.find(c => c.id === targetId);
        if (found) {
            Object.assign(found, payload);
        }
    } else {
        const nextId = items.length > 0 ? Math.max(...items.map(c => c.id)) + 1 : 1;
        items.push(new Card({ id: nextId, ...payload, favorite: false }));
    }

    if (!persistItems()) return initItems();
    resetView();
    notify(targetId === null ? "Товар добавлен" : "Изменения сохранены");
    editModal.classList.add("hidden");
    renderCatalog();
});

initItems();
syncAdminState();
renderCatalog();