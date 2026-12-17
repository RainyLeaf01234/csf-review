import { Link } from 'react-router-dom';
import type { CourseData } from '../data/types';

function HeroMotif() {
  return (
    <svg className="hero-motif" viewBox="0 0 360 220" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M24 46 H336" />
        <path d="M24 110 H336" />
        <path d="M24 174 H336" />
        <path d="M72 46 V174" />
        <path d="M180 46 V174" />
        <path d="M288 46 V174" />
        <path d="M72 46 L180 110 L288 46" />
        <path d="M72 174 L180 110 L288 174" />
      </g>
      <g fill="currentColor">
        <circle cx="72" cy="46" r="4" />
        <circle cx="180" cy="46" r="4" />
        <circle cx="288" cy="46" r="4" />
        <circle cx="180" cy="110" r="6" />
        <circle cx="72" cy="174" r="4" />
        <circle cx="180" cy="174" r="4" />
        <circle cx="288" cy="174" r="4" />
      </g>
    </svg>
  );
}

export function HomePage({ data }: { data: CourseData }) {
  return (
    <>
      <section className="home-hero">
        <HeroMotif />
        <div className="hero-copy">
          <p className="eyebrow">期末复习 · 课程知识库</p>
          <h1>把零散知识，重新连成系统。</h1>
          <p className="hero-intro">按 PPT 授课顺序复习概念、机制与方法；每个知识点都保留教材、课件定位和关联例题。</p>
        </div>
        <dl className="course-stats" aria-label="课程内容统计">
          <div><dt>课程模块</dt><dd>{data.modules.length}</dd></div>
          <div><dt>典型例题</dt><dd>{data.examples.length}</dd></div>
        </dl>
      </section>

      <section className="home-section" aria-labelledby="modules-title">
        <div className="section-heading">
          <p className="section-index">01 / 模块</p>
          <div><h2 id="modules-title">{data.modules.length} 个模块，一张课程全景</h2><p>按 PPT 授课顺序排列，从系统抽象出发，逐步深入数据、数字逻辑、指令集架构、汇编语言与运行时。</p></div>
        </div>
        <div className="module-list">
          {data.modules.map((module) => (
            <Link className="module-link" key={module.id} to={`/module/${module.id}`}>
              <span className="module-name">{module.title}</span>
              <span className="module-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="support-title">
        <div className="section-heading support-heading">
          <p className="section-index">02 / 支持</p>
          <div><h2 id="support-title">项目支持与反馈</h2><p>站点内容与源码都放在 GitHub 仓库，Star 和 Issue 是最直接的支持。</p></div>
        </div>
        <div className="support-list">
          <a className="support-link" href="https://github.com/RainyLeaf01234/csf-review" target="_blank" rel="noopener noreferrer">
            <span className="support-icons" aria-hidden="true">
              <svg viewBox="0 0 16 16" focusable="false"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>
              <svg className="support-star" viewBox="0 0 16 16" focusable="false"><path d="M8 .25l2.385 4.83 5.33.775-3.857 3.76.91 5.305L8 12.495l-4.768 2.505.91-5.305L.285 5.855l5.33-.775L8 .25z" /></svg>
            </span>
            <span className="support-text">
              <span className="support-title">喜欢这个项目？给它一个 Star。</span>
              <span className="support-note">打开 GitHub 仓库页面，点一下 Star。</span>
            </span>
            <span className="module-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="support-link" href="https://github.com/RainyLeaf01234/csf-review/issues/new" target="_blank" rel="noopener noreferrer">
            <span className="support-icons support-feedback" aria-hidden="true">
              <svg viewBox="0 0 16 16" focusable="false"><path d="M2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25v-7.5C1 1.784 1.784 1 2.75 1Z" /></svg>
            </span>
            <span className="support-text">
              <span className="support-title">发现问题或有改进建议？欢迎告诉我。</span>
              <span className="support-note">在 GitHub 新建 Issue，说明问题或建议。</span>
            </span>
            <span className="module-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </>
  );
}
