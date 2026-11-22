import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)
    page = browser.new_page()
    page.goto("http://192.168.1.1/")
    time.sleep(2)

    # Login
    login_box = page.locator("#pc-login-password")
    if login_box.is_visible():
        login_box.fill(PASSWORD)
        page.locator("#pc-login-btn").click()
        time.sleep(2)
        try:
            modal = page.locator("button:has-text('Log In')").last
            if modal.is_visible():
                modal.click()
                time.sleep(3)
        except:
            pass

    time.sleep(3)
    page.get_by_text("Advanced").first.click()
    time.sleep(2)

    # Find menu items
    html = page.evaluate("""
    () => {
        let items = [];
        document.querySelectorAll('ul, li, a, span').forEach(el => {
            let t = el.innerText ? el.innerText.trim() : '';
            if (['Network', 'Wireless', 'LAN', 'DHCP', 'Status'].includes(t)) {
                items.push({ tag: el.tagName, id: el.id, class: el.className, text: t, parentId: el.parentElement ? el.parentElement.id : '' });
            }
        });
        return items;
    }
    """)
    print("MATCHED_MENU_ITEMS:")
    for it in html[:20]:
        print(it)

    browser.close()
