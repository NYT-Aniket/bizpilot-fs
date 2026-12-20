'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export default function Dropdown({ label, value, options, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [menuPosition, setMenuPosition] = useState(null);
  const root = useRef(null);
  const menu = useRef(null);
  const trigger = useRef(null);
  const id = useId().replace(/:/g, '');
  const selected = Math.max(0, options.findIndex(option => option.value === value));

  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!root.current?.contains(event.target) && !menu.current?.contains(event.target)) setOpen(false);
    };
    const closeEscape = event => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return;
    }
    const positionMenu = () => {
      const triggerRect = trigger.current?.getBoundingClientRect();
      if (!triggerRect) return;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      const width = Math.min(Math.max(triggerRect.width, 230), viewportWidth - 16);
      const menuHeight = 14 + options.length * 42;
      const roomBelow = viewportHeight - triggerRect.bottom - 7;
      const top = roomBelow >= menuHeight
        ? triggerRect.bottom + 7
        : Math.max(8, triggerRect.top - Math.min(menuHeight, viewportHeight - 16) - 7);
      const left = Math.max(8, Math.min(triggerRect.left, viewportWidth - width - 8));
      setMenuPosition({ top, left, width });
    };
    positionMenu();
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
    };
  }, [open, options.length]);

  const choose = index => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
    trigger.current?.focus();
  };

  const handleKeyDown = event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) { setActive(selected); setOpen(true); return; }
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      let next = active;
      for (let i = 0; i < options.length; i += 1) {
        next = (next + direction + options.length) % options.length;
        if (!options[next].disabled) break;
      }
      setActive(next);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setOpen(true);
      const direction = event.key === 'Home' ? 1 : -1;
      let next = direction === 1 ? 0 : options.length - 1;
      while (options[next]?.disabled && next >= 0 && next < options.length) next += direction;
      setActive(Math.max(0, Math.min(options.length - 1, next)));
    } else if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault(); choose(active);
    } else if (event.key === 'Tab') setOpen(false);
  };

  return (
    <div
      className="bp-dropdown"
      ref={root}
      data-no-drag
      onPointerDownCapture={event => event.stopPropagation()}
      onPointerMoveCapture={event => event.stopPropagation()}
      onPointerUpCapture={event => event.stopPropagation()}
      onPointerCancelCapture={event => event.stopPropagation()}
      onPointerDown={event => event.stopPropagation()}
      onPointerMove={event => event.stopPropagation()}
      onPointerUp={event => event.stopPropagation()}
      onPointerCancel={event => event.stopPropagation()}
    >
      <button
        ref={trigger}
        type="button"
        className="bp-dropdown-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-options`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        disabled={disabled}
        onClick={() => { setActive(selected); setOpen(current => !current); }}
        onKeyDown={handleKeyDown}
      >
        <span>{options[selected]?.label}</span><ChevronDown size={15} aria-hidden="true" className={open ? 'is-open' : ''} />
      </button>
      {open && menuPosition && createPortal(<div
        ref={menu}
        className="bp-dropdown-menu"
        role="listbox"
        id={`${id}-options`}
        aria-label={label}
        style={{ position:'fixed', top:menuPosition.top, left:menuPosition.left, width:menuPosition.width }}
        onPointerDown={event => event.stopPropagation()}
        onPointerMove={event => event.stopPropagation()}
        onPointerUp={event => event.stopPropagation()}
        onPointerCancel={event => event.stopPropagation()}
      >
        {options.map((option, index) => <button
          type="button"
          role="option"
          id={`${id}-option-${index}`}
          aria-selected={option.value === value}
          disabled={option.disabled}
          key={option.value}
          className={`bp-dropdown-option${option.value === value ? ' selected' : ''}${active === index ? ' active' : ''}`}
          onMouseEnter={() => setActive(index)}
          onClick={() => choose(index)}
        ><span>{option.label}</span>{option.value === value && <Check size={15} aria-hidden="true" />}</button>)}
      </div>, document.body)}
    </div>
  );
}

