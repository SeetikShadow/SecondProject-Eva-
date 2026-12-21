function initDropZone() {
    const input = document.getElementById('editImgFile');
    const pathInput = document.getElementById('editImgPath');
    const editModal = document.getElementById('editModal');
    if (!input || !pathInput || !editModal) return;

    const MAX_BYTES = 1.5 * 1024 * 1024;
    const field = input.closest('.form-field');

    input.classList.add('hidden');
    field.insertAdjacentHTML('beforeend', `
        <div id="dropZone" class="dropzone" tabindex="0" role="button" aria-label="Загрузить фото">
            <div class="dz-thumb"><span>⇪</span><img alt="" class="hidden"></div>
            <div class="dz-text">
                <b>Перетащите фото сюда</b>
                <span>или нажмите, чтобы выбрать файл</span>
                <em></em>
            </div>
            <button type="button" class="dz-clear hidden" title="Убрать фото" aria-label="Убрать фото">✕</button>
        </div>`);

    const zone = document.getElementById('dropZone');
    const icon = zone.querySelector('.dz-thumb span');
    const img = zone.querySelector('.dz-thumb img');
    const note = zone.querySelector('em');
    const clearBtn = zone.querySelector('.dz-clear');
    let blobUrl = '';

    function dropBlob() {
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        blobUrl = '';
    }

    function showImage(src) {
        if (!src) {
            img.classList.add('hidden');
            icon.classList.remove('hidden');
            return;
        }
        img.onload = () => {
            img.classList.remove('hidden');
            icon.classList.add('hidden');
        };
        img.onerror = () => {
            img.classList.add('hidden');
            icon.classList.remove('hidden');
        };
        img.src = src;
    }

    function showCurrent() {
        dropBlob();
        zone.classList.remove('error');
        clearBtn.classList.add('hidden');
        pathInput.required = true;
        const path = pathInput.value.trim();
        const isData = path.startsWith('data:');
        note.textContent = path && !isData ? 'Сейчас: ' + path : '';
        showImage(path);
    }

    function fail(text) {
        input.value = '';
        showCurrent();
        zone.classList.add('error');
        note.textContent = text;
    }

    function setFile(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) return fail('Нужен файл-картинка (png, jpg, webp…)');
        if (file.size > MAX_BYTES) return fail('Файл больше 1.5 МБ — положите его в папку image и укажите путь');

        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;

        dropBlob();
        blobUrl = URL.createObjectURL(file);
        zone.classList.remove('error');
        clearBtn.classList.remove('hidden');
        pathInput.required = false;
        note.textContent = `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} КБ`;
        showImage(blobUrl);
    }

    zone.addEventListener('click', e => {
        if (e.target.closest('.dz-clear')) return;
        input.click();
    });
    zone.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            input.click();
        }
    });
    input.addEventListener('change', () => {
        if (input.files[0]) setFile(input.files[0]);
        else showCurrent();
    });
    clearBtn.addEventListener('click', e => {
        e.stopPropagation();
        input.value = '';
        showCurrent();
    });

    ['dragenter', 'dragover'].forEach(type => zone.addEventListener(type, e => {
        e.preventDefault();
        zone.classList.add('over');
    }));
    zone.addEventListener('dragleave', e => {
        if (!zone.contains(e.relatedTarget)) zone.classList.remove('over');
    });
    zone.addEventListener('drop', e => {
        e.preventDefault();
        zone.classList.remove('over');
        setFile(e.dataTransfer.files[0]);
    });
    ['dragover', 'drop'].forEach(type => window.addEventListener(type, e => e.preventDefault()));

    pathInput.addEventListener('input', () => {
        if (!input.files[0]) showCurrent();
    });

    new MutationObserver(() => {
        if (editModal.classList.contains('hidden')) dropBlob();
        else showCurrent();
    }).observe(editModal, { attributes: true, attributeFilter: ['class'] });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDropZone);
else initDropZone();