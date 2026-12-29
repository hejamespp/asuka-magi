// Keep the app's native controls and keyboard behavior. Mirror changing levels
// on the illuminated tracks, including programmatic replay and preset changes.
(() => {
  'use strict';
  const bind = () => {
    const byId = id => document.getElementById(id);
    // Keep the source selector and full settings reachable without scrolling
    // through every sound and character option. Preserve the existing handlers.
    const menu = byId('menu'), firstGroup = menu?.querySelector('h4');
    const all = byId('mPrefs'), source = byId('modeSeg')?.closest('.box');
    const moreHeading = all?.previousElementSibling;
    if (firstGroup && moreHeading?.dataset.en === 'More' &&
        all.nextElementSibling?.tagName === 'H4' && all.parentElement === menu) {
      moreHeading.hidden = true;
      firstGroup.before(all);
      all.classList.add('mc-settings');
    }
    const sourceHeading = source?.previousElementSibling;
    if (firstGroup && sourceHeading?.dataset.en === 'Source' &&
        source.parentElement === menu && firstGroup !== sourceHeading) {
      firstGroup.before(sourceHeading, source);
    }
    const sliders = document.querySelectorAll('footer input[type=range], #prefs input[type=range], #menu input[type=range]');
    const sync = slider => {
      const min = Number(slider.min || 0), max = Number(slider.max || 100);
      const value = slider.valueAsNumber;
      const ratio = max > min ? (value - min) / (max - min) : 0;
      const level = Math.round(10000 * Math.max(0, Math.min(ratio, 1))) / 100 + '%';
      if (slider.style.getPropertyValue('--mc-level') !== level) slider.style.setProperty('--mc-level', level);
      if (slider.id === 'seek') return;
      const label = slider.id === 'speed' ? value + '×' : Math.round(value * 100) + '%';
      const panel = slider.parentElement;
      if (panel.dataset.level === label) return;
      panel.dataset.level = label;
      slider.setAttribute('aria-valuetext', label);
    };
    const watch = (id, options, fn) => {
      const el = byId(id);
      if (el) new MutationObserver(fn).observe(el, options);
    };
    sliders.forEach(slider => {
      slider.addEventListener('input', () => sync(slider));
      if (slider.id === 'seek') {
        watch('pos', {childList:true, characterData:true, subtree:true}, () => sync(slider));
      } else if (slider.id === 'speed') {
        watch('sps', {attributes:true, attributeFilter:['class'], subtree:true}, () => sync(slider));
      } else {
        // Keep the parent box intact so toggling a setting still hides both the slider and readout.
        const group = document.createElement('div');
        group.className = 'mc-meter';
        slider.before(group);
        group.append(slider);
      }
      sync(slider);
    });
    const refresh = () => sliders.forEach(sync);
    for (const id of ['menu','prefs']) watch(id, {attributes:true,attributeFilter:['class']}, refresh);
    byId('prefsReset')?.addEventListener('click', () => requestAnimationFrame(refresh));
    window.addEventListener('load', refresh, {once:true});

    // The original collapsible titles accept clicks. Give them keyboard access as well.
    document.querySelectorAll('#menu h4').forEach(heading => {
      const expanded = () => {
        if (!heading.classList.contains('fold')) return;
        heading.setAttribute('role', 'button');
        heading.tabIndex = 0;
        heading.setAttribute('aria-expanded', String(!heading.classList.contains('closed')));
      };
      expanded();
      new MutationObserver(expanded).observe(heading, {attributes:true,attributeFilter:['class']});
      heading.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        heading.click();
      });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, {once:true});
  else bind();
})();
