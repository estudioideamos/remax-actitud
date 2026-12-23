const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
const mobile = window.matchMedia('(max-width: 900px)');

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
    const section = document.querySelector(link.hash);
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const whatsappFloat = document.querySelector('.whatsapp-float');
const serviceList = document.querySelector('.service-list');
const serviceVisibility = new IntersectionObserver(([entry]) => {
  whatsappFloat.classList.toggle('whatsapp-float--docked', entry.isIntersecting);
});
serviceVisibility.observe(serviceList);

const contactForm = document.querySelector('.contact-form');
const topic = document.querySelector('#tema');
const whatsappUrl = document.querySelector('.contact-primary').href;

contactForm.hidden = false;
document.querySelectorAll('[data-topic]').forEach((link) => {
  link.addEventListener('click', () => {
    topic.value = link.dataset.topic;
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(contactForm);
  const name = fields.get('nombre').trim();
  const message = fields.get('mensaje').trim();
  const requiredFields = [[contactForm.elements.nombre, name], [contactForm.elements.mensaje, message]];
  for (const [field, value] of requiredFields) {
    if (!value) {
      field.value = '';
      field.reportValidity();
      return;
    }
  }

  const url = new URL(whatsappUrl);
  url.searchParams.set('text', `Hola, soy ${name}.\nMotivo: ${fields.get('tema')}.\n\n${message}`);
  window.open(url, '_blank', 'noopener,noreferrer');
});
