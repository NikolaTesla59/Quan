import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def enable_beamforming_and_mumimo():
    print("[*] Launching Chrome to enable Beamforming & MU-MIMO on 5GHz...")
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

        # Go to Wireless -> Advanced Settings
        page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"Advanced Settings\") > a').click()")
        time.sleep(2)

        # Inspect checkboxes for Beamforming & MU-MIMO
        status_before = page.evaluate("""() => {
            return {
                bf_visible: $('#bfEn_5g').is(':visible'),
                bf_checked: $('#bfEn_5g').is(':checked'),
                mu_visible: $('#muEn_5g').is(':visible'),
                mu_checked: $('#muEn_5g').is(':checked')
            };
        }""")
        print("Status before:", status_before)

        # Turn ON Beamforming & MU-MIMO
        toggle_res = page.evaluate("""() => {
            let res = {};
            // Check Beamforming
            let bf = $('#bfEn_5g');
            if (bf.length && !bf.is(':checked')) {
                bf.closest('span.checkbox-group, label, div').click();
                if (!bf.is(':checked')) {
                    bf.prop('checked', true).trigger('change');
                }
                res.bf_set = bf.is(':checked');
            } else {
                res.bf_set = bf.is(':checked');
            }

            // Check MU-MIMO
            let mu = $('#muEn_5g');
            if (mu.length && !mu.is(':checked')) {
                mu.closest('span.checkbox-group, label, div').click();
                if (!mu.is(':checked')) {
                    mu.prop('checked', true).trigger('change');
                }
                res.mu_set = mu.is(':checked');
            } else {
                res.mu_set = mu.is(':checked');
            }
            return res;
        }""")
        print("Toggle result:", toggle_res)
        time.sleep(1)

        # Click Save
        save_clicked = page.evaluate("""() => {
            let btn = $('button.T_save, button:contains("Save"):visible, input[value="Save"]:visible').last();
            if (btn.length) {
                btn.click();
                return true;
            }
            return false;
        }""")
        print("Save clicked:", save_clicked)
        time.sleep(5)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\advanced_wireless_saved.png")
        
        # Verify status after reload/save
        status_after = page.evaluate("""() => {
            return {
                bf_checked: $('#bfEn_5g').is(':checked'),
                mu_checked: $('#muEn_5g').is(':checked')
            };
        }""")
        print("Status after save:", status_after)
        
        browser.close()

if __name__ == "__main__":
    enable_beamforming_and_mumimo()
