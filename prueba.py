from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page()
    p.set_default_timeout(2500)
    p.goto(Path('web/index.html').resolve().as_uri())
    p.click('text=Clientes')
    p.click('.primary')
    for name,value in [('company','Demo'),('contact','David'),('email','d@example.org')]:
        p.fill('[name='+name+']',value)
    p.click('text=Guardar')
    p.click('nav button:first-of-type')
    p.click('.primary')
    p.select_option('[name=client]',label='Demo')
    p.fill('[name=title]','Fallo CRM')
    p.fill('textarea','Error')
    p.click('text=Guardar')
    p.click('text=Fallo CRM')
    p.select_option('[name=status]','2')
    p.fill('textarea','Solucionado')
    p.click('text=Guardar')
    p.reload()
    p.click('text=Resueltas')
    p.fill('input[type=search]','Demo')
    assert p.locator('.row').count()==1
    with p.expect_download() as download:
        p.click('text=Exportar CSV')
    assert 'Solucionado' in download.value.path().read_text()
    b.close()
