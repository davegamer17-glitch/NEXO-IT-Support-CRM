from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page()
    p.set_default_timeout(2500)
    p.goto(Path('web/index.html').resolve().as_uri())
    p.click('nav >> text=Clientes')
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
    p.click('.legend >> text=Resueltas')
    p.fill('input[type=search]','Demo')
    assert p.locator('.row').count()==1
    with p.expect_download() as download:
        p.click('text=Exportar CSV')
    assert 'Solucionado' in download.value.path().read_text()
    p.click('nav >> text=Inventario')
    p.click('.primary')
    p.fill('[name=code]', 'PC-17')
    p.fill('[name=model]', 'Portátil')
    p.select_option('[name=client]',label='Demo')
    p.click('text=Guardar')
    p.reload()
    p.click('nav >> text=Clientes')
    p.click('.row >> text=Demo')
    assert 'PC-17' in p.inner_text('dialog')
    p.click('text=Cerrar')
    p.click('nav >> text=Incidencias')
    p.click('.sla button')
    assert p.locator('.row').count()==1
    p.click('.bar >> text=Alta')
    assert p.locator('.row').count()==2
    p.click('text=Limpiar')
    for width in [1366,390]:
        p.set_viewport_size({'width':width,'height':900})
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.evaluate("""() => {let d=JSON.parse(localStorage.nexo2);delete d.assets;d.tickets.forEach(t=>{delete t.created;delete t.closed});localStorage.nexo2=JSON.stringify(d)}""")
    p.reload()
    assert p.locator('.row').count()==7 and p.get_by_text('Sin fecha').count()==7
    b.close()
