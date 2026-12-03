from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,height in [(1366,850),(900,1100),(390,850)]:
        ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1)
        page=ctx.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
        page.set_content(html,wait_until='load')
        page.locator('#winStart').click()
        page.locator('#winLauncher [data-page="salary"]').click()
        assert page.locator('form[data-form="salary"]').is_visible()
        for sel,val in [('#salaryTotal','100'),('#salaryProviderPct','3.5'),('#salaryProfitPct','1.5'),('#salarySham','0')]:page.locator(sel).fill(val)
        assert page.locator('#salaryNet').inner_text()=='+$1.50',page.locator('#salaryNet').inner_text()
        assert page.locator('#salaryLiveLoss').inner_text()=='$0.00'
        assert page.locator('#salaryLiveGain').inner_text()=='$1.50'
        assert page.locator('#salaryNetStatus').inner_text()=='ربح متوقع'
        assert 'ربحاً' in page.locator('#salaryAnalysisTitle').inner_text()
        assert page.locator('#salaryBreakEvenPct').inner_text()=='0.00%'
        assert page.locator('#salaryFinal').get_attribute('data-outcome')=='profit'
        assert 'ليست خسارة' in page.locator('.salary-kpi-grid').inner_text()
        # Changing a single input must update outcome without any submit, blur, or delay.
        page.locator('#salaryProfitPct').fill('7')
        page.locator('#salarySham').fill('2')
        assert page.locator('#salaryNet').inner_text()=='+$5.00',page.locator('#salaryNet').inner_text()
        assert page.locator('#salaryLiveGain').inner_text()=='$5.00'
        assert page.locator('#salaryLiveLoss').inner_text()=='$0.00'
        assert page.locator('#salaryNetStatus').inner_text()=='ربح متوقع'
        assert page.locator('#salaryBreakEvenPct').inner_text()=='2.00%'
        # Breakeven and invalid inputs.
        page.locator('#salaryProfitPct').fill('2')
        assert page.locator('#salaryNetStatus').inner_text()=='نقطة تعادل'
        assert page.locator('#salaryLiveGain').inner_text()=='$0.00'
        assert page.locator('#salaryLiveLoss').inner_text()=='$0.00'
        page.locator('#salaryProfitPct').fill('')
        assert page.locator('#salaryNet').inner_text()=='—'
        assert page.locator('#salaryNetStatus').inner_text()=='بيانات غير مكتملة'
        page.locator('#salaryProfitPct').fill('7')
        assert page.locator('form[data-form="salary"] button[type="submit"]').is_visible()
        page.locator('form[data-form="salary"] button[type="submit"]').click()
        assert 'سجل عمليات سحب الرواتب' in page.locator('#view').inner_text()
        assert '+$5.00' not in page.locator('#view .salary-live-card.loss').inner_text()
        if errors:raise AssertionError((width,errors))
        body_w=page.evaluate('document.body.scrollWidth');vw=page.evaluate('window.innerWidth')
        assert body_w<=vw+3,(width,body_w,vw)
        page.screenshot(path=str(root/f'salary_live_{width}.png'),full_page=True)
        print('PASS',width,'provider not loss, live gain/loss/breakeven/invalid, save, width',body_w)
        ctx.close()
    browser.close()