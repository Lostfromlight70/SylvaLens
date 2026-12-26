const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Home: opening photos change every 5 seconds ----------
const slides = [...document.querySelectorAll('.hero-photos img')];
if (slides.length > 1 && !still) {
    let current = 0;
    setInterval(() => {
        const next = (current + 1) % slides.length;
        if (!slides[next].src) slides[next].src = slides[next].dataset.src;
        slides[next].decode().then(() => {
            slides[current].classList.remove('active');
            slides[next].classList.add('active');
            current = next;
        }).catch(() => {});
    }, 5000);
}

// ---------- Home: pointing at a category shows its photo ----------
const names = [...document.querySelectorAll('.browse-list a')];
const previews = [...document.querySelectorAll('.browse-photo img')];
names.forEach((name, i) => {
    const show = () => {
        names.forEach((other, k) => other.classList.toggle('active', k === i));
        previews.forEach((photo, k) => photo.classList.toggle('active', k === i));
    };
    name.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') show(); });
    name.addEventListener('focus', show);
});

// ---------- Home: tidy the phone number before the form is sent ----------
const form = document.getElementById('contact-form');
if (form) {
    form.addEventListener('submit', () => {
        const phone = document.getElementById('phone');
        const value = phone.value.trim();
        if (value.startsWith('0')) phone.value = '+234 ' + value.slice(1);
        else if (!value.startsWith('+')) phone.value = (value.startsWith('234') ? '+' : '+234 ') + value;
    });
}

// ---------- Gallery pages: open a photo full screen ----------
const viewer = document.getElementById('viewer');
if (viewer) {
    const photos = [...document.querySelectorAll('.photo')];
    const picture = viewer.querySelector('img');
    const count = viewer.querySelector('output');
    let index = 0;

    const show = (i) => {
        index = (i + photos.length) % photos.length;
        const image = photos[index].querySelector('img');
        picture.src = image.src;
        picture.alt = image.alt;
        count.textContent = (index + 1) + ' / ' + photos.length;
    };

    photos.forEach((photo, i) => photo.addEventListener('click', () => {
        show(i);
        viewer.showModal();
        document.documentElement.style.overflow = 'hidden';
    }));
    viewer.addEventListener('close', () => {
        document.documentElement.style.overflow = '';
        photos[index].focus();
    });
    viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
    viewer.querySelector('.previous').addEventListener('click', () => show(index - 1));
    viewer.querySelector('.next').addEventListener('click', () => show(index + 1));
    viewer.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') show(index - 1);
        if (event.key === 'ArrowRight') show(index + 1);
    });

    // Swipe on phones
    let start = null;
    picture.addEventListener('touchstart', (event) => { start = event.touches.length === 1 ? event.touches[0].clientX : null; }, { passive: true });
    picture.addEventListener('touchend', (event) => {
        if (start === null) return;
        const moved = event.changedTouches[0].clientX - start;
        if (Math.abs(moved) > 45) show(index + (moved < 0 ? 1 : -1));
        start = null;
    });
}
