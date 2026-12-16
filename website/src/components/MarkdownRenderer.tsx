import { isValidElement, useMemo } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { remarkHeadingIds } from '../lib/headings';
import { DiagramFigure, parseDiagramBlock } from './DiagramFigure';

interface MarkdownRendererProps {
  content: string;
  knowledgeId?: string;
  headingIdPrefix?: string;
}

function codeChild(children: ReactNode) {
  const child = Array.isArray(children) ? children[0] : children;
  return isValidElement<{ className?: string; children?: ReactNode }>(child) ? child : null;
}

function diagramSource(children: ReactNode): string | null {
  const child = codeChild(children);
  if (!child) return null;
  if (!/\blanguage-diagram\b/.test(child.props.className ?? '')) return null;
  const raw = child.props.children;
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw) && raw.every((part) => typeof part === 'string')) return raw.join('');
  return null;
}

function codeLanguage(children: ReactNode): string | undefined {
  return codeChild(children)?.props.className?.match(/\blanguage-([\w-]+)\b/)?.[1];
}

export function MarkdownRenderer({ content, knowledgeId, headingIdPrefix = '' }: MarkdownRendererProps) {
  const remarkPlugins = useMemo(() => [remarkGfm, remarkMath, () => remarkHeadingIds(headingIdPrefix)], [headingIdPrefix]);

  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ({ href, children, node: _node, ...props }) => {
            const exampleId = knowledgeId && href?.match(/(?:^|\/)(M[1-6]-E\d+)(?:_[^/]*)?\.md$/)?.[1];
            return <a {...props} href={exampleId ? `#/knowledge/${knowledgeId}#${exampleId}` : href}>{children}</a>;
          },
          img: ({ src, alt, node: _node, ...props }) => {
            const resolved = typeof src === 'string' && src.startsWith('/exercise-assets/')
              ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${src.replace(/^\//, '')}`
              : src;
            return <img {...props} src={resolved} alt={alt ?? ''} loading="lazy" />;
          },
          pre: ({ children, node: _node, ...props }) => {
            const raw = diagramSource(children);
            const spec = raw === null ? null : parseDiagramBlock(raw);
            if (spec) return <DiagramFigure spec={spec} />;
            return <pre {...props} data-language={codeLanguage(children)}>{children}</pre>;
          },
          table: ({ children, node: _node, ...props }) => (
            <div className="table-frame"><table {...props}>{children}</table></div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
