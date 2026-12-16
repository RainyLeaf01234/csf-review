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
    </>
  );
}
