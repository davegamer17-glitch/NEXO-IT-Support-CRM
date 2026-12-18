"""Prueba de integración para una instancia de ensayo vacía."""
from os import environ
from playwright.sync_api import sync_playwright

url = environ.get('NEXO_URL','http://localhost:8080').rstrip('/')
assert url in ('http://localhost:8080','http://127.0.0.1:18084')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get('CHROME'))
    def login(user, password):
        page = browser.new_page()
        page.set_default_timeout(5000)
        page.goto(url+'/')
        page.fill('[name=username]', user)
        page.fill('[name=password]', password)
        page.click('button[type=submit]')
        page.wait_for_selector('.row')
        return page
    page = login('david',environ['ADMIN_PASS'])
    api = url+'/api/data'
    first = page.request.get(api).json()
    assert first['revision']==0, 'Usa una base de pruebas vacía'
    page.click('nav >> text=Guías')
    page.click('.primary')
    page.fill('[name=title]','Prueba de persistencia')
    page.fill('[name=topic]','Redes')
    page.fill('[name=steps]','Comprobar el enlace')
    page.click('text=Guardar')
    page.wait_for_selector('dialog',state='detached')
    page.reload()
    page.click('nav >> text=Guías')
    page.get_by_text('Prueba de persistencia').wait_for()
    current = page.request.get(api).json()
    import json
    payload = json.loads(current['payload'])
    def put(p, token, revision):
        return p.request.put(api, headers={'X-CSRF-TOKEN':token},data={'revision':revision,'data':payload}).status
    assert put(page,current['token'],0)==409
    viewer=login('consulta',environ['VIEW_PASS'])
    assert viewer.locator('.primary').count()==0
    assert put(viewer,viewer.request.get(api).json()['token'],1)==403
    assert viewer.request.get(api).json()['revision']==1
    browser.close()
    print('OK · acceso, escritura, recarga, conflicto 409, lectura y bloqueo 403')
