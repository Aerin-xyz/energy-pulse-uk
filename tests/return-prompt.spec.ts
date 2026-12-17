import {test,expect} from '@playwright/test';

for(const width of [390,1366])test(`validated-report return prompt ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const collect:string[]=[];
 page.on('request',request=>{if(/google-analytics\.com\/(g|j)\/collect/.test(request.url()))collect.push(request.url())});
 await page.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/,route=>route.abort());
 await page.goto('/reports/weekly/2026-12-05/');
 await page.getByRole("button",{name:"Allow analytics"}).click();
 const prompt=page.getByRole('complementary',{name:'Check the next source-validated report'});
 await expect(prompt).toContainText('appears only after the next source checks pass');
 const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
 const evidenceHref=await page.getByRole('link',{name:'Checks and source manifest (JSON)'}).getAttribute('href');
 const dailyHref=await page.getByRole('link',{name:'Daily figures (CSV)'}).getAttribute('href');
 await page.getByRole('link',{name:'View the latest reports'}).click();
 await expect(page).toHaveURL(/\/reports\/?$/);
 const event=await page.evaluate(()=>{const rows=(window as any).dataLayer||[];return rows.find((row:any)=>row?.[0]==='event'&&row?.[1]==='return_prompt_click')});
 expect(event?.[2]).toMatchObject({prompt_id:'validated-report-return-prompt-v1',report_path:'/reports/weekly/2026-12-05/'});
 expect(canonical).toBe('https://energymix.info/reports/weekly/2026-12-05/');
 expect(evidenceHref).toBeTruthy();expect(dailyHref).toBeTruthy();
 expect(collect).toEqual([]);
 await page.screenshot({path:`test-results/consented-report-${width}.png`,fullPage:true});
});

test('prompt is present in no-JavaScript prerender',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
 await page.goto('/reports/weekly/2026-12-05/');
 await expect(page.getByText('Next validated brief',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'View the latest reports'})).toHaveAttribute('href','/reports/');
 await context.close();
});

test('declining still allows report navigation without sending or queueing the click',async({page})=>{
 const attempts:string[]=[];
 await page.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/,route=>{attempts.push(route.request().url());return route.abort()});
 await page.goto('/reports/weekly/2026-12-05/');
 await page.getByRole('button',{name:'Essential only'}).click();
 await page.getByRole('link',{name:'View the latest reports'}).click();
 await expect(page).toHaveURL(/\/reports\/?$/);
 expect(await page.evaluate(()=>window.dataLayer?.length||0)).toBe(0);
 expect(attempts).toEqual([]);
});
