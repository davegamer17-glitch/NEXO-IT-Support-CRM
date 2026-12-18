from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(accept_downloads=True)
    page.goto((Path(__file__).parent / "web/index.html").resolve().as_uri())
    page.get_by_role("link", name="Laboratorio de diagnóstico N1").click()
    expect(page.locator("#titulo")).to_have_text("DNS")
    for i in range(5):
        page.locator("#caso").select_option(str(i))
        expect(page.locator("#pasos input")).to_have_count(5)
        page.locator("#pasos input").first.check()
        expect(page.locator("#estado")).to_have_text("1 de 5 comprobaciones simuladas")
        page.locator("#nota").fill("Prueba de diagnóstico")
        with page.expect_download() as info:
            page.locator("#exportar").click()
        assert "Prueba de diagnóstico" in Path(info.value.path()).read_text(encoding="utf-8")
        page.locator("#reiniciar").click()
        expect(page.locator("#estado")).to_have_text("0 de 5 comprobaciones simuladas")
    browser.close()
print("Laboratorio: pruebas superadas")
