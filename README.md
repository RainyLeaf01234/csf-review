# 计算系统基础 期末复习

复习资料和一个静态复习网站：https://rainyleaf01234.github.io/csf-review/

## 目录

    knowledge/        知识点正文、知识地图、索引
    exercises/        57 份习题卡（题面按教材原页整理）
    analysis/         教材和 PPT 的核对报告
    website/          网站源码
    PROJECT_STATE.md  进度和验收记录

## 网站

Vite + React + TypeScript，没后端。构建时用 node 脚本把 Markdown 生成 `course.json`，路由用 HashRouter。需要 Node 24。

    cd website
    npm install
    npm run dev      # 本地看
    npm run test     # 测试
    npm run build    # 打包到 dist/

push 到 main 会自动跑 GitHub Actions 部署到 Pages，配置在 `.github/workflows/deploy.yml`。

## 说明

内容以教材和课件为准，网站只是复习入口。原始教材、课件和考试资料不入库，仓库里只保留章节、页码等文字引用。`website/public/diagrams/` 里的 SVG 是网页自绘的示意图，页面都标了「网页自绘示意 · 非教材原图」；习题卡里的讲解是 AI 助教写的，不是教材答案。
