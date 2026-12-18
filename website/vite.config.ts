import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

function normalizeBase(raw: string | undefined): string {
  const trimmed = raw?.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

// 旧版 iOS Safari 不支持正则后行断言，命中即整页白屏；站点内容无裸邮箱与裸链接，去掉断言不影响渲染
function stripLookbehind(): Plugin {
  const patterns = [
    '(?<![\\da-z])',
    '(?<![\\w+\\-.@])',
    '(?<![\\w+\\-.]|(?:^|[^\\d@A-Za-z])(?:mailto|xmpp):)',
  ];
  return {
    name: 'strip-lookbehind',
    transform(code, id) {
      if (!id.includes('mdast-util-gfm-autolink-literal')) return null;
      let next = code;
      for (const pattern of patterns) next = next.split(pattern).join('');
      if (next.includes('(?<!')) throw new Error(`未处理的后行断言：${id}`);
      return next === code ? null : { code: next, map: null };
    },
  };
}

export default defineConfig({
  base: normalizeBase(process.env.BASE_PATH),
  plugins: [react(), stripLookbehind()],
  // rehype-katex 7 自带 katex 0.16，生成的 HTML 类名（base/sizing/strut）与根依赖 katex 0.19 的 CSS 不匹配，统一到 0.19
  resolve: {
    alias: [
      {
        find: /^katex$/,
        replacement: fileURLToPath(new URL('./node_modules/katex/dist/katex.mjs', import.meta.url)),
      },
    ],
  },
  build: {
    target: 'es2015',
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    server: {
      // 让 rehype-katex 走 Vite 解析，测试里也套用上面的 katex 别名
      deps: {
        inline: ['rehype-katex'],
      },
    },
  },
});
