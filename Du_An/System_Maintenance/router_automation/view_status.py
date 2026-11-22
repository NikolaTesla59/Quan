import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)
    page = browser.new_page()
    page.goto("http://192.168.1.1/")
    time.sleep(2)

    login_box = page.locator("#pc-login-password")
    if login_box.is_visible():
        login_box.fill(PASSWORD)
        page.locator("#pc-login-btn").click()
        time.sleep(2)
        try:
            m = page.locator("button:has-text('Log In')").last
            if m.is_visible():
                m.click()
                time.sleep(3)
        except:
            pass

    time.sleep(3)
    page.get_by_text("Advanced").first.click()
    time.sleep(2)

    # Click Status
    page.evaluate("$('#menuTree li.ml1:contains(\"Status\") > a').click()")
    time.sleep(3)
    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\final_status_all.png")

    browser.close()
