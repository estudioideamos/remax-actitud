const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
const header = menuButton.closest('.header');
const headerBrand = header.querySelector('.brand');
const headerLogo = headerBrand.querySelector('img');
const defaultLogo = headerLogo.getAttribute('src');
const whatsappFloat = document.querySelector('.whatsapp-float');
const pageRegions = document.querySelectorAll('body > .skip-link, body > main, body > footer');
const mobile = window.matchMedia('(max-width: 900px)');
const compactFooter = window.matchMedia('(max-width: 680px)');
const footerGroups = document.querySelectorAll('.footer-group');

function updateFooterGroups() {
  footerGroups.forEach((group) => { group.open = !compactFooter.matches; });
}

updateFooterGroups();
compactFooter.addEventListener('change', updateFooterGroups);

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  navigation.hidden = mobile.matches && !open;
  pageRegions.forEach((region) => { region.inert = open; });
  document.documentElement.toggleAttribute('data-menu-open', open);

  if (open) {
    header.setAttribute('role', 'dialog');
    header.setAttribute('aria-modal', 'true');
    header.setAttribute('aria-label', 'Menú principal');
    headerLogo.src = 'assets/remax-actitud-claro.png';
    header.append(whatsappFloat);
  } else if (header.contains(whatsappFloat)) {
    header.removeAttribute('role');
    header.removeAttribute('aria-modal');
    header.removeAttribute('aria-label');
    headerLogo.src = defaultLogo;
    header.after(whatsappFloat);
  }
}

function updateNavigation() {
  menuButton.hidden = !mobile.matches;
  setMenuOpen(false);
}

updateNavigation();
mobile.addEventListener('change', updateNavigation);
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'false';
  setMenuOpen(open);
  if (open) menuButton.focus({ preventScroll: true });
});
headerBrand.addEventListener('click', () => {
  if (menuButton.getAttribute('aria-expanded') === 'true') setMenuOpen(false);
});
navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (mobile.matches && link) {
    setMenuOpen(false);
    if (link.origin === window.location.origin && link.pathname === window.location.pathname) {
      const section = document.getElementById(link.hash.slice(1));
      if (section) {
        section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
      }
    }
  }
});
document.addEventListener('keydown', (event) => {
  if (menuButton.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') {
    setMenuOpen(false);
    menuButton.focus({ preventScroll: true });
  }
  if (event.key === 'Tab') {
    const items = header.querySelectorAll('a[href], button');
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

const marquees = document.querySelectorAll('[data-marquee]');
if (marquees.length) {
  const marqueeVisibility = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.toggleAttribute('data-in-view', isIntersecting);
    });
  });

  marquees.forEach((marquee) => {
    const list = marquee.querySelector('.marquee-list');
    const toggle = marquee.querySelector('.marquee-toggle');
    const repeat = list.cloneNode(true);
    repeat.setAttribute('aria-hidden', 'true');
    repeat.removeAttribute('aria-label');
    repeat.classList.add('marquee-repeat');
    list.after(repeat);
    toggle.hidden = false;
    marquee.setAttribute('data-motion', '');
    toggle.addEventListener('click', () => {
      const paused = marquee.toggleAttribute('data-paused');
      const action = paused ? 'Reanudar' : 'Pausar';
      toggle.setAttribute('aria-label', `${action} cinta de ${marquee.dataset.marquee}`);
    });
    marqueeVisibility.observe(marquee);
  });
}

function setUpContactForm(form) {
  const topic = form.elements.tema;
  const contactLink = document.querySelector('.contact-primary');
  const whatsappUrl = contactLink.href;
  const requestedTopic = new URLSearchParams(window.location.search).get('consulta');

  function updateWhatsAppLinks() {
    const url = new URL(whatsappUrl);
    const message = topic.selectedOptions[0].dataset.message;
    if (message) url.searchParams.set('text', message);
    contactLink.href = url.href;
    whatsappFloat.href = url.href;
  }

  if (Array.from(topic.options).some((option) => option.value === requestedTopic)) {
    topic.value = requestedTopic;
    updateWhatsAppLinks();
  }
  topic.addEventListener('change', updateWhatsAppLinks);
  form.hidden = false;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const name = fields.get('nombre').trim();
    const message = fields.get('mensaje').trim();
    const requiredFields = [[form.elements.nombre, name], [form.elements.mensaje, message]];
    for (const [field, value] of requiredFields) {
      if (!value) {
        field.value = '';
        field.reportValidity();
        return;
      }
    }

    const url = new URL(whatsappUrl);
    const motive = topic.selectedOptions[0].text;
    const email = fields.get('email')?.trim();
    const replyTo = email ? `\nCorreo: ${email}` : '';
    url.searchParams.set('text', `Hola, soy ${name}.\nMotivo: ${motive}.${replyTo}\n\n${message}`);
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

const contactForm = document.querySelector('.contact-form');
if (contactForm) setUpContactForm(contactForm);
