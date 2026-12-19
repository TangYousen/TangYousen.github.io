(() => {
  const nav = document.querySelector('.contents');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let pending = false;
  let current = -1;

  function activationLine() {
    const mobile = matchMedia('(max-width: 780px)').matches;
    return Math.max(window.innerHeight * 0.3, mobile ? nav.getBoundingClientRect().bottom + 10 : 0);
  }

  function update() {
    pending = false;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    let next = 0;
    const marker = activationLine();
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= marker) next = i;
    }
    if (end > 3 && window.scrollY >= end - 3) next = sections.length - 1;

    // A section near the bottom can share a scroll position with the next section.
    // Honor the anchor clicked or loaded until the reader scrolls again.
    const targeted = sections.findIndex(section => '#' + section.id === location.hash);
    if (preferredAnchor !== null && targeted === preferredAnchor) next = targeted;
    if (next === current) return;

    links.forEach((link, i) => {
      if (i === next) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    current = next;
    if (nav.scrollWidth > nav.clientWidth) {
      const item = links[next];
      const left = item.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
      if (left < nav.scrollLeft) nav.scrollLeft = left - 3;
      else if (left + item.offsetWidth > nav.scrollLeft + nav.clientWidth) {
        nav.scrollLeft = left + item.offsetWidth - nav.clientWidth + 3;
      }
    }
  }

  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }

  function hashIndex() {
    const i = sections.findIndex(section => '#' + section.id === location.hash);
    return i < 0 ? null : i;
  }

  let preferredAnchor = hashIndex();
  let anchorScrollY = null;
  function setAnchor(index) {
    preferredAnchor = index;
    anchorScrollY = null;
    schedule();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (preferredAnchor === index) anchorScrollY = window.scrollY;
    }));
  }

  links.forEach((link, i) => link.addEventListener('click', event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setAnchor(i);
  }));
  window.addEventListener('hashchange', () => setAnchor(hashIndex()));
  window.addEventListener('scroll', () => {
    if (anchorScrollY !== null && Math.abs(window.scrollY - anchorScrollY) > 1) {
      preferredAnchor = null;
      anchorScrollY = null;
    }
    schedule();
  }, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', () => setAnchor(hashIndex()));
  schedule();
})();
