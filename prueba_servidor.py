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
    assert viewer.request.get(url+'/api/audit').status==403
    tech=login('tecnico',environ['TECH_PASS']) if environ.get('TECH_PASS') else None
    if tech:
        state=tech.request.get(api).json()
        assert state['editor'] is True
        assert put(tech,state['token'],state['revision'])==200
        assert tech.request.get(url+'/api/audit').status==403
    assert viewer.request.get(url+'/api/users').status==403
    accounts=page.request.get(url+'/api/users')
    assert accounts.status==200
    assert all(set(a)=={'username','role'} for a in accounts.json())
    if tech:
        assert tech.request.get(url+'/api/users').status==403
        state=tech.request.get(api).json()
        changed=json.loads(state['payload'])
        changed['guides']=[]
        assert changed!=json.loads(state['payload'])
        assert tech.request.put(api,headers={'X-CSRF-TOKEN':state['token']},data={'revision':state['revision'],'data':changed}).status==403
        assert tech.request.get(api).json()['revision']==state['revision']
    events=page.request.get(url+'/api/audit')
    assert events.status==200
    rows=events.json()
    assert any(r['usuario']=='consulta' and r['resultado']=='DENIED' for r in rows)
    assert any(r['usuario']=='david' and r['resultado']=='CONFLICT' for r in rows)
    assert any(r['usuario']=='david' and r['resultado']=='SUCCESS' for r in rows)
    if tech:
        assert any(r['usuario']=='tecnico' and r['resultado']=='SUCCESS' for r in rows)
    assert page.request.get(url+'/diagnostico.html').status==200
    assert viewer.request.get(url+'/api/health').status==403
    if tech:
        assert tech.request.get(url+'/api/health').status==403
    health=page.request.get(url+'/api/health')
    assert health.status==200 and health.json()['database']=='UP'
    spec=page.request.get(url+'/v3/api-docs')
    assert spec.status==200 and '/api/audit' in spec.json()['paths']
    page.goto(url+'/administracion.html')
    page.get_by_text('Servidor: UP',exact=False).wait_for()
    page.locator('#events tr').first.wait_for()
    browser.close()
    print('OK · acceso, escritura, recarga, conflicto 409, lectura y bloqueo 403')
