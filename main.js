const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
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
}

function updateNavigation() {
  menuButton.hidden = !mobile.matches;
  setMenuOpen(false);
}

updateNavigation();
mobile.addEventListener('change', updateNavigation);
menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') === 'false');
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
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const whatsappFloat = document.querySelector('.whatsapp-float');
const dockSections = document.querySelectorAll('.service-list, .contact-page-message, .career-process');
if (dockSections.length) {
  const visibleSections = new Set();
  const sectionVisibility = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visibleSections.add(target);
      else visibleSections.delete(target);
    });
    whatsappFloat.classList.toggle('whatsapp-float--docked', visibleSections.size > 0);
  });
  dockSections.forEach((section) => sectionVisibility.observe(section));
}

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
