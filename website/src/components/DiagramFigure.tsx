export interface DiagramSpec {
  id: string;
  caption: string;
  alt: string;
  source?: string;
}

const DIAGRAM_ID = /^[a-z0-9][a-z0-9-]*$/;

export function parseDiagramBlock(raw: string): DiagramSpec | null {
  const fields: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^\s*([a-z]+)\s*:\s*(.+?)\s*$/);
    if (match) fields[match[1]] = match[2];
  }
  const id = fields.id ?? '';
  const caption = fields.caption ?? '';
  if (!DIAGRAM_ID.test(id) || caption.length === 0) return null;
  return { id, caption, alt: fields.alt || caption, source: fields.source };
}

export function DiagramFigure({ spec }: { spec: DiagramSpec }) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return (
    <figure className="diagram-figure" data-diagram-id={spec.id}>
      <div className="diagram-frame">
        <img src={`${base}/diagrams/${spec.id}.svg`} alt={spec.alt} loading="lazy" />
      </div>
      <figcaption>
        <span className="diagram-badge">网页自绘示意 · 非教材原图</span>
        <span className="diagram-caption">{spec.caption}</span>
        {spec.source && <span className="diagram-source">{spec.source}</span>}
      </figcaption>
    </figure>
  );
}
