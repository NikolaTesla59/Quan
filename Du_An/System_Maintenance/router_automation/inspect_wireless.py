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

    # Click Wireless on menuTree
    print("[*] Clicking Wireless on menuTree...")
    page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
    time.sleep(1)

    # Inspect submenu under Wireless
    submenus = page.evaluate("""
    () => {
        let res = [];
        $('#menuTree li.ml1:contains("Wireless") li').each(function() {
            res.push({ text: $(this).text().trim(), html: $(this).html() });
        });
        return res;
    }
    """)
    print("SUBMENUS UNDER WIRELESS:", [s['text'] for s in submenus])

    # Click Wireless Settings
    print("[*] Clicking Wireless Settings...")
    page.evaluate("$('#menuTree li:contains(\"Wireless Settings\") > a').click()")
    time.sleep(3)
    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wireless_settings_view.png")

    # Inspect all select elements and radio buttons
    info = page.evaluate("""
    () => {
        let res = [];
        $('select:visible').each(function() {
            let opts = $(this).find('option').map(function() { return $(this).val() + ':' + $(this).text(); }).get();
            res.push({ id: this.id, name: this.name, val: $(this).val(), options: opts.slice(0, 10) });
        });
        return res;
    }
    """)
    print("WIRELESS_SELECTS:", info)

    browser.close()
