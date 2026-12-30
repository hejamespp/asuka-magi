/* Upgrade the existing controls in place so fitting, preview and save still have
   one state owner. The thumbnails reuse the exact symbols worn by the pilot. */
(() => {
  'use strict';
  const t=key=>window.MagiI18n.t(key);
  window.magiFitting = function magiFitting(dialog) {
    if (!dialog || dialog.classList.contains('magi-bay')) return;
    dialog.classList.add('magi-bay');
    const find = selector => dialog.querySelector(selector);
    const heading = find('.ak-hdr h2');
    heading.textContent = t('avatar.wardrobe');
    heading.id = 'bay-title';
    dialog.setAttribute('aria-labelledby', 'bay-title ak-edit-name');
    heading.insertAdjacentHTML('beforebegin',
      '<span class="bay-unit" aria-hidden="true"><i>UNIT</i>02</span>');
    find('.ak-close').title = t('avatar.discardClose');
    const fit = find('#ak-fit');
    const frame = document.createElement('div');
    frame.className = 'bay-frame';
    fit.before(frame);
    frame.append(fit);
    frame.insertAdjacentHTML('afterbegin',
      '<div class="bay-monitor"><span></span><i></i><b></b></div>');
    frame.append(find('.ev-quote'));
    const monitorLabel = find('.bay-monitor span');
    const readout = find('.bay-monitor b');
    monitorLabel.textContent=t('controls.pilotCam');
    const unknown = () => '<path d="M7 3h10l4 4v10l-4 4H7l-4-4V7zM7 17 17 7" stroke="currentColor" stroke-width="1.8" fill="none"/>';
    const uniform = '<path d="m2 6 6-3q4 4 8 0l6 3 1 6-4 1-2-2v10H7V11l-2 2-4-1Z" fill="#e3eaeb" stroke="#809ea7"/><path d="M5 4h3l4 6 4-6h3l-7 9Z" fill="#214a6b"/><path d="M8 12h8v3l-3-1v6h-2v-6l-3 1Z" fill="#d5353e"/>';
    const labels = {scenes:'LOCATION', hats:'HEAD', outfits:'SUIT', acc:'GEAR', props:'DESK', actions:'MOTION'};
    const thumbs = [];
    const sets = [];
    for (const grid of dialog.querySelectorAll('.ak-actions, .ak-choices')) {
      const category = grid.closest('[data-cat]')?.dataset.cat || 'actions';
      const caption = grid.previousElementSibling;
      const buttons = Array.from(grid.querySelectorAll('button[data-val]'));
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', caption.firstChild.textContent);
      const stamp = document.createElement('i');
      stamp.className = 'bay-stamp';
      stamp.setAttribute('aria-hidden','true');
      stamp.textContent = labels[category];
      caption.insertBefore(stamp, caption.querySelector('span'));
      sets.push({ grid, buttons });
      buttons.forEach((btn, i) => {
        const id = btn.dataset.val;
        if (category === 'scenes') {
          btn.dataset.channel = String(i + 1).padStart(2,'0');
        } else if (category !== 'actions') {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox','0 0 24 24');
          svg.setAttribute('aria-hidden','true');
          svg.classList.add('bay-part');
          if(id === 'none') {
            svg.innerHTML = category === 'outfits' ? uniform : unknown();
          } else {
            const part = document.createElementNS(svg.namespaceURI, 'use');
            part.setAttribute('href', '#ak-' + category + '-' + id);
            svg.append(part);
            thumbs.push({svg,part});
          }
          btn.prepend(svg);
        }
      });
      // Arrow navigation follows actual grid coordinates, including narrow layouts.
      grid.addEventListener('keydown', ev => {
        if (ev.altKey || ev.metaKey || ev.ctrlKey) return;
        const index = buttons.indexOf(ev.target.closest('button'));
        if (index < 0 || !['Home','End','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(ev.key)) return;
        ev.preventDefault();
        const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
        const last = buttons.length - 1;
        const target = {Home:0, End:last, ArrowLeft:index - 1, ArrowRight:index + 1, ArrowUp:index - cols, ArrowDown:index + cols}[ev.key];
        const next = buttons[Math.max(0,Math.min(last,target))];
        if (next !== buttons[index]) {
          next.focus();
          next.click();
        }
      });
    }
    function reflect() {
      if (!dialog.open) return;
      // getBBox is reliable only after the dialog is in the top layer.
      if (thumbs.length) {
        const boxes = thumbs.map(({part}) => part.getBBox());
        boxes.forEach(({x,y,width,height},i) => {
          const pad = Math.max(width,height) * .035;
          if (pad) thumbs[i].svg.setAttribute('viewBox', [x-pad,y-pad,width+2*pad,height+2*pad].join(' '));
        });
        if (boxes.every(box => box.width > 0)) thumbs.length = 0;
      }
      for (const {grid,buttons} of sets) {
        const current = grid.querySelector('[aria-pressed=true]') || buttons[0];
        for (const b of buttons) b.tabIndex = b === current ? 0 : -1;
      }
      const rig = fit.querySelector('.ak-rig');
      if (rig) {
        const action = rig.classList.contains('ak-type') && rig.dataset.mood === 'normal' ? 'work' : rig.dataset.mood;
        const value = window.AsukaArt.faces[action] || t('avatar.face.normal');
        if (readout.textContent !== value) readout.textContent = value;
      }
    }
    window.addEventListener('magi-localechange',()=>queueMicrotask(()=>{
      // The wardrobe's owner updates its captions on the same event. Read
      // their final localized text, rather than replacing their child nodes.
      heading.textContent=t('avatar.wardrobe');
      find('.ak-close').title=t('avatar.discardClose');
      monitorLabel.textContent=t('controls.pilotCam');
      for(const {grid} of sets) {
        const title=grid.previousElementSibling.firstChild?.textContent;
        if(title)grid.setAttribute('aria-label',title);
      }
      reflect();
    }));
    const observer = new MutationObserver(reflect);
    observer.observe(dialog, {attributes:true,subtree:true,attributeFilter:['open','aria-pressed','data-mood']});
    observer.observe(fit, {attributes:true,subtree:true,childList:true,attributeFilter:['class','data-mood']});
    find('.ak-confirm').insertAdjacentHTML('beforeend', '<i aria-hidden="true"></i>');
    find('.ak-default').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 4v7h7M4 11a8 8 0 1 1 1 6"/></svg>');
  };
})();
