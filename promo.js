(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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