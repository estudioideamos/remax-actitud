function setUpNavigation(whatsappLink) {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.nav');
  const header = menuButton.closest('.header');
  const brand = header.querySelector('.brand');
  const logo = brand.querySelector('img');
  const defaultLogo = logo.getAttribute('src');
  const pageRegions = document.querySelectorAll('body > .skip-link, body > main, body > footer');
  const mobile = window.matchMedia('(max-width: 900px)');
  const isOpen = () => menuButton.getAttribute('aria-expanded') === 'true';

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
      logo.src = 'assets/remax-actitud-claro.png';
      header.append(whatsappLink);
    } else if (header.contains(whatsappLink)) {
      ['role', 'aria-modal', 'aria-label'].forEach((attribute) => header.removeAttribute(attribute));
      logo.src = defaultLogo;
      header.after(whatsappLink);
    }
  }

  function updateNavigation() {
    menuButton.hidden = !mobile.matches;
    setMenuOpen(false);
  }

  updateNavigation();
  mobile.addEventListener('change', updateNavigation);

  menuButton.addEventListener('click', () => {
    const open = !isOpen();
    setMenuOpen(open);
    if (open) menuButton.focus({ preventScroll: true });
  });

  brand.addEventListener('click', () => {
    if (isOpen()) setMenuOpen(false);
  });

  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!isOpen() || !link) return;

    setMenuOpen(false);
    if (link.origin !== window.location.origin || link.pathname !== window.location.pathname) return;
    const section = document.getElementById(link.hash.slice(1));
    if (section) {
      section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      setMenuOpen(false);
      menuButton.focus({ preventScroll: true });
    } else if (event.key === 'Tab') {
      const items = header.querySelectorAll('a[href], button');
      const first = items[0];
      const last = items[items.length - 1];
      const edge = event.shiftKey ? first : last;
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
  });
}

function setUpStickyHeader() {
  const root = document.documentElement;

  function updateHeaderSize() {
    const compact = root.hasAttribute('data-header-compact');
    const scrolled = window.scrollY > (compact ? 56 : 100);
    if (scrolled !== compact) root.toggleAttribute('data-header-compact', scrolled);
  }

  updateHeaderSize();
  window.addEventListener('scroll', updateHeaderSize, { passive: true });
  window.addEventListener('pageshow', updateHeaderSize);
}

function setUpFooter() {
  const compact = window.matchMedia('(max-width: 680px)');
  const groups = document.querySelectorAll('.footer-group');
  const updateFooter = () => groups.forEach((group) => { group.open = !compact.matches; });

  updateFooter();
  compact.addEventListener('change', updateFooter);
}

function keepControlsClear() {
  if (!('IntersectionObserver' in window)) return;

  const visibleSections = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleSections.add(target);
      else visibleSections.delete(target);
    }
    document.documentElement.toggleAttribute('data-disclosures-in-view', visibleSections.size > 0);
  });
  document.querySelectorAll('.service-faq, .footer, .office-gallery, .zones-search, .contact-page-layout, .services')
    .forEach((section) => observer.observe(section));
}

function setUpMarquees() {
  const marquees = document.querySelectorAll('[data-marquee]');
  if (!marquees.length) return;

  const visibility = new IntersectionObserver((entries) => {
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

    visibility.observe(marquee);
  });
}

function setUpOfficeGallery(gallery) {
  const track = gallery.querySelector('.office-gallery-grid');
  const slides = [...track.querySelectorAll('figure')];
  const controls = gallery.querySelector('.office-gallery-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const status = controls.querySelector('[role="status"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  function updateControls() {
    current = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    previous.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current === slides.length - 1));
    const caption = slides[current].querySelector('figcaption').textContent;
    const label = `${caption} · ${current + 1} de ${slides.length}`;
    if (status.textContent !== label) status.textContent = label;
  }

  function moveBy(offset) {
    const index = Math.max(0, Math.min(slides.length - 1, current + offset));
    track.scrollTo({ left: index * track.clientWidth, behavior: motion.matches ? 'instant' : 'smooth' });
  }

  track.tabIndex = 0;
  track.setAttribute('role', 'region');
  track.setAttribute('aria-label', 'Fotos de la oficina');
  gallery.dataset.carousel = '';
  controls.hidden = false;
  updateControls();
  track.addEventListener('scroll', updateControls, { passive: true });
  previous.addEventListener('click', () => moveBy(-1));
  next.addEventListener('click', () => moveBy(1));
  track.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    moveBy(event.key === 'ArrowLeft' ? -1 : 1);
  });
}

