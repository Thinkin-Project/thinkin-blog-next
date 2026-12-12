import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { type MdsvexOptions, mdsvex } from 'mdsvex';
import { createHighlighter } from 'shiki';
import { defineConfig } from 'vite';

type ParsePlugin = NonNullable<MdsvexOptions['parse_plugins']>[number];
type NodeView = Parameters<NonNullable<ParsePlugin['document']>>[0];

// mdsvex 的 highlighter 必須是同步函式，因此在此先建立好
const highlighter = await createHighlighter({
    themes: ['github-dark', 'github-light'],
    langs: [
        'javascript',
        'typescript',
        'svelte',
        'css',
        'html',
        'json',
        'bash',
        'markdown',
        'csharp',
        'powershell',
        'yaml',
        'toml'
    ]
});

// 圖片優化 (Lazy Loading & Zoomable class) 與外部連結 (以新分頁開啟)
const elementAttributes: ParsePlugin = {
    name: 'element_attributes',
    image: {
        parse(node) {
            node.attrs.loading = 'lazy';
            node.attrs.decoding = 'async';
            // 添加識別用的 class，方便後續燈箱攔截
            node.attrs.class = 'zoomable-image';
        }
    },
    link: {
        parse(node) {
            return () => {
                if (/^https?:\/\//i.test(node.href ?? '')) {
                    node.attrs.target = '_blank';
                    node.attrs.rel = 'noopener noreferrer';
                }
            };
        }
    }
};

const collectText = (node: NodeView): string => {
    if (node.type === 'text') return node.text_content;

    let text = '';
    for (let child = node.first_child; child; child = child.next) text += collectText(child);

    return text;
};

// 計算閱讀時間，結果由 `plugin_data.reading_time.minutes` 取得
const readingTime: ParsePlugin = {
    name: 'reading_time',
    document(root, ctx) {
        const text = collectText(root);
        const chineseCount = (text.match(/[一-龥]/g) || []).length;
        const englishCount = text.split(/\s+/).filter((w) => w.length > 0).length;

        ctx.set('minutes', Math.max(1, Math.ceil(chineseCount / 300 + englishCount / 200)));
    }
};

export default defineConfig({
    plugins: [
        tailwindcss(),
        mdsvex({
            extensions: ['.md'],
            heading_ids: true,
            smart_punctuation: true,
            parse_plugins: [elementAttributes, readingTime],
            highlight: (code, { lang, inline }) =>
                inline
                    ? null
                    : highlighter.codeToHtml(code, {
                          lang: lang || 'text',
                          themes: { light: 'github-light', dark: 'github-dark' }
                      })
        }),
        sveltekit({
            extensions: ['.svelte', '.md'],
            // Consult https://svelte.dev/docs/kit/integrations
            // for more information about preprocessors
            preprocess: [vitePreprocess()],

            // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
            // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
            // See https://svelte.dev/docs/kit/adapters for more information about adapters.
            adapter: adapter()
        })
    ]
});
