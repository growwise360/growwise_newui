const {chromium,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
const path=require('node:path');
const base=process.env.E2E_BASE_URL || 'http://127.0.0.1:3017';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) throw new Error('This fixture audit is local-only.');
const out=path.resolve(__dirname,'../docs/editorial/evidence/december-implementation');
(async()=>{
 const browser=await chromium.launch();
 let payload;
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.addInitScript(()=>{window.grecaptcha={ready:cb=>cb(),execute:async()=> 'local-test-token'};});
  await page.route('**/*',async route=>{
   const req=route.request();const url=new URL(req.url());
   if(req.method()==='POST'){
    if(url.pathname==='/api/assessment') payload=req.postDataJSON();
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true})});
   }
   if(url.protocol.startsWith('http')&&url.origin!==base)return route.abort();
   return route.continue();
  });
  await page.goto(base+'/growwise-blogs/high-school-essay-writing-format');
  const program=page.getByRole('link',{name:'Explore high-school English',exact:true});
  await program.scrollIntoViewIfNeeded();await program.click();
  await expect(page).toHaveURL(base+'/academic/english');
  const blogCta=await page.evaluate(()=>(window.dataLayer||[]).filter(e=>e.event==='blog_cta_clicked'&&e.blog_slug==='high-school-essay-writing-format'));
  expect(blogCta).toHaveLength(1);expect(blogCta[0].cta_type).toBe('program');
  await page.locator('#high-school-english').getByRole('link',{name:'Grade 10',exact:true}).click();
  await expect(page.getByTestId('assessment-subject-interest-trigger')).toContainText('English');
  await expect(page.getByTestId('assessment-grade-trigger')).toContainText('Grade 10');
  await page.getByLabel(/Parent Name/i).fill('Local QA Parent');
  await page.getByLabel(/Email Address/i).fill('local-qa@example.com');
  await page.getByLabel(/Phone Number/i).fill('2025550123');
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  const submit=page.getByTestId('assessment-submit');
  await submit.scrollIntoViewIfNeeded();await submit.click();
  await expect(page).toHaveURL(/\/book-assessment\/thank-you(?:\?.*)?$/);
  await expect(page.getByRole('heading',{level:1,name:/request received|thank you/i})).toBeVisible();
  expect(payload.subjects).toEqual(['English']);expect(payload.grade).toBe('Grade 10');
  const lead=await page.evaluate(()=>(window.dataLayer||[]).find(e=>e.event==='generate_lead'&&e.lead_source==='book_assessment'));
  expect(lead.assessment_price).toBe(0);expect(lead.value).toBeUndefined();
  await page.screenshot({path:out+'/mobile-conversion-confirmation.png',fullPage:true});
  const result={passed:true,viewport:390,journey:'New essay-writing article -> English hub -> selected Grade 10 -> English assessment -> mocked submit -> request confirmation',subject:payload.subjects,grade:payload.grade,assessmentType:payload.assessmentType,consentFields:Object.fromEntries(Object.entries(payload).filter(([k])=>/consent|sms|communication/i.test(k))),allPostsMocked:true,externalBrowserRequestsBlocked:true};
  result.analytics={blogCtaEvents:blogCta.length,ctaType:blogCta[0].cta_type,freeAssessmentPrice:lead.assessment_price,noFixed49LeadValue:lead.value===undefined};
  await fs.writeFile(out+'/conversion-check.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
