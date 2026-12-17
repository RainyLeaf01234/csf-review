import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TableOfContents, useActiveHeading, useArticleHeadings } from '../components/TableOfContents';
import { useMediaQuery } from '../lib/useMediaQuery';
import type { CourseData } from '../data/types';

export function KnowledgePage({ data }: { data: CourseData }) {
  const { id } = useParams();
  const point = data.knowledgePoints.find((item) => item.id === id);
  const mainRef = useRef<HTMLDivElement>(null);
  const headings = useArticleHeadings(mainRef, point?.id ?? '');
  const activeId = useActiveHeading(headings);
  const showRail = useMediaQuery('(min-width: 1280px)');

  if (!point) {
    return <div className="not-found"><p className="eyebrow">未找到内容</p><h1>没有这个知识点</h1><Link to="/map">返回知识地图</Link></div>;
  }

  const module = data.modules.find((item) => item.id === point.moduleId);
  const topic = module?.topics.find((item) => item.id === point.topicId);
  const examples = point.exampleIds.map((exampleId) => data.examples.find((item) => item.id === exampleId)).filter((item) => item !== undefined);
  const related = point.relatedIds.map((relatedId) => data.knowledgePoints.find((item) => item.id === relatedId)).filter((item) => item !== undefined);
  const index = data.knowledgePoints.findIndex((item) => item.id === point.id);
  const previous = index > 0 ? data.knowledgePoints[index - 1] : undefined;
  const next = index >= 0 && index < data.knowledgePoints.length - 1 ? data.knowledgePoints[index + 1] : undefined;
  const lightCode = /^M[4-6]-/.test(point.id);

  return (
    <article className={lightCode ? 'knowledge-page light-code' : 'knowledge-page'}>
      <nav className="breadcrumbs" aria-label="面包屑">
        <Link to="/map">知识地图</Link><span aria-hidden="true"> / </span>{module && <Link to={`/module/${module.id}`}>{module.title}</Link>}<span aria-hidden="true"> / </span><span>{point.title}</span>
      </nav>
      <header className="knowledge-header">
        <p className="eyebrow">{topic?.title}</p>
        <h1>{point.title}</h1>
        <div className="verification-line"><span>{point.sourceStatus}</span><span>{point.verificationStatus}</span></div>
      </header>

      <div className="knowledge-layout">
        {showRail && (
          <div className="knowledge-toc">
            <TableOfContents items={headings} activeId={activeId} variant="rail" />
          </div>
        )}

        <div className="knowledge-main" ref={mainRef}>
          {!showRail && <TableOfContents items={headings} activeId={activeId} variant="disclosure" />}

          <MarkdownRenderer content={point.body} knowledgeId={point.id} />

          {examples.length > 0 && (
            <section className="examples-section" aria-labelledby="examples-title">
              <div className="content-section-heading"><p>实践</p><h2 id="examples-title">典型例题</h2></div>
              {examples.map((example) => (
                <section className="example" id={example.id} key={example.id} aria-labelledby={`${example.id}-title`}>
                  <h3 id={`${example.id}-title`}>{example.id} {example.title}</h3>
                  <MarkdownRenderer content={example.body} headingIdPrefix={`${example.id}-`} />
                  {example.sources.map((source) => <p className="example-source" key={`${source.file}-${source.location}`}>来源：{source.file} · {source.location}</p>)}
                  {example.answerProvenance && <p className="example-source">答案来源：{example.answerProvenance}</p>}
                </section>
              ))}
            </section>
          )}

          {(previous || next) && (
            <nav className="pager" aria-label="顺序复习">
              {previous && (
                <Link className="pager-link pager-prev" to={`/knowledge/${previous.id}`}>
                  <span className="pager-label">上一节</span>
                  <span className="pager-title">{previous.title}</span>
                </Link>
              )}
              {next && (
                <Link className="pager-link pager-next" to={`/knowledge/${next.id}`}>
                  <span className="pager-label">下一节</span>
                  <span className="pager-title">{next.title}</span>
                </Link>
              )}
            </nav>
          )}
        </div>

        <aside className="knowledge-aside" aria-label="来源与关联">
          <section>
            <h2>教材定位</h2>
            <p>{point.textbook.chapter} {point.textbook.sections?.join('、')}</p>
            {point.textbook.printed_pages && <p>印刷 {point.textbook.printed_pages}</p>}
            {point.textbook.pdf_pages && <p>PDF {point.textbook.pdf_pages}</p>}
          </section>
          {point.pptSources.length > 0 && (
            <section><h2>课件定位</h2>{point.pptSources.map((source) => <div className="source-item" key={`${source.file}-${source.pages}`}><p>{source.file}</p><p>PDF 页 {source.pages}</p>{source.notes && <p>{source.notes}</p>}</div>)}</section>
          )}
          {related.length > 0 && (
            <section><h2>关联知识点</h2><ul className="aside-links">{related.map((item) => <li key={item.id}><Link to={`/knowledge/${item.id}`}>{item.title}</Link></li>)}</ul></section>
          )}
          {point.exerciseIds.length > 0 && (
            <section>
              <h2>习题入口</h2>
              <ul className="exercise-list">
                {point.exerciseIds.map((exerciseId) => {
                  const exercise = data.exercises.find((item) => item.id === exerciseId);
                  return <li key={exerciseId}>{exercise ? <Link to={`/exercise/${exerciseId}`}>{exerciseId}</Link> : exerciseId}</li>;
                })}
              </ul>
              <p className="aside-note">点击题号查看教材原题与 AI 助教讲解；原页未附答案，讲解不冒充教材答案。</p>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
