import { useEffect, useState, type RefObject } from 'react';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function headingText(element: HTMLElement): string {
  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.katex-mathml, annotation').forEach((node) => node.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function useArticleHeadings(rootRef: RefObject<HTMLElement | null>, key: string): TocItem[] {
  const [items, setItems] = useState<TocItem[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const found = Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]'))
      .map((element): TocItem => ({
        id: element.id,
        text: headingText(element),
        level: element.tagName === 'H2' ? 2 : 3,
      }))
      .filter((item) => item.text.length > 0);
    setItems(found);
  }, [rootRef, key]);

  return items;
}

export function useActiveHeading(items: TocItem[]): string {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (items.length === 0) {
      setActiveId('');
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = items[0].id;
      for (const item of items) {
        const element = document.getElementById(item.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= 140) current = item.id;
        else break;
      }
      setActiveId(current);
    };
    const schedule = () => {
      if (!frame && typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return activeId;
}

function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  const route = window.location.hash.replace(/^#/, '').split('#')[0];
  window.history.replaceState(null, '', `#${route}#${id}`);
}

interface TableOfContentsProps {
  items: TocItem[];
  activeId: string;
  variant: 'rail' | 'disclosure';
}

export function TableOfContents({ items, activeId, variant }: TableOfContentsProps) {
  if (items.length === 0) return null;

  const list = (
    <ol className="toc-list">
      {items.map((item) => (
        <li key={item.id} className={`toc-item toc-level-${item.level}`}>
          <a
            href={`#${item.id}`}
            aria-current={item.id === activeId ? 'location' : undefined}
            onClick={(event) => {
              event.preventDefault();
              jumpTo(item.id);
            }}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === 'disclosure') {
    return (
      <details className="toc-disclosure">
        <summary>本页目录</summary>
        <nav aria-label="本页目录">{list}</nav>
      </details>
    );
  }
  return <nav className="toc" aria-label="本页目录"><p className="toc-title">本页目录</p>{list}</nav>;
}
