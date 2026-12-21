"""Prueba de interfaz del módulo Windows; no lee datos reales del PC."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(accept_downloads=True)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto((Path(__file__).parent / "web/windows.html").resolve().as_uri())
    expect(page.locator("#cpu")).to_have_text("—")
    page.locator("#sample").click()
    expect(page.locator("#origin")).to_contain_text("Ejemplo simulado")
    expect(page.locator("#cpu")).to_have_text("88 %")
    expect(page.locator("#findings")).to_contain_text("CPU elevada")
    data = {"schema": "nexo.windows.snapshot.v1", "source": "windows-local", "capturedUtc":"2026-01-15T10:00:00Z", "os":None, "cpuPct":23, "memory":None, "disks":[], "services":[], "network":None, "logs":[], "warnings":["Prueba sin permisos"]}
    page.locator("#import").set_input_files({"name":"test.json","mimeType":"application/json","buffer":b"\xef\xbb\xbf"+json.dumps(data).encode()})
    expect(page.locator("#cpu")).to_have_text("23 %")
    expect(page.locator("#origin")).to_contain_text("Captura importada")
    expect(page.locator("#warnings")).to_contain_text("Prueba sin permisos")
    page.locator("#import").set_input_files({"name":"bad.json","mimeType":"application/json","buffer":b"{}"})
    expect(page.locator("#message")).to_contain_text("No se pudo importar")
    expect(page.locator("#cpu")).to_have_text("23 %")
    page.locator("#case").select_option("account")
    page.locator("#note").fill("Comprobación de permisos simulada.")
    page.get_by_role("button",name="Descargar ejercicio TXT").click()
    expect(page.locator("#labMessage")).to_contain_text("Completa")
    for checkbox in page.locator("#checks input").all():
        checkbox.check()
    with page.expect_download() as dl:
        page.get_by_role("button",name="Descargar ejercicio TXT").click()
    content=dl.value.path().read_text(encoding="utf-8")
    assert "EJERCICIO SIMULADO" in content and "Comprobación de permisos simulada" in content
    for width in (1366,390):
        page.set_viewport_size({"width":width,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#clear").click()
    expect(page.locator("#cpu")).to_have_text("—")
    assert not errors, errors
    browser.close()
print("OK: ejemplo, importación BOM, rechazo de JSON, controles de ejercicio, descarga TXT y responsive.")
