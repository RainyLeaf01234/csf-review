import { Link, useParams } from 'react-router-dom';
import type { CourseData } from '../data/types';

export function ModulePage({ data }: { data: CourseData }) {
  const { moduleId } = useParams();
  const module = data.modules.find((item) => item.id === moduleId);

  if (!module) {
    return <div className="not-found"><p className="eyebrow">未找到内容</p><h1>没有这个模块</h1><Link to="/map">返回知识地图</Link></div>;
  }

  const points = new Map(data.knowledgePoints.map((point) => [point.id, point]));
  const pointCount = module.topics.reduce((count, topic) => count + topic.knowledgePointIds.length, 0);

  return (
    <div className="module-page">
      <nav className="breadcrumbs" aria-label="面包屑">
        <Link to="/map">知识地图</Link><span aria-hidden="true"> / </span><span>{module.title}</span>
      </nav>
      <header className="page-intro module-intro">
        <p className="eyebrow">课程模块</p>
        <h1>{module.title}</h1>
        <p>{module.topics.length} 个子专题 · {pointCount} 个知识点。选择知识点进入完整笔记、例题与来源定位。</p>
      </header>
      <section className="module-topics" aria-label={`${module.title}的子专题`}>
        <div className="topic-list">
          {module.topics.map((topic) => (
            <section className="topic-group" id={topic.id} key={topic.id} aria-labelledby={`${topic.id}-title`}>
              <h3 id={`${topic.id}-title`}>{topic.title}</h3>
              <ul>
                {topic.knowledgePointIds.map((id) => {
                  const point = points.get(id);
                  return point ? <li key={id}><Link to={`/knowledge/${id}`}>{point.title}</Link></li> : null;
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
