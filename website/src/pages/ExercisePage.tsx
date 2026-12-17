import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TableOfContents, useActiveHeading, useArticleHeadings } from '../components/TableOfContents';
import { useMediaQuery } from '../lib/useMediaQuery';
import type { CourseData } from '../data/types';

export function ExercisePage({ data }: { data: CourseData }) {
  const { exerciseId } = useParams();
  const exercise = data.exercises.find((item) => item.id === exerciseId);
  const mainRef = useRef<HTMLDivElement>(null);
  const headings = useArticleHeadings(mainRef, exercise?.id ?? '');
  const activeId = useActiveHeading(headings);
  const showRail = useMediaQuery('(min-width: 1280px)');

  if (!exercise) {
    return <div className="not-found"><p className="eyebrow">未找到内容</p><h1>没有这道习题</h1><Link to="/map">返回知识地图</Link></div>;
  }

  const points = exercise.knowledgePointIds
    .map((pointId) => data.knowledgePoints.find((item) => item.id === pointId))
    .filter((item) => item !== undefined);
  const lightCode = points.some((item) => /^M[4-6]-/.test(item.id));

  return (
    <article className={lightCode ? 'exercise-page light-code' : 'exercise-page'}>
      <nav className="breadcrumbs" aria-label="面包屑">
        <Link to="/map">知识地图</Link><span aria-hidden="true"> / </span><span>教材习题</span><span aria-hidden="true"> / </span><span>第 {exercise.number} 题</span>
      </nav>
      <header className="knowledge-header">
        <p className="eyebrow">教材习题{exercise.textbook.chapter ? ` · ${exercise.textbook.chapter}` : ''}</p>
        <h1>习题 {exercise.number} {exercise.title}</h1>
        <div className="verification-line"><span>{exercise.sourceStatus}</span><span>{exercise.answerStatus}</span></div>
      </header>

      <div className="knowledge-layout">
        {showRail && (
          <div className="knowledge-toc">
            <TableOfContents items={headings} activeId={activeId} variant="rail" />
          </div>
        )}

        <div className="knowledge-main" ref={mainRef}>
          {!showRail && <TableOfContents items={headings} activeId={activeId} variant="disclosure" />}
          <MarkdownRenderer content={exercise.body} />
        </div>

        <aside className="knowledge-aside" aria-label="来源与关联">
          <section>
            <h2>教材定位</h2>
            <p>{exercise.textbook.chapter} {exercise.textbook.sections?.join('、')}</p>
            {exercise.textbook.printed_pages && <p>印刷页 {exercise.textbook.printed_pages}</p>}
            {exercise.textbook.pdf_pages && <p>PDF 页 {exercise.textbook.pdf_pages}</p>}
          </section>
          {exercise.pptNotes && (
            <section><h2>课件作业提示</h2><p>{exercise.pptNotes}</p></section>
          )}
          {points.length > 0 && (
            <section>
              <h2>关联知识点</h2>
              <ul className="aside-links">{points.map((item) => <li key={item.id}><Link to={`/knowledge/${item.id}`}>{item.title}</Link></li>)}</ul>
            </section>
          )}
          <section>
            <h2>答案说明</h2>
            <p>题面依据教材原页整理；讲解为 AI 助教补充，原页未附答案，不冒充教材答案。</p>
          </section>
        </aside>
      </div>
    </article>
  );
}
