import {React, useEffect, useLayoutEffect, useRef, useState} from './vendor.js';
import {ICONS} from './icons.js';

export const Icon = ({n, s}) => (
    <svg className={`i ${s ? 's' : ''}`} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{__html: ICONS[n]}} />
);
/** An icon button; its name is its tooltip too, unless it shows words. */
export const IB = ({n, label, on, children, className = '', tip = true, ...rest}) => (
    <button type="button" className={`ib ${on ? 'on' : ''} ${className}`} aria-label={children && !tip ? undefined : label}
        data-tip={tip ? label : undefined} {...rest}>{n ? <Icon n={n} /> : null}{children}</button>
);
export const Btn = ({n, kind = '', children, ...rest}) => (
    <button type="button" className={`btn ${kind}`} {...rest}>{n ? <Icon n={n} /> : null}{children}</button>
);
export const Seg = ({label, value, options, onChange}) => (
    <div className="seg" role="group" aria-label={label}>
        {options.map(([v, text, icon]) => (
            <button type="button" key={v} className={v === value ? 'on' : ''} aria-pressed={v === value} onClick={() => onChange(v)}>
                {icon ? <Icon n={icon} /> : null}{text}
            </button>
        ))}
    </div>
);
/** A course's name, which opens the course in another window: a plain link in the plugin. Here `onOpen` says so. */
export const CourseLink = ({name, onOpen}) => (
    <a href="#curso" className="lk out" title="Abrir o curso em outra janela" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onOpen(); }}><span>{name}</span><Icon n="ext" s /><span className="vh"> (abre em outra janela)</span></a>
);
export const Keys = ({k}) => <span className="k">{k.map((x) => <kbd key={x}>{x}</kbd>)}</span>;

/** A menu at a point or under a button; arrows, Escape and a press outside, as the Design System's. */
export const Menu = ({at, items, onClose, label, width}) => {
    const box = useRef(null);
    const [pos, setPos] = useState(null);
    useLayoutEffect(() => {
        const b = box.current.getBoundingClientRect();
        const x = at.right !== undefined ? at.right - b.width : at.x;
        const below = at.y + b.height + 8 < innerHeight;
        setPos({left: Math.max(8, Math.min(x, innerWidth - b.width - 8)),
            top: below ? at.y : Math.max(8, (at.top ?? at.y) - b.height - 6)});
    }, []);
    // Only once it is placed: a hidden element takes no focus.
    useEffect(() => {
        if (pos) {
            (box.current.querySelector('[aria-checked=true]') ?? box.current.querySelector('button:not([aria-disabled=true])'))?.focus();
        }
    }, [!!pos]);
    useEffect(() => {
        const away = (e) => {
            if (!box.current?.contains(e.target)) {
                onClose(false);
            }
        };
        addEventListener('pointerdown', away, true);
        return () => removeEventListener('pointerdown', away, true);
    }, []);
    const onKeyDown = (e) => {
        const all = [...box.current.querySelectorAll('button')];
        const i = all.indexOf(document.activeElement);
        const go = {ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1}[e.key];
        if (go !== undefined) {
            all[(go + all.length) % all.length].focus();
            e.preventDefault();
        } else if (e.key === 'Escape' || e.key === 'Tab') {
            onClose(true);
            e.preventDefault();
        }
        e.stopPropagation();
    };
    return (
        <div className="menu" role="menu" aria-label={label} ref={box} onKeyDown={onKeyDown}
            style={{position: 'fixed', width, visibility: pos ? 'visible' : 'hidden', ...pos}}>
            {items.map((m, i) => {
                if (!m) {
                    return <div className="ms" key={i} role="separator" />;
                }
                if (typeof m === 'string') {
                    return <p className="mh" key={i}>{m}</p>;
                }
                const radio = m.checked !== undefined;
                return (
                    <button type="button" key={i} role={radio ? 'menuitemradio' : 'menuitem'} aria-checked={radio ? m.checked : undefined}
                        aria-disabled={m.off || undefined} className={`mi ${m.danger ? 'd' : ''} ${m.off ? 'off' : ''}`}
                        style={m.checked ? {fontWeight: 600} : undefined}
                        onClick={() => {
                            if (!m.off) {
                                onClose(true);
                                m.run();
                            }
                        }}>
                        {m.icon ? <Icon n={m.icon} /> : null}{m.text}
                        {m.hint ? <span className="h num">{m.hint}</span> : null}{m.keys ? <Keys k={m.keys} /> : null}
                        {m.checked ? <Icon n="tick" /> : null}
                    </button>
                );
            })}
        </div>
    );
};
export const under = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    return {x: b.left, y: b.bottom + 6, top: b.top};
};

/** The browser's own modal dialog: it holds the focus, Escape closes it, and the focus goes back by itself. */
export const Dialog = ({title, wide, size = '', onClose, children, foot}) => {
    const ref = useRef(null);
    useEffect(() => {
        const back = document.activeElement;
        ref.current.showModal();
        (ref.current.querySelector('[data-auto]') ?? ref.current.querySelector('.b select, .b input'))?.focus();
        return () => (back?.isConnected ? back : document.querySelector('[role=treeitem][tabindex="0"], .map.rf'))?.focus?.();
    }, []);
    return (
        <dialog ref={ref} className={`modal ${wide ? 'wide' : size}`} aria-label={title}
            onCancel={(e) => { e.preventDefault(); onClose(); }} onKeyDown={(e) => e.stopPropagation()}
            onClick={(e) => (e.target === ref.current ? onClose() : null)}>
            <header><h2>{title}</h2><IB n="x" label="Fechar" tip={false} onClick={onClose} /></header>
            {children}
            {foot ? <footer>{foot}</footer> : null}
        </dialog>
    );
};
/** A divider a person drags, or moves with the arrows; Enter hides the pane it sizes. */
export const Splitter = ({label, value, min, max, side, onChange, onToggle}) => {
    const clamp = (v) => Math.max(min, Math.min(max, Math.round(v)));
    const sign = side === 'start' ? 1 : -1;
    const down = (e) => {
        e.preventDefault();
        const x = e.clientX;
        const mv = (m) => onChange(clamp(value + sign * (m.clientX - x)));
        const up = () => {
            removeEventListener('pointermove', mv);
            removeEventListener('pointerup', up);
            document.body.classList.remove('sizing');
        };
        document.body.classList.add('sizing');
        addEventListener('pointermove', mv);
        addEventListener('pointerup', up);
    };
    return (
        <div className="split live" role="separator" aria-orientation="vertical" aria-label={label} tabIndex={0}
            aria-valuenow={value} aria-valuemin={min} aria-valuemax={max} onPointerDown={down} onDoubleClick={() => onChange(360)}
            onKeyDown={(e) => {
                const v = {ArrowLeft: value - sign * 24, ArrowRight: value + sign * 24, Home: min, End: max}[e.key];
                if (v !== undefined) {
                    onChange(clamp(v));
                    e.preventDefault();
                } else if (e.key === 'Enter' && onToggle) {
                    onToggle();
                    e.preventDefault();
                }
            }} />
    );
};
