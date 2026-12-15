import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { projects } from './src/config/projects.ts';
import { portraitQuery, sceneNames } from './src/config/detailImages.ts';

export default defineConfig({
  plugins: [react(), {
    name: 'detail-first-paint',
    transformIndexHtml(html, ctx) {
      // Route fragments are invisible to the server. Select only the matching
      // background in the document head, before the main bundle has executed.
      const routes = Object.fromEntries(projects.map(p => ['#/projects/' + p.id, p.chapter]));
      routes['#/projects/campus-events'] = 'campus';
      const assets = Object.keys(ctx.bundle ?? {});
      const imagePath = (stem: string) => {
        if (!ctx.bundle) return '/src/assets/backgrounds/' + stem + '.webp';
        const file = assets.find(path => path.startsWith('assets/' + stem + '-') &&
          !path.startsWith('assets/' + stem + '-portrait-') && path.endsWith('.webp'));
        if (!file) throw new Error('Missing built detail image ' + stem);
        return './' + file;
      };
      const scenes = Object.entries(sceneNames);
      const urls = Object.fromEntries(scenes.map(([key, stem]) => [key, [imagePath(stem), imagePath(stem+'-portrait')]]));
      const previews = scenes.map(([key, stem]) => {
        const data = readFileSync(new URL('./src/assets/backgrounds/'+stem+'-preview.webp', import.meta.url));
        return '--preview-' + key + ':url(data:image/webp;base64,' + data.toString('base64') + ')';
      }).join(';');
      // The viewport meta must be parsed before evaluating the phone query.
      return html.replace('<!-- detail-first-paint -->', () => `
        <style>:root{${previews}}html[data-detail] #root:empty:before{content:"";position:fixed;inset:0;background-color:#111c25;background-position:center;background-size:cover;background-image:linear-gradient(#08121a80,#08121aa0),var(--opening-image),var(--opening-scene)}</style>
        <script>(()=>{
          const key=(${JSON.stringify(routes)})[location.hash];
          if(!key)return;
          document.documentElement.dataset.detail=key;
          document.documentElement.style.setProperty('--opening-scene','var(--preview-'+key+')');
          const link=document.createElement('link');
          link.rel='preload';link.as='image';link.fetchPriority='high';
          link.href=(${JSON.stringify(urls)})[key][matchMedia(${JSON.stringify(portraitQuery)}).matches?1:0];
          document.documentElement.style.setProperty('--opening-image','url("'+link.href+'")');
          document.head.append(link);
        })()</script>`);
    }
  }],
  // Relative assets work at both username.github.io/ and username.github.io/repository/.
  base: './',
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