function setUpZoneTabs(tabList) {
  const tabs = [...tabList.querySelectorAll('button')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  let selected = 0;

  function select(index) {
    for (const [position, tab] of tabs.entries()) {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    }
    panels[index].dataset.direction = index < selected ? 'back' : 'forward';
    selected = index;
  }

  tabList.setAttribute('role', 'tablist');
  tabList.nextElementSibling.dataset.tabPanels = '';
  for (const [index, tab] of tabs.entries()) {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      select(destinations[event.key]);
      tabs[selected].focus();
    });
  }
  select(0);
  tabList.hidden = false;
}

function setUpCopyButtons() {
  if (!navigator.clipboard?.writeText) return;

  document.querySelectorAll('[data-copy]').forEach((button) => {
    const source = document.getElementById(button.dataset.copy);
    const status = button.parentElement.querySelector('[role="status"]');
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        status.textContent = 'Copiado';
      } catch {
        status.textContent = 'Seleccioná el texto para copiarlo.';
      }
    });
  });
}

function setUpSaleGuide(guide) {
  const photo = guide.querySelector('.service-guide-photo');
  const step = photo.parentElement;
  const layout = guide.firstElementChild;
  const desktop = window.matchMedia('(min-width: 901px)');
  const update = () => (desktop.matches ? layout : step).append(photo);
  update();
  desktop.addEventListener('change', update);
}

function setUpFieldErrors(form) {
  const messages = {
    nombre: 'Ingresá tu nombre.',
    email: 'Ingresá un correo electrónico válido.',
    mensaje: 'Escribí tu mensaje.',
  };

  for (const field of form.querySelectorAll('.form-field :is(input, textarea)')) {
    const error = document.createElement('p');
    const description = field.getAttribute('aria-describedby');
    error.className = 'field-error';
    error.id = `${field.id}-error`;
    error.hidden = true;
    field.after(error);

    const updateError = () => {
      const valid = field.validity.valid;
      error.hidden = valid;
      error.textContent = valid ? '' : messages[field.name];
      if (valid) field.removeAttribute('aria-invalid');
      else field.setAttribute('aria-invalid', 'true');
      const references = [description, valid ? '' : error.id].filter(Boolean).join(' ');
      if (references) field.setAttribute('aria-describedby', references);
      else field.removeAttribute('aria-describedby');
    };
    field.addEventListener('invalid', updateError);
    field.addEventListener('input', () => {
      if (!error.hidden) updateError();
    });
  }
}

function setUpContactForm(form, whatsappLink) {
  const { tema: topic, nombre, mensaje, email, website } = form.elements;
  const contactLink = document.querySelector('.contact-primary');
  const whatsappUrl = contactLink.href;
  const submit = form.querySelector('button[type="submit"]');
  const requestedTopic = new URLSearchParams(window.location.search).get('consulta');
  setUpFieldErrors(form);

  function updateWhatsAppLinks() {
    const url = new URL(whatsappUrl);
    const message = topic.selectedOptions[0].dataset.message;
    if (message) url.searchParams.set('text', message);
    contactLink.href = url.href;
    whatsappLink.href = url.href;
  }

  if (Array.from(topic.options).some((option) => option.value === requestedTopic)) {
    topic.value = requestedTopic;
    updateWhatsAppLinks();
  }
  topic.addEventListener('change', updateWhatsAppLinks);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (website.value || submit.disabled) return;

    for (const field of [nombre, mensaje]) {
      field.value = field.value.trim();
      if (!field.reportValidity()) return;
    }

    const url = new URL(whatsappUrl);
    const motive = topic.selectedOptions[0].text;
    const replyAddress = email?.value.trim();
    const replyTo = replyAddress ? `\nCorreo: ${replyAddress}` : '';
    url.searchParams.set('text', `Hola, soy ${nombre.value}.\nMotivo: ${motive}.${replyTo}\n\n${mensaje.value}`);

    submit.disabled = true;
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => { submit.disabled = false; }, 1500);
  });

  form.hidden = false;
}

const whatsappLink = document.querySelector('.whatsapp-float');
setUpNavigation(whatsappLink);
setUpStickyHeader();
setUpFooter();
keepControlsClear();
setUpMarquees();
setUpCopyButtons();

const gallery = document.querySelector('.office-gallery-controls')?.closest('.office-gallery');
if (gallery) setUpOfficeGallery(gallery);
const zoneTabs = document.querySelector('.zone-tabs');
if (zoneTabs) setUpZoneTabs(zoneTabs);
const saleGuide = document.querySelector('.sale-page .service-guide');
if (saleGuide) setUpSaleGuide(saleGuide);

const contactForm = document.querySelector('.contact-form');
if (contactForm) setUpContactForm(contactForm, whatsappLink);
