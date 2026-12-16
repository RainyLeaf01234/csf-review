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

  it('保留图片地址与替代文本', () => {
    render(<MarkdownRenderer content="![字段结构](/images/float.png)" />);

    expect(screen.getByRole('img', { name: '字段结构' })).toHaveAttribute('src', '/images/float.png');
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
