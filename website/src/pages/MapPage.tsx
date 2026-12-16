import { Link } from 'react-router-dom';
import type { CourseData } from '../data/types';

export function MapPage({ data }: { data: CourseData }) {
  const points = new Map(data.knowledgePoints.map((point) => [point.id, point]));

  return (
    <div className="map-page">
      <header className="page-intro">
        <p className="eyebrow">课程导航</p>
        <h1>知识地图</h1>
        <p>按 PPT 授课顺序排列模块、专题与知识点。选择知识点，进入完整笔记、例题与来源定位。</p>
      </header>

      <div className="map-layout">
        <nav className="map-index" aria-label="模块索引">
          <p className="map-index-title">模块索引</p>
          <ol>
            {data.modules.map((module) => (
              <li key={module.id}><Link to={`/map#${module.id}`}>{module.title}</Link></li>
            ))}
          </ol>
        </nav>

        <div className="map-modules">
          {data.modules.map((module) => (
            <section className="map-module" id={module.id} key={module.id} aria-labelledby={`${module.id}-title`}>
              <header className="map-module-header">
                <h2 id={`${module.id}-title`}><Link to={`/module/${module.id}`}>{module.title}</Link></h2>
                <p>{module.topics.length} 个专题</p>
              </header>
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
          ))}
        </div>
      </div>
    </div>
  );
}
