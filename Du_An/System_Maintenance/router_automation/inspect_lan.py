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

    # Click Network on menuTree
    print("[*] Clicking Network on menuTree...")
    page.evaluate("$('#menuTree li.ml1:contains(\"Network\") > a').click()")
    time.sleep(1)

    # Inspect submenu under Network
    submenus = page.evaluate("""
    () => {
        let res = [];
        $('#menuTree li.ml1:contains("Network") li').each(function() {
            res.push({ text: $(this).text().trim(), html: $(this).html() });
        });
        return res;
    }
    """)
    print("SUBMENUS UNDER NETWORK:", [s['text'] for s in submenus])

    # Click LAN
    print("[*] Clicking LAN...")
    page.evaluate("$('#menuTree li:contains(\"LAN\") > a').click()")
    time.sleep(3)
    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\real_lan_view.png")

    # Inspect inputs on LAN view
    inputs = page.evaluate("""
    () => {
        let res = [];
        $('input:visible').each(function() {
            res.push({ id: this.id, name: this.name, val: $(this).val(), label: $(this).closest('tr, .form-line').text().trim().replace(/\\s+/g, ' ') });
        });
        return res;
    }
    """)
    print("LAN_INPUTS:")
    for inp in inputs:
        print(inp)

    browser.close()
