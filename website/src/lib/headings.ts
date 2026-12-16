interface MdastNode {
  type?: string;
  depth?: number;
  value?: string;
  children?: MdastNode[];
  data?: { hProperties?: Record<string, unknown> };
}

function nodeText(node: MdastNode): string {
  if (typeof node.value === 'string') return node.value;
  return (node.children ?? []).map(nodeText).join('');
}

function slug(text: string): string {
  const base = text.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return base || 'section';
}

export function remarkHeadingIds(prefix = '') {
  return (tree: MdastNode) => {
    const used = new Map<string, number>();
    const visit = (node: MdastNode) => {
      if (node.type === 'heading' && (node.depth === 2 || node.depth === 3)) {
        const base = `${prefix}${slug(nodeText(node))}`;
        const count = used.get(base) ?? 0;
        used.set(base, count + 1);
        node.data = {
          ...node.data,
          hProperties: { ...node.data?.hProperties, id: count === 0 ? base : `${base}-${count + 1}` },
        };
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
