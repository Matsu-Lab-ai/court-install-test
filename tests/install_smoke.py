"""Run with python tests/install_smoke.py after installing Playwright and Chromium."""
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = "https://matsu-lab-ai.github.io/court-install-test/"
SCRIPT = "court-install-test.user.js"


def serve(route):
    files = {URL: "index.html", URL + "apple-touch-icon.png": "apple-touch-icon.png"}
    if route.request.url in files:
        route.fulfill(path=ROOT / files[route.request.url])
    else:
        route.abort()


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", serve)
    page.goto(URL)
    step = page.locator("[data-step]:visible")
    for number in (1, 2, 3):
        expect(step).to_have_attribute("data-step", str(number))
        step.locator(f'[data-next="{number + 1}"]').click()
    expect(page.locator("#install")).to_have_attribute(
        "href", "https://raw.githubusercontent.com/Matsu-Lab-ai/court-install-test/main/" + SCRIPT
    )
    expect(page.locator("#notyet")).to_be_visible()
    expect(page.locator("#nextHome")).to_be_hidden()
    with page.expect_navigation():
        page.locator("#reload").click()
    expect(step).to_have_attribute("data-step", "4")
    step.locator('[data-next="3"]').click()
    print("PASS guide steps, install URL and reload")

    for _ in range(2):
        page.add_script_tag(path=ROOT / SCRIPT)
    panel = page.locator("#test #court-install-test")
    expect(panel).to_have_count(1)
    expect(panel).to_be_visible()
    expect(page.locator("#notyet")).to_be_hidden()
    expect(page.locator("#nextHome")).to_be_hidden()
    panel.get_by_role("button", name="動作確認").click()
    expect(panel.locator("button")).to_contain_text("動作確認完了")
    page.locator("#nextHome button").click()
    expect(step).to_have_attribute("data-step", "5")
    page.locator("#homeDone").click()
    expect(step).to_have_attribute("data-step", "6")
    expect(page.locator("#status")).to_have_text("導入確認完了（自己申告）")
    page.reload()
    expect(step).to_have_attribute("data-step", "4")
    expect(page.locator("#nextHome")).to_be_hidden()
    if errors:
        raise AssertionError(errors)
    print("PASS detection, duplicate prevention, verification, completion and reset")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"))
        print("Chromium", browser.version)
        check(browser.new_page(viewport={"width": 390, "height": 844}))
        browser.close()
