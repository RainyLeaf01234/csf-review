import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from './MarkdownRenderer';

describe('MarkdownRenderer', () => {
  it('渲染LaTeX、GFM表格和代码块', () => {
    const { container } = render(
      <MarkdownRenderer
        content={'$$x^2$$\n\n| 字段 | 值 |\n|---|---:|\n| 位宽 | 4 |\n\n```text\n1010\n```'}
      />,
    );

    expect(container.querySelector('.katex')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('位宽')).toBeInTheDocument();
    expect(container.querySelector('pre code.language-text')).toHaveTextContent('1010');
  });

  it('公式 HTML 使用与根依赖 KaTeX 样式一致的类名', () => {
    const { container } = render(<MarkdownRenderer content={'$-2^{k-1}$'} />);

    expect(container.querySelector('.katex .katex-base')).toBeInTheDocument();
    expect(container.querySelector('.katex .base')).toBeNull();
  });

  it('为二、三级标题生成唯一锚点，并标注代码块语言、包裹表格', () => {
    const { container } = render(
      <MarkdownRenderer
        content={'## 补码表示\n\n### 溢出判断\n\n## 补码表示\n\n```text\n1010\n```\n\n| 字段 | 值 |\n|---|---|\n| 位宽 | 4 |'}
      />,
    );

    expect(container.querySelector('h2')?.id).toBe('补码表示');
    expect(container.querySelector('h3')?.id).toBe('溢出判断');
    expect(container.querySelectorAll('h2')[1].id).toBe('补码表示-2');
    expect(container.querySelector('pre')).toHaveAttribute('data-language', 'text');
    expect(container.querySelector('.table-frame table')).toBeInTheDocument();
  });

  it('标题锚点支持前缀，避免同页例题与正文标题重复', () => {
    const { container } = render(<MarkdownRenderer content="## 易错点" headingIdPrefix="M2-E01-" />);

    expect(container.querySelector('h2')?.id).toBe('M2-E01-易错点');
  });

  it('保留图片地址与替代文本', () => {
    render(<MarkdownRenderer content="![字段结构](/images/float.png)" />);

    expect(screen.getByRole('img', { name: '字段结构' })).toHaveAttribute('src', '/images/float.png');
  });

  it('裸链接仍自动转成链接', () => {
    render(<MarkdownRenderer content="参考资料见 https://example.com/docs 页面。" />);

    expect(screen.getByRole('link', { name: 'https://example.com/docs' })).toHaveAttribute('href', 'https://example.com/docs');
  });

  it('将 diagram 围栏块渲染为带自绘标注的电路图', () => {
    const content = [
      '```diagram',
      'id: m3-01-cmos-inverter',
      'alt: CMOS 反相器电路',
      'caption: CMOS 反相器：上拉 PMOS、下拉 NMOS',
      'source: 依据教材7.1与C4 p15—21由网页自绘，非教材原图',
      '```',
    ].join('\n');
    const { container } = render(<MarkdownRenderer content={content} />);

    const figure = container.querySelector('figure.diagram-figure');
    expect(figure).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'CMOS 反相器电路' })).toHaveAttribute('src', '/diagrams/m3-01-cmos-inverter.svg');
    expect(screen.getByText('网页自绘示意 · 非教材原图')).toBeInTheDocument();
    expect(screen.getByText('CMOS 反相器：上拉 PMOS、下拉 NMOS')).toBeInTheDocument();
    expect(screen.getByText(/由网页自绘/)).toBeInTheDocument();
    expect(container.querySelector('pre')).toBeNull();
  });

  it('diagram 块缺少合法 id 时保留原始代码块', () => {
    const content = ['```diagram', 'caption: 缺少 id', '```'].join('\n');
    const { container } = render(<MarkdownRenderer content={content} />);

    expect(container.querySelector('figure.diagram-figure')).toBeNull();
    expect(container.querySelector('pre code.language-diagram')).toHaveTextContent('缺少 id');
  });
});
