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
  const services = navigation.querySelector('.nav-services');
  const servicesButton = services.querySelector('.nav-services-trigger');
  const servicesPanel = services.querySelector('.nav-services-panel');

  function setServicesOpen(open) {
    servicesButton.setAttribute('aria-expanded', String(open));
    servicesPanel.hidden = !open;
  }

  function setMenuOpen(open) {
    if (!open) setServicesOpen(false);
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
  services.querySelector('.nav-services-fallback').hidden = true;
  servicesButton.hidden = false;
  servicesButton.addEventListener('click', () => setServicesOpen(servicesPanel.hidden));
  services.addEventListener('focusout', ({ relatedTarget }) => {
    if (!mobile.matches && !services.contains(relatedTarget)) setServicesOpen(false);
  });
  document.addEventListener('pointerdown', ({ target }) => {
    if (!mobile.matches && !services.contains(target)) setServicesOpen(false);
  });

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
    if (event.key === 'Escape' && !servicesPanel.hidden) {
      setServicesOpen(false);
      servicesButton.focus({ preventScroll: true });
      return;
    }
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

function keepDisclosuresClear() {
  if (!('IntersectionObserver' in window)) return;

  const visibleSections = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleSections.add(target);
      else visibleSections.delete(target);
    }
    document.documentElement.toggleAttribute('data-disclosures-in-view', visibleSections.size > 0);
  });
  document.querySelectorAll('.service-faq, .footer').forEach((section) => observer.observe(section));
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

function setUpContactForm(form, whatsappLink) {
  const { tema: topic, nombre, mensaje, email, website } = form.elements;
  const contactLink = document.querySelector('.contact-primary');
  const whatsappUrl = contactLink.href;
  const submit = form.querySelector('button[type="submit"]');
  const requestedTopic = new URLSearchParams(window.location.search).get('consulta');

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
keepDisclosuresClear();
setUpMarquees();

const contactForm = document.querySelector('.contact-form');
if (contactForm) setUpContactForm(contactForm, whatsappLink);
