import { useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { ReadingProgress } from './components/ReadingProgress';
import type { CourseData } from './data/types';
import { HomePage } from './pages/HomePage';
import { ExercisePage } from './pages/ExercisePage';
import { KnowledgePage } from './pages/KnowledgePage';
import { MapPage } from './pages/MapPage';
import { ModulePage } from './pages/ModulePage';

function decodeHash(hash: string): string {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}

function NavigationEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash ? decodeHash(hash.slice(1)) : '';
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link is-active' : 'nav-link');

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
        <div className="site-header-inner">
          <Link className="site-brand" to="/" aria-label="计算系统基础首页"><span className="brand-mark">CSF</span><strong>计算系统基础</strong></Link>
          <nav aria-label="主导航">
            <NavLink to="/" end className={navLinkClass}>首页</NavLink>
            <NavLink to="/map" className={navLinkClass}>知识地图</NavLink>
          </nav>
        </div>
        <ReadingProgress />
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
