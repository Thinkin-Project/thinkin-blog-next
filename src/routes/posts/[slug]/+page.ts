import type { Component } from 'svelte';

import { error } from '@sveltejs/kit';

import type { ArticleMeta } from '#lib/types/index.js';

import type { PageLoad } from './$types';

const postLoaders = import.meta.glob('/src/posts/*/index.md');
const rawPostLoaders = import.meta.glob('/src/posts/*/index.md', {
    query: '?raw',
    import: 'default'
}) as Record<string, () => Promise<string>>;

export const load: PageLoad = async ({ params, data }) => {
    try {
        const postLoader = postLoaders[`/src/posts/${params.slug}/index.md`];
        const rawContentLoader = rawPostLoaders[`/src/posts/${params.slug}/index.md`];
        if (!postLoader || !rawContentLoader) {
            throw new Error(`post not found: ${params.slug}`);
        }

        const post = (await postLoader()) as {
            default: Component;
            metadata: ArticleMeta;
            plugin_data?: { reading_time?: { minutes: number } };
        };
        const rawContent = { default: await rawContentLoader() };

        // 解析 ogImage 路徑 (如果存在且為相對路徑)
        let ogImageUrl = post.metadata.ogImage;
        if (ogImageUrl && ogImageUrl.startsWith('.')) {
            // 取得所有文章圖片的 URL 映射
            const images = import.meta.glob('/src/posts/**/*.{jpg,jpeg,png,webp,svg,gif}', {
                query: '?url',
                import: 'default',
                eager: true
            });

            // 構建與 import.meta.glob 格式一致的完整路徑
            // 例如 ./hero.jpeg -> /src/posts/slug/hero.jpeg
            const normalizedPath = ogImageUrl.startsWith('./') ? ogImageUrl.slice(2) : ogImageUrl;
            const fullPath = `/src/posts/${params.slug}/${normalizedPath}`;

            if (images[fullPath]) {
                ogImageUrl = images[fullPath] as string;
            }
        }

        // 提取標題 (h2, h3)，並跳過 code fence 內的內容
        const headingLines: string[] = [];
        const lines = rawContent.default.split('\n');
        let activeFence: '```' | '~~~' | null = null;

        for (const line of lines) {
            const trimmed = line.trimStart();

            if (trimmed.startsWith('```') || trimmed.startsWith('~~~')) {
                const fence = trimmed.startsWith('```') ? '```' : '~~~';
                if (!activeFence) {
                    activeFence = fence;
                } else if (activeFence === fence) {
                    activeFence = null;
                }
                continue;
            }

            if (activeFence) {
                continue;
            }

            if (line.startsWith('## ') || line.startsWith('### ')) {
                headingLines.push(line);
            }
        }

        const headings = headingLines.map((line: string) => {
            const level = line.startsWith('### ') ? 3 : 2;
            const title = line.replace(/^#{2,3}\s+/, '').trim();
            const slug = title
                .toLowerCase()
                .replace(/[^\w\s\u4e00-\u9fa5-]/g, '')
                .trim()
                .replace(/\s+/g, '-');
            return { level, title, slug };
        });

        return {
            content: post.default,
            meta: {
                ...post.metadata,
                readingTime: post.plugin_data?.reading_time?.minutes,
                ogImage: ogImageUrl
            },
            headings,
            ...data
        };
    } catch (err) {
        console.error(err);
        error(404, `Could not find ${params.slug}`);
    }
};
