import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def split_and_optimize_wall_penetration():
    print("[*] Launching Chrome to ensure separated 5G and 2.4G for Wall Penetration...")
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

        # Go to Wireless Settings
        page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"Wireless Settings\") > a').click()")
        time.sleep(2)

        # Check tabs
        tabs = page.evaluate("""() => {
            return $('ul.tab-title li, .tab-nav li, div.tab li').map(function() { return $(this).text().trim(); }).get();
        }""")
        print("Wireless tabs:", tabs)

        # Switch to 5GHz tab if available
        clicked_5g = page.evaluate("""() => {
            let t = $('li:contains("5GHz"), a:contains("5GHz"), span:contains("5GHz")').last();
            if (t.length) {
                t.click();
                return true;
            }
            return false;
        }""")
        print("Clicked 5G tab:", clicked_5g)
        time.sleep(2)

        # Set 5GHz SSID to LAGG_5G
        res_5g = page.evaluate("""() => {
            let ssidInput = $('input#ssid:visible, input[name="ssid"]:visible').last();
            let val = '';
            if (ssidInput.length) {
                if (ssidInput.hasClass('tpInput')) ssidInput.tpInput('val', 'LAGG_5G');
                else ssidInput.val('LAGG_5G').trigger('change');
                val = ssidInput.val();
            }
            return { ssid_5g: val };
        }""")
        print("Set 5G SSID:", res_5g)

        # Click Save
        page.evaluate("""() => {
            $('button.T_save, button:contains("Save"):visible, input[value="Save"]:visible').last().click();
        }""")
        time.sleep(5)
        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wall_pen_split.png")
        print("[+] Finished split verification.")
        browser.close()

if __name__ == "__main__":
    split_and_optimize_wall_penetration()
