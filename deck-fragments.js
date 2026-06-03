/**
 * deck-fragments.js · revelação por etapa sobre o <deck-stage>.
 *
 * Elementos com a classe .frag começam ocultos. As setas →/Space/PgDn
 * revelam o próximo .frag do slide ativo; ←/PgUp escondem o último.
 * Quando não há mais fragmentos a revelar, a tecla volta ao deck-stage
 * e troca de slide normalmente.
 *
 * Captura o keydown na fase de captura (antes do listener do deck-stage,
 * que escuta no window em bubble) e usa stopImmediatePropagation para
 * consumir a tecla apenas quando ainda há um fragmento pendente.
 */
(() => {
  const frags = (slide) => Array.from(slide.querySelectorAll('.frag'));
  const activeSlide = () => document.querySelector('section.slide[data-deck-active]');

  function showNext(slide) {
    const next = frags(slide).find((el) => !el.classList.contains('is-shown'));
    if (next) { next.classList.add('is-shown'); return true; }
    return false;
  }
  function hideLast(slide) {
    const shown = frags(slide).filter((el) => el.classList.contains('is-shown'));
    if (shown.length) { shown[shown.length - 1].classList.remove('is-shown'); return true; }
    return false;
  }

  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const slide = activeSlide();
    if (!slide) return;

    const k = e.key;
    const fwd = (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Spacebar');
    const back = (k === 'ArrowLeft' || k === 'PageUp');

    if (fwd && showNext(slide)) { e.preventDefault(); e.stopImmediatePropagation(); }
    else if (back && hideLast(slide)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true); // fase de captura: roda antes do deck-stage

  // Direção da navegação define o estado inicial dos fragmentos.
  document.addEventListener('slidechange', (e) => {
    const { slide, index, previousIndex } = e.detail || {};
    if (!slide) return;
    const f = frags(slide);
    if (!f.length) return;
    if (previousIndex !== -1 && previousIndex > index) {
      // entrou voltando: mostra tudo
      f.forEach((el) => el.classList.add('is-shown'));
    } else {
      // avançando ou init: esconde tudo
      f.forEach((el) => el.classList.remove('is-shown'));
    }
  });
})();
