// cards.js
// Interactive 3D tilt + chroma + blur effect for .feature and .testimonial cards
// Respect prefers-reduced-motion and disable on small touch devices

(function(){
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isTouch || reduceMotion) return; // don't run heavy effects on touch or reduced motion

  const cards = Array.from(document.querySelectorAll('.feature, .testimonial'));
  if (!cards.length) return;

  // Enhance each card: wrap content in .card-content and add chroma layer
  cards.forEach(card => {
    if (card.querySelector('.card-content')) return; // already enhanced

    const content = document.createElement('div');
    content.className = 'card-content';
    // move children into content
    while (card.firstChild) content.appendChild(card.firstChild);
    card.appendChild(content);

    const chroma = document.createElement('div');
    chroma.className = 'chroma';
    card.appendChild(chroma);

    // initial GPU hint
    card.style.transformStyle = 'preserve-3d';
    card.style.willChange = 'transform';

    // event handlers
    let rect = null;

    function onMove(e) {
      const evt = (e.touches && e.touches[0]) || e;
      rect = rect || card.getBoundingClientRect();
      const px = (evt.clientX - rect.left) / rect.width;
      const py = (evt.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * 20; // -10..10 deg
      const rotateX = (0.5 - py) * 14; // -7..7 deg
      const translateZ = 12;

      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

      // chroma layers: offset and blur based on distance from center
      const offsetX = (px - 0.5) * 30;
      const offsetY = (py - 0.5) * 20;
      chroma.style.transform = `translate3d(${offsetX}px, ${offsetY}px, -6px) scale(1.06)`;
      chroma.style.filter = `blur(${6 - Math.hypot(offsetX,offsetY)/12}px) saturate(1.2)`;

      // subtle parallax on content
      content.style.transform = `translate3d(${ -offsetX/6 }px, ${ -offsetY/6 }px, ${translateZ}px)`;
    }

    function onEnter() {
      rect = card.getBoundingClientRect();
      card.classList.add('is-active');
      card.style.transition = 'transform 220ms cubic-bezier(.2,.9,.3,1)';
    }
    function onLeave() {
      rect = null;
      card.classList.remove('is-active');
      card.style.transition = 'transform 600ms cubic-bezier(.2,.9,.3,1)';
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      chroma.style.transform = 'translate3d(0,0,-6px) scale(1.02)';
      chroma.style.filter = 'blur(5px) saturate(1.05)';
      content.style.transform = 'translate3d(0,0,8px)';
    }

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);

    // keyboard focus accessibility: simulate enter/leave on focus/blur
    card.setAttribute('tabindex', '0');
    card.addEventListener('focus', onEnter);
    card.addEventListener('blur', onLeave);

  });

})();
