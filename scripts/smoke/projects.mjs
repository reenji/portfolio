import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { attribute, frontMatter, locales, origin, page, projectFiles, read, root, routes, slugs, text } from './helpers.mjs';

// Every project exists in both languages, is listed and linked on its home, and has a page with
// its title, summary, cover (if any) and history (only when it has one). The sitemap lists every
// page in both languages and robots points to it.
export default function checkProjects() {
  assert.ok(slugs.length > 0, 'There is at least one project');
  assert.deepEqual(projectFiles('en'), projectFiles('pt-br'), 'Every project exists in both languages');

  for (const { lang, prefix, folder } of locales) {
    const home = page(lang, '/').html;
    const homeText = text(home);
    for (const slug of slugs) {
      const project = frontMatter(folder, slug);
      assert.ok(homeText.includes(project.title) && homeText.includes(project.summary), `${lang} home lists ${slug} with its summary`);
      assert.ok(home.includes(`href="${prefix}/projetos/${slug}/"`), `${lang} home links to the ${slug} page`);
    }
  }

  for (const { lang, folder } of locales) {
    for (const slug of slugs) {
      const project = frontMatter(folder, slug);
      const article = page(lang, `/projetos/${slug}/`).html.match(/<article\b[\s\S]*?<\/article>/)?.[0];
      assert.ok(article, `${lang} ${slug} page has its article`);
      assert.ok(text(article).includes(project.title) && text(article).includes(project.summary), `${lang} ${slug} page shows its title and summary`);
      if (project.cover) {
        const image = article.match(new RegExp(`<img\\b[^>]*src="${project.cover}"[^>]*>`))?.[0];
        assert.ok(image, `${lang} ${slug} page shows its cover`);
        assert.equal(attribute(image, /<img\b[^>]*>/, 'alt'), project.coverAlt, `${lang} ${slug} cover has its description`);
        assert.ok(existsSync(join(root, project.cover.slice(1))), `${slug} cover file exists`);
      } else {
        assert.doesNotMatch(article, /<img\b/, `${lang} ${slug} has no cover, so the page has no image`);
      }
      assert.equal(/\bid="historico"/.test(article), project.hasHistory, `${lang} ${slug} shows a history only when it has entries`);
    }
  }

  const sitemap = read(join(root, 'sitemap.xml'));
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, location]) => location).sort();
  assert.deepEqual(locations, locales.flatMap(({ prefix }) => routes.map((route) => `${origin}${prefix}${route}`)).sort(), 'Sitemap lists every page in both languages');
  for (const [, entry] of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
    for (const hreflang of ['pt-BR', 'en', 'x-default']) assert.match(entry, new RegExp(`hreflang="${hreflang}"`), `Sitemap entry links ${hreflang}`);
  }
  const robots = read(join(root, 'robots.txt'));
  assert.match(robots, new RegExp(`^Sitemap: ${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/sitemap\\.xml$`, 'm'), 'Robots points to the sitemap');
}
