import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def inspect_advanced_and_qos():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME_PATH, headless=True)
        page = browser.new_page()
        page.goto("http://192.168.1.1/", timeout=15000)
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
            except Exception:
                pass
                
        time.sleep(2)
        adv = page.get_by_text("Advanced").first
        if adv.is_visible():
            adv.click()
            time.sleep(2)

        # 1. Inspect Wireless -> Advanced Settings
        page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"Advanced Settings\") > a').click()")
        time.sleep(2)
        adv_w_info = page.evaluate("""() => {
            let res = {};
            $('input[type="checkbox"], input[type="radio"]:checked, select').each(function() {
                let id = $(this).attr('id') || $(this).attr('name') || '';
                let val = $(this).val();
                let checked = $(this).is(':checked');
                res[id] = { val: val, checked: checked };
            });
            return res;
        }""")
        print("Wireless Advanced Settings:", adv_w_info)
        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wireless_advanced.png")
        
        # 2. Inspect QoS Settings
        page.evaluate("$('#menuTree li.ml1:contains(\"QoS\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"Settings\") > a').click()")
        time.sleep(2)
        qos_info = page.evaluate("""() => {
            let res = {};
            $('input, select').each(function() {
                let id = $(this).attr('id') || $(this).attr('name') || '';
                let val = $(this).val();
                let checked = $(this).is(':checked');
                res[id] = { val: val, checked: checked };
            });
            return res;
        }""")
        print("QoS Settings:", qos_info)
        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\qos_settings.png")

        # 3. Inspect NAT Forwarding -> UPnP / ALG
        page.evaluate("$('#menuTree li.ml1:contains(\"NAT Forwarding\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"UPnP\") > a').click()")
        time.sleep(2)
        upnp_info = page.evaluate("""() => {
            let res = {};
            $('input').each(function() {
                let id = $(this).attr('id') || $(this).attr('name') || '';
                res[id] = { val: $(this).val(), checked: $(this).is(':checked') };
            });
            return res;
        }""")
        print("UPnP Info:", upnp_info)
        
        browser.close()

if __name__ == "__main__":
    inspect_advanced_and_qos()
