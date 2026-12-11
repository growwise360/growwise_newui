const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');
const manifest = require('../src/data/december-blog-manifest.json');
const bodies = require('../src/data/december-blog-bodies.json');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:3017';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) throw new Error('This fixture audit is local-only.');
const out = path.resolve(__dirname, '../docs/editorial/evidence/december-implementation');

(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  const http = [];
  const failures = [];
  try {
    for (const [device, viewport] of [['desktop', {width:1440,height:900}], ['mobile', {width:390,height:844}]]) {
      const context = await browser.newContext({ viewport, acceptDownloads:true });
      await context.route('**/*', async route => {
        const request = route.request(), url = new URL(request.url());
        if (request.method() === 'POST') return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true})});
        if (url.protocol.startsWith('http') && url.origin !== base) return route.abort();
        return route.continue();
      });
      const page = await context.newPage();
      for (const post of manifest) {
        const errors = [], hydration = [];
        const errorListener = error => errors.push(error.message);
        const consoleListener = message => { if (/hydration|hydrated|Minified React error #(418|425)/i.test(message.text())) hydration.push(message.text()); };
        page.on('pageerror', errorListener); page.on('console', consoleListener);
        const href = `/growwise-blogs/${post.slug}`;
        try {
          const response = await page.goto(base + href, {waitUntil:'networkidle',timeout:30000});
          expect(response.status()).toBe(200);
          const raw = await response.text();
          expect(raw).toContain('llm-answer-block');
          await expect(page.locator('h1')).toHaveCount(1);
          await expect(page.locator('h1')).toHaveText(post.headline);
          await expect(page).toHaveTitle(post.seoTitle);
          await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', post.seoTitle);
          await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', post.description);
          await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index,\s*follow/);
          const views = await page.evaluate(slug => (window.dataLayer || []).filter(event => event.event === 'blog_view' && event.blog_slug === slug), post.slug);
          expect(views).toHaveLength(1);
          await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', post.description);
          await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://growwiseschool.org'+href);
          await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content','https://growwiseschool.org'+post.image);
          const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll(elements=>elements.map(element=>JSON.parse(element.textContent)));
          const article = schemas.find(x=>x['@type']==='BlogPosting');
          expect(article.headline).toBe(post.headline);
          expect(article.mainEntityOfPage['@id']).toBe('https://growwiseschool.org'+href);
          const faq = schemas.find(x=>x['@type']==='FAQPage');
          expect(faq.mainEntity.map(x=>x.name)).toEqual(post.faqs.map(x=>x.question));
          for (const item of post.faqs) await expect(page.getByText(item.question,{exact:true})).toBeVisible();
          await expect(page.getByTestId('blog-resource-download')).toHaveAttribute('href',post.resource.href);
          if (post.resource.answerHref) await expect(page.getByTestId('blog-answer-download')).toHaveAttribute('href',post.resource.answerHref);
          const conversion = page.getByTestId('blog-conversion');
          await expect(conversion.getByRole('link',{name:post.programLabel,exact:true})).toHaveAttribute('href',post.programHref);
          if (post.assessmentHref === false) {
            await expect(conversion.locator('a[href*="book-assessment"]')).toHaveCount(0);
            await expect(conversion.locator('a[href="/enroll"]')).toHaveCount(0);
          } else {
            await expect(conversion.locator('a[href*="book-assessment"]')).toHaveAttribute('href',post.assessmentHref);
          }
          const width = await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
          expect(width.document).toBeLessThanOrEqual(width.viewport+1);
          expect(errors).toEqual([]);
          expect(hydration).toEqual([]);
          results.push({device,slug:post.slug,status:200,metadata:true,schema:true,resource:true,conversion:true,noOverflow:true,pageErrors:errors,hydrationWarnings:hydration,passed:true});
          if ([1,11,17,20,23].includes(post.id)) {
            await page.screenshot({path:path.join(out,`${device}-${post.slug}.png`),fullPage:true});
            if (post.id===11 && device==='mobile') await page.getByRole('heading',{name:'Try twelve questions',exact:true}).screenshot({path:path.join(out,'mobile-math-heading.png')});
          }
          if (device==='mobile' && post.id===11) {
            const downloadPromise=page.waitForEvent('download');
            await page.getByTestId('blog-resource-download').click();
            const download=await downloadPromise;
            expect(download.suggestedFilename()).toBe(post.slug+'.pdf');
            expect(await download.failure()).toBe(null);
            const clicks = await page.evaluate(slug => (window.dataLayer || []).filter(event => event.event === 'blog_resource_download_clicked' && event.blog_slug === slug), post.slug);
            expect(clicks).toHaveLength(1);
            expect(clicks[0].resource_type).toBe('student_resource');
          }
        } catch (error) {
          const failure={device,slug:post.slug,passed:false,error:error.message,pageErrors:errors,hydrationWarnings:hydration};
          failures.push(failure);results.push(failure);console.error(JSON.stringify(failure));
        }
        page.off('pageerror',errorListener);page.off('console',consoleListener);
      }
      if(device==='desktop') {
        const llmsResponse=await context.request.get(base+'/llms.txt');
        expect(llmsResponse.status()).toBe(200);const llms=await llmsResponse.text();
        const sitemapResponse=await context.request.get(base+'/sitemap-blogs.xml');
        expect(sitemapResponse.status()).toBe(200);const sitemap=await sitemapResponse.text();
        for(const post of manifest){
          const href='https://growwiseschool.org/growwise-blogs/'+post.slug;
          expect(llms).toContain(href);expect(sitemap.split(`<loc>${href}</loc>`)).toHaveLength(2);
        }
        const targets = new Set(['/robots.txt','/sitemap.xml','/sitemap-pages.xml','/og-image.jpg']);
        for(const post of manifest){
          targets.add(post.resource.href); if(post.resource.answerHref)targets.add(post.resource.answerHref);targets.add(post.image);
          if(post.programHref.startsWith('/'))targets.add(post.programHref);
          for(const related of post.relatedPosts)targets.add(related.href);
          for(const [,target] of bodies[post.slug].matchAll(/\]\((\/[^)]+)\)/g))targets.add(target.split(/[?#]/)[0]);
        }
        for(const target of targets){
          const response=await context.request.get(base+target,{timeout:30000});
          const contentType=response.headers()['content-type']||'';
          expect(response.status(),target).toBe(200);
          if(target.endsWith('.pdf')){
            expect(contentType).toContain('application/pdf');expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-');
          }
          if(target.endsWith('.png'))expect(contentType).toContain('image/');
          http.push({path:target,status:response.status(),contentType});
        }
        for(const target of ['/random-test-url','/abc123','/academic/not-real-page','/growwise-blogs/not-a-real-december-post']){
          const response=await context.request.get(base+target);expect(response.status(),target).toBe(404);http.push({path:target,status:404});
        }
        for(const [target,ids] of [['/academic/english',[1,3,9]],['/academic/math/high-school',[11,15,16]],['/courses/sat-prep',[19,20,21]]]){
          await page.goto(base+target,{waitUntil:'networkidle'});
          for(const id of ids){const post=manifest.find(x=>x.id===id);await expect(page.locator(`a[href="/growwise-blogs/${post.slug}"]`).first()).toBeVisible();}
        }
      }
      await context.close();
      console.log(`${device}: ${results.filter(x=>x.device===device&&x.passed).length}/24 article checks passed`);
    }
  } finally {
    await browser.close();
    await fs.writeFile(path.join(out,'browser-validation.json'),JSON.stringify({base,mode:'production build; actual article content; all POST requests intercepted and external browser requests blocked',results,http,failures},null,2));
  }
  if(failures.length)process.exitCode=1;
  console.log(JSON.stringify({articleChecks:results.length,passed:results.filter(x=>x.passed).length,failed:failures.length,httpChecks:http.length}));
})().catch(error=>{console.error(error);process.exitCode=1;});
