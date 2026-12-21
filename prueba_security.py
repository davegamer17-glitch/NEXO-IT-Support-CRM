"""Prueba funcional del laboratorio Security Control (solo datos sintéticos)."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(accept_downloads=True)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto((Path(__file__).parent / "web/security.html").resolve().as_uri())
    expect(page.locator("#openCount")).to_have_text("3")
    page.locator("#scenario").select_option("access")
    page.locator("#simulate").click()
    expect(page.locator("#openCount")).to_have_text("4")
    expect(page.locator("#detail h2")).to_contain_text("SC-0004")
    page.locator("#note").fill("Revisión simulada iniciada.")
    page.get_by_role("button", name="Guardar actuación").click()
    expect(page.locator("#detail")).to_contain_text("En verificación")
    page.locator("#nextStatus").select_option("Cerrada")
    page.locator("#note").fill("Intento de cierre sin verificación.")
    page.get_by_role("button", name="Guardar actuación").click()
    expect(page.locator("#message")).to_contain_text("Para cerrar")
    page.locator("#outcome").select_option("Incidente simulado confirmado")
    for checkbox in page.locator("#reviewForm input[type=checkbox]").all():
        checkbox.check()
    page.get_by_role("button", name="Guardar actuación").click()
    expect(page.locator("#message")).to_contain_text("se escala antes")
    page.locator("#nextStatus").select_option("Escalada")
    page.locator("#note").fill("Escalado ficticio a supervisor.")
    page.get_by_role("button", name="Guardar actuación").click()
    expect(page.locator("#escalatedCount")).to_have_text("1")
    page.locator("#nextStatus").select_option("Cerrada")
    page.locator("#note").fill("Cierre del ejercicio tras revisión ficticia.")
    page.get_by_role("button", name="Guardar actuación").click()
    expect(page.locator("#closedCount")).to_have_text("1")
    page.reload()
    page.locator("#search").fill("SC-0004")
    page.get_by_role("button", name="SC-0004", exact=False).click()
    expect(page.locator("#detail")).to_contain_text("Cierre del ejercicio")
    expect(page.locator("#detail")).to_contain_text("Escalado ficticio")
    with page.expect_download() as dl:
        page.locator("#export").click()
    csv = dl.value.path().read_text(encoding="utf-8-sig")
    assert "SC-0004" in csv and "SIMULADO" in csv and "SC-0001" not in csv
    for width in (1366, 390):
        page.set_viewport_size({"width":width,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.once("dialog", lambda d: d.accept())
    page.locator("#reset").click()
    expect(page.locator("#openCount")).to_have_text("3")
    expect(page.locator("#closedCount")).to_have_text("0")
    assert not errors, errors
    browser.close()
print("OK: recepción, verificación, cierre restringido, escalado, historial, persistencia, filtros, CSV, responsive y restauración.")
