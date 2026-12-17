import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { resolve } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { buildCourseData } from '../scripts/build-data';
import type { CourseData } from './data/types';

const courseRoot = resolve(process.cwd(), '..');
let course: CourseData;

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App data={course} />
    </MemoryRouter>,
  );
}

function withMediaQuery(matches: boolean, run: () => void) {
  const original = window.matchMedia;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
  try {
    run();
  } finally {
    Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: original });
  }
}

describe('复习网站核心链路', () => {
  beforeAll(async () => {
    course = await buildCourseData(courseRoot);
  });

  it('首页展示课程模块且不提供搜索入口', () => {
    renderAt('/');

    for (const module of course.modules) {
      expect(screen.getByRole('link', { name: new RegExp(module.title) })).toBeInTheDocument();
    }
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '搜索' })).not.toBeInTheDocument();
    expect(screen.queryByText(/搜索知识点/)).not.toBeInTheDocument();
    expect(screen.queryByText('从一个问题开始')).not.toBeInTheDocument();
  });

  it('从既有三级知识地图进入M2知识点', async () => {
    const user = userEvent.setup();
    renderAt('/map');

    expect(screen.getByRole('heading', { name: '位、数制与整数编码' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: '二进制补码' }));
    expect(screen.getByRole('heading', { level: 1, name: '二进制补码' })).toBeInTheDocument();
    expect(screen.getByText('印刷 79—81')).toBeInTheDocument();
  });

  it('首页和地图按 PPT 章节展示后半部分框架且不显示编号标识', () => {
    const expectedModules = [
      '计算系统与程序设计基础',
      '数据的机器级表示与运算',
      '数字逻辑与存储',
      '指令集架构',
      '机器语言程序设计',
      '汇编语言',
      '输入和输出',
      '自陷例程和中断',
      '子例程',
      'C 数据组织与递归应用',
    ];
    const home = renderAt('/');
    const moduleNames = Array.from(home.container.querySelectorAll('.module-link .module-name')).map((element) => element.textContent);
    expect(moduleNames).toEqual(expectedModules);
    expect(home.container.querySelector('.module-number, .module-meta, .focus-callout, .focus-tag')).toBeNull();
    expect(home.container.textContent).not.toMatch(/\b(?:M[1-6]|C(?:5|6|07|08|09|10))\b/);
    expect(screen.queryByText('知识专题')).not.toBeInTheDocument();
    expect(screen.queryByText('ISA概述与指令格式')).not.toBeInTheDocument();
    expect(screen.queryByText(/后半学期重点/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /打开知识地图/ })).not.toBeInTheDocument();
    expect(home.container.querySelector('.primary-action')).toBeNull();
    home.unmount();

    const map = renderAt('/map');
    const mapModules = Array.from(map.container.querySelectorAll('.map-module-header h2')).map((element) => element.textContent);
    expect(mapModules).toEqual(expectedModules);
    const topicHeadings = Array.from(map.container.querySelectorAll('.topic-group > h3'));
    const topicIds = topicHeadings.map((element) => element.id);
    expect(topicIds.indexOf('M2-T4-title')).toBeLessThan(topicIds.indexOf('M2-T2-title'));
    expect(topicIds).toContain('M3-T6-title');
    expect(topicIds).not.toContain('M3-T5-title');
    expect(topicIds.indexOf('C5-T6-title')).toBeLessThan(topicIds.indexOf('C6-T1-title'));
    expect(topicIds.indexOf('C07-T4-title')).toBeLessThan(topicIds.indexOf('C08-T1-title'));
    expect(topicIds.indexOf('C10-T3-title')).toBeLessThan(topicIds.indexOf('M6-T2-title'));
    expect(topicHeadings.every((element) => !/[A-Z]\d/.test(element.textContent ?? ''))).toBe(true);
    expect(screen.getByRole('heading', { name: '指令集架构' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '汇编语言' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '子例程' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'DLX子集数据通路导论' })).toBeInTheDocument();
    expect(map.container.textContent).not.toMatch(/\bC(?:5|6|07|08|09|10)\b/);
    expect(map.container.querySelector('.focus-callout, .focus-tag')).toBeNull();
  });

  it('点击大模块只显示该模块的子专题', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: /指令集架构/ }));

    expect(screen.getByRole('heading', { level: 1, name: '指令集架构' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ISA概述与指令格式' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '多周期五阶段与指令处理' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
    expect(screen.queryByText('汇编语言、指令与伪操作')).not.toBeInTheDocument();
    expect(screen.queryByText('计算系统与抽象层次')).not.toBeInTheDocument();
  });

  it('原本归属 M3-T5 的 C5 数据通路知识点在详情页不显示编号', () => {
    renderAt('/knowledge/M3-11');
    expect(screen.getByRole('heading', { level: 1, name: 'DLX子集数据通路导论' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '指令集架构' })).toBeInTheDocument();
    expect(screen.getByText('冯·诺依曼模型与DLX数据通路')).toBeInTheDocument();
  });

  it('M6正文例题链接定位到同页例题', () => {
    renderAt('/knowledge/M6-06');

    expect(screen.getByRole('link', { name: 'M6-E04' })).toHaveAttribute('href', '#/knowledge/M6-06#M6-E04');
    expect(document.getElementById('M6-E04')).toHaveClass('example');
  });

  it('M2详情显示公式、表格、例题代码、关联和习题', () => {
    const { container, unmount } = renderAt('/knowledge/M2-04');
    expect(container.querySelector('.katex')).toBeInTheDocument();
    expect(container.querySelector('#M2-E01-title')).toHaveTextContent('M2-E01 4位补码表示-6');
    expect(screen.getByText('答案来源：原页答案')).toBeInTheDocument();
    expect(container.querySelector('.example pre code.language-text')).toHaveTextContent('1010');
    expect(screen.getByRole('link', { name: '补码运算与溢出' })).toBeInTheDocument();
    const aside = screen.getByRole('complementary', { name: '来源与关联' });
    expect(within(aside).getByText('EX-06-01')).toBeInTheDocument();
    unmount();

    const floatPage = renderAt('/knowledge/M2-10');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('1023')).toBeInTheDocument();
    expect(floatPage.container.querySelectorAll('.katex').length).toBeGreaterThan(1);
  });

  it('逻辑电路、指令集架构与汇编语言知识点页均提供可点击的习题入口', () => {
    for (const [pointId, exerciseId] of [['M3-02', 'EX-07-03'], ['M4-01', 'EX-08-01'], ['M5-04', 'EX-11-01']]) {
      const { unmount } = renderAt(`/knowledge/${pointId}`);
      const aside = screen.getByRole('complementary', { name: '来源与关联' });
      expect(within(aside).getByRole('link', { name: exerciseId })).toHaveAttribute('href', `/exercise/${exerciseId}`);
      unmount();
    }
  });

  it('从汇编语言知识点页的习题入口进入习题页', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/knowledge/M5-04');
    const aside = screen.getByRole('complementary', { name: '来源与关联' });
    await user.click(within(aside).getByRole('link', { name: 'EX-11-01' }));

    expect(screen.getByRole('heading', { level: 1, name: /11\.1/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '课本原题' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '讲解' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '教材定位' })).toBeInTheDocument();
    expect(screen.getByText('印刷页 199')).toBeInTheDocument();
    expect(screen.getByText('PDF 页 209')).toBeInTheDocument();
    expect(screen.getByText('C07 p62（上机）')).toBeInTheDocument();
    expect(screen.getAllByText(/原页未附答案/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/AI 助教/).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: '三种控制结构的DLX实现' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '汇编指令、标记与伪操作' })).toBeInTheDocument();
    unmount();
  });

  it('逻辑电路知识点页与电路习题页渲染网页自绘示意图并标注非教材原图', () => {
    const expectedCounts: Record<string, number> = {
      'M3-01': 1, 'M3-02': 3, 'M3-03': 2, 'M3-04': 2, 'M3-05': 4,
      'M3-06': 1, 'M3-07': 4, 'M3-08': 1, 'M3-09': 2, 'M3-10': 2,
    };
    for (const [pointId, count] of Object.entries(expectedCounts)) {
      const { container, unmount } = renderAt(`/knowledge/${pointId}`);
      const figures = Array.from(container.querySelectorAll('figure.diagram-figure'));
      expect(figures, pointId).toHaveLength(count);
      for (const figure of figures) {
        const id = figure.getAttribute('data-diagram-id');
        expect(id, pointId).toBeTruthy();
        const element = figure as HTMLElement;
        expect(within(element).getByRole('img')).toHaveAttribute('src', `/diagrams/${id}.svg`);
        expect(within(element).getByText('网页自绘示意 · 非教材原图')).toBeInTheDocument();
        expect(figure.querySelector('.diagram-caption')?.textContent?.length ?? 0).toBeGreaterThan(0);
        expect(figure.querySelector('.diagram-source')?.textContent).toContain('非教材原图');
      }
      unmount();
    }

    const { container, unmount } = renderAt('/knowledge/M3-01');
    const figure = container.querySelector('figure.diagram-figure[data-diagram-id="m3-01-cmos-inverter"]') as HTMLElement;
    expect(figure).not.toBeNull();
    expect(within(figure).getByRole('img', { name: /CMOS 反相器/ })).toHaveAttribute('src', '/diagrams/m3-01-cmos-inverter.svg');
    unmount();

    for (const exerciseId of ['EX-07-02', 'EX-07-03', 'EX-07-09', 'EX-07-10', 'EX-07-13']) {
      const page = renderAt(`/exercise/${exerciseId}`);
      const figures = page.container.querySelectorAll('figure.diagram-figure');
      expect(figures, exerciseId).toHaveLength(1);
      const id = figures[0].getAttribute('data-diagram-id');
      expect(within(figures[0] as HTMLElement).getByRole('img')).toHaveAttribute('src', `/diagrams/${id}.svg`);
      page.unmount();
    }
  });

  it('知识点详情提供本页目录、顺序复习分页与阅读进度', () => {
    withMediaQuery(true, () => {
      const { container } = renderAt('/knowledge/M2-04');

      const toc = screen.getByRole('navigation', { name: '本页目录' });
      const tocLinks = within(toc).getAllByRole('link');
      expect(tocLinks.length).toBeGreaterThan(3);
      expect(tocLinks[0].getAttribute('href')?.startsWith('#')).toBe(true);
      expect(tocLinks.every((link) => !(link.textContent ?? '').includes('$'))).toBe(true);

      const pager = screen.getByRole('navigation', { name: '顺序复习' });
      expect(within(pager).getByRole('link', { name: /上一节/ })).toBeInTheDocument();
      expect(within(pager).getByRole('link', { name: /下一节/ })).toBeInTheDocument();
      expect(container.querySelector('.reading-progress')).toBeInTheDocument();
    });
  });

  it('窄屏把本页目录折叠为可展开面板', () => {
    withMediaQuery(false, () => {
      const { container } = renderAt('/knowledge/M2-04');

      const disclosure = container.querySelector('details.toc-disclosure');
      expect(disclosure).toBeInTheDocument();
      expect(disclosure?.querySelector('summary')?.textContent).toBe('本页目录');
      expect(container.querySelector('.toc-title')).toBeNull();
    });
  });

  it('深链接到百分号编码的中文标题锚点时仍能定位', () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderAt('/knowledge/M2-04#%E6%98%93%E9%94%99%E7%82%B9');

    expect(scroll.mock.instances[0]).toHaveAttribute('id', '易错点');
    scroll.mockRestore();
  });

  it('习题页同样提供本页目录', () => {
    withMediaQuery(true, () => {
      renderAt('/exercise/EX-11-01');

      const toc = screen.getByRole('navigation', { name: '本页目录' });
      expect(within(toc).getByRole('link', { name: '课本原题' })).toBeInTheDocument();
    });
  });

  it('习题页渲染教材原图、表格与公式，并处理不存在的题号', () => {
    const figurePage = renderAt('/exercise/EX-07-02');
    expect(screen.getByRole('heading', { level: 1, name: /7\.2/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '图 7.28 晶体管级电路' })).toHaveAttribute('src', '/exercise-assets/fig-7-28.png');
    const drawnFigure = figurePage.container.querySelector('figure.diagram-figure[data-diagram-id="ex-07-02-transistor-circuit"]');
    expect(drawnFigure).not.toBeNull();
    expect(within(drawnFigure as HTMLElement).getByRole('img')).toHaveAttribute('src', '/diagrams/ex-07-02-transistor-circuit.svg');
    expect(within(drawnFigure as HTMLElement).getByText('网页自绘示意 · 非教材原图')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '真值表、逻辑表达式与PLA' })).toBeInTheDocument();
    figurePage.unmount();

    const formulaPage = renderAt('/exercise/EX-09-12');
    expect(formulaPage.container.querySelector('.katex')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /图 9\.14/ })).toHaveAttribute('src', '/exercise-assets/fig-9-14.png');
    formulaPage.unmount();

    const missingPage = renderAt('/exercise/EX-99-99');
    expect(screen.getByRole('heading', { name: '没有这道习题' })).toBeInTheDocument();
    expect(missingPage.container.querySelector('.not-found')).toBeInTheDocument();
  });

  it('M4及以后的知识点页、例题与习题页使用浅色代码块，更早页面保持原样', () => {
    for (const pointId of ['M4-02', 'M5-04', 'M6-04']) {
      const { container, unmount } = renderAt(`/knowledge/${pointId}`);
      expect(container.querySelector('article.knowledge-page'), pointId).toHaveClass('light-code');
      unmount();
    }
    const earlyPoint = renderAt('/knowledge/M2-04');
    expect(earlyPoint.container.querySelector('article.knowledge-page')).not.toHaveClass('light-code');
    earlyPoint.unmount();

    const lateExercise = renderAt('/exercise/EX-11-01');
    expect(lateExercise.container.querySelector('article.exercise-page')).toHaveClass('light-code');
    lateExercise.unmount();

    const earlyExercise = renderAt('/exercise/EX-07-17');
    expect(earlyExercise.container.querySelector('article.exercise-page')).not.toHaveClass('light-code');
    earlyExercise.unmount();
  });

  it('首页底部提供 GitHub Star 与意见反馈两个外部入口且不重复', () => {
    const { container } = renderAt('/');

    const star = screen.getByRole('link', { name: /喜欢这个项目？给它一个 Star。/ });
    expect(star).toHaveAttribute('href', 'https://github.com/RainyLeaf01234/csf-review');
    expect(star).toHaveAttribute('target', '_blank');
    expect(star).toHaveAttribute('rel', 'noopener noreferrer');

    const feedback = screen.getByRole('link', { name: /发现问题或有改进建议？欢迎告诉我。/ });
    expect(feedback).toHaveAttribute('href', 'https://github.com/RainyLeaf01234/csf-review/issues/new');
    expect(feedback).toHaveAttribute('target', '_blank');
    expect(feedback).toHaveAttribute('rel', 'noopener noreferrer');

    expect(container.querySelectorAll('a[href^="https://github.com/RainyLeaf01234/csf-review"]')).toHaveLength(2);
    expect(container.querySelectorAll('.support-link svg')).toHaveLength(3);
  });
});
