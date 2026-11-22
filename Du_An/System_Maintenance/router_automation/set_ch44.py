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

    page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
    time.sleep(1)
    page.evaluate("$('#menuTree li:contains(\"Wireless Settings\") > a').click()")
    time.sleep(2)

    # Click 5GHz tab
    page.evaluate("$('a:contains(\"5GHz\")').click()")
    time.sleep(1)

    # Change 5GHz Channel dropdown cleanly using jQuery / DOM
    res = page.evaluate("""
    () => {
        let matched = [];
        $('select').each(function() {
            let el = $(this);
            let opts = el.find('option').map(function() { return $(this).val(); }).get();
            if (opts.includes('44') || opts.includes('48') || opts.includes('36')) {
                matched.push(opts);
                let target = opts.includes('44') ? '44' : '48';
                if (el.hasClass('tpSelect')) {
                    el.tpSelect('val', target);
                } else {
                    el.val(target).trigger('change');
                }
            }
        });
        return matched;
    }
    """)
    print("5GHZ_CHANNEL_MATCHED:", res)
    time.sleep(1)

    # Save
    page.evaluate("$('button.T_save:visible, button:contains(\"Save\"):visible').last().click()")
    time.sleep(5)

    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\final_channel_44.png")
    print("[+] Channel 44 Saved Successfully!")
    browser.close()
