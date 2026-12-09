import { useLayoutEffect, useRef } from "react";

/**
 * Tabs with an indicator that slides to the active tab.
 * items: [{ id, label, icon? }]. Arrow keys, Home and End move between tabs.
 * onHover lets the page start loading a tab's code before it is clicked.
 */
const Tabs = ({ items, value, onChange, onHover, label }) => {
  const listRef = useRef(null);
  const inkRef = useRef(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const ink = inkRef.current;
    if (!list || !ink) return undefined;
    const place = () => {
      const el = list.querySelector('[aria-selected="true"]');
      if (!el) return;
      ink.style.width = `${el.offsetWidth}px`;
      ink.style.transform = `translateX(${el.offsetLeft}px)`;
      ink.style.opacity = "1";
    };
    place();
    const el = list.querySelector('[aria-selected="true"]');
    if (el && list.scrollWidth > list.clientWidth) {
      const left = el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2;
      list.scrollTo?.({ left, behavior: "smooth" });
    }
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [value, items.length]);

  const onKey = (e) => {
    const i = items.findIndex((t) => t.id === value);
    let next = null;
    if (e.key === "ArrowRight") next = items[(i + 1) % items.length];
    else if (e.key === "ArrowLeft") next = items[(i - 1 + items.length) % items.length];
    else if (e.key === "Home") next = items[0];
    else if (e.key === "End") next = items[items.length - 1];
    if (!next) return;
    e.preventDefault();
    onChange(next.id);
    listRef.current?.querySelector(`[data-id="${next.id}"]`)?.focus();
  };

  return (
    <div className="tabs-wrap">
      <div className="tabs" role="tablist" aria-label={label} ref={listRef} onKeyDown={onKey}>
        <span className="tabs__ink" ref={inkRef} style={{ opacity: 0 }} aria-hidden="true" />
        {items.map((t) => {
          const Icon = t.icon;
          const on = t.id === value;
          return (
            <button
              key={t.id}
              data-id={t.id}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls="tab-panel"
              tabIndex={on ? 0 : -1}
              className={`tabs__tab${on ? " is-active" : ""}`}
              onClick={() => onChange(t.id)}
              onPointerEnter={() => onHover?.(t.id)}
              onFocus={() => onHover?.(t.id)}
            >
              {Icon && <Icon aria-hidden="true" />}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
export default Tabs;
