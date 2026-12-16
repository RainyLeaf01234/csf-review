import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import type { CourseData } from './data/types';
import { HomePage } from './pages/HomePage';
import { ExercisePage } from './pages/ExercisePage';
import { KnowledgePage } from './pages/KnowledgePage';
import { MapPage } from './pages/MapPage';
import { ModulePage } from './pages/ModulePage';

function NavigationEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, left: 0 });
  }, [pathname, hash]);

  return null;
}

export function App({ data }: { data: CourseData }) {
  return (
    <div className="site-shell">
      <NavigationEffects />
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        const main = document.getElementById('main-content');
        main?.focus();
        main?.scrollIntoView();
      }}>跳到正文</a>
      <header className="site-header">
        <Link className="site-brand" to="/" aria-label="计算系统基础首页"><span>CSF</span><strong>计算系统基础</strong></Link>
        <nav aria-label="主导航"><Link to="/">首页</Link><Link to="/map">知识地图</Link></nav>
      </header>
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage data={data} />} />
          <Route path="/map" element={<MapPage data={data} />} />
          <Route path="/module/:moduleId" element={<ModulePage data={data} />} />
          <Route path="/knowledge/:id" element={<KnowledgePage data={data} />} />
          <Route path="/exercise/:exerciseId" element={<ExercisePage data={data} />} />
          <Route path="*" element={<div className="not-found"><p className="eyebrow">404</p><h1>页面不存在</h1><Link to="/">返回首页</Link></div>} />
        </Routes>
      </main>
      <footer className="site-footer"><p>计算系统基础 · 期末复习</p><p>教材为主要依据，课件用于教学组织与补充；跨模块关联仅用于复习导航。</p></footer>
    </div>
  );
}
