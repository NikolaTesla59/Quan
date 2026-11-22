import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def apply_wall_penetration():
    print("[*] Launching Chrome to configure Wi-Fi Wall Penetration Optimization...")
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

        # 1. Configure 2.4GHz in Wireless Settings
        print("[*] Configuring 2.4GHz: Channel 6, Channel Width 20MHz (High SNR for Wall Penetration)...")
        page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"Wireless Settings\") > a').click()")
        time.sleep(3)

        # Ensure Smart Connect is OFF
        page.evaluate("""() => {
            let scDis = $('#b_scDis');
            if (scDis.length && !scDis.hasClass('selected')) scDis.click();
        }""")
        time.sleep(1)

        # Set 2.4G Channel to 6, chnwidth to 20M
        w24_res = page.evaluate("""() => {
            let res = {};
            let ch = $('#channel');
            if (ch.length) {
                if (ch.hasClass('tpSelect')) ch.tpSelect('val', '6');
                else ch.val('6').trigger('change');
                res.ch = ch.val();
            }
            let cw = $('#chnwidth');
            if (cw.length) {
                if (cw.hasClass('tpSelect')) cw.tpSelect('val', '20M');
                else cw.val('20M').trigger('change');
                res.cw = cw.val();
            }
            return res;
        }""")
        print("2.4GHz parameters set:", w24_res)
        time.sleep(1)

        # Save 2.4GHz
        print("[*] Saving Wireless Settings...")
        page.evaluate("""() => {
            $('button.T_save, button:contains("Save"):visible, input[value="Save"]:visible').last().click();
        }""")
        time.sleep(5)

        # 2. Configure Advanced Settings (Beamforming, MU-MIMO, RTS)
        print("[*] Configuring Advanced Settings: Beamforming, MU-MIMO, RTS Threshold...")
        page.evaluate("$('#menuTree li:contains(\"Advanced Settings\") > a').click()")
        time.sleep(3)

        adv_res = page.evaluate("""() => {
            let res = {};
            
            // Set RTS 2G to 2304
            let rts2 = $('#rts_2g');
            if (rts2.length) {
                if (rts2.hasClass('tpInput')) rts2.tpInput('val', '2304');
                else rts2.val('2304').trigger('change');
                res.rts2 = rts2.val();
            }

            // Beamforming 5G
            let bf = $('#bfEn_5g');
            if (bf.length && !bf.is(':checked')) {
                bf.closest('span.checkbox-group, label, div').click();
                if (!bf.is(':checked')) bf.prop('checked', true).trigger('change');
            }
            res.bf = bf.is(':checked');

            // MU-MIMO 5G
            let mu = $('#muEn_5g');
            if (mu.length && !mu.is(':checked')) {
                mu.closest('span.checkbox-group, label, div').click();
                if (!mu.is(':checked')) mu.prop('checked', true).trigger('change');
            }
            res.mu = mu.is(':checked');

            return res;
        }""")
        print("Advanced parameters set:", adv_res)
        time.sleep(1)

        # Save Advanced Settings
        page.evaluate("""() => {
            $('button.T_save, button:contains("Save"):visible, input[value="Save"]:visible').last().click();
        }""")
        time.sleep(5)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wall_penetration_saved.png")
        print("[+] Wi-Fi Wall Penetration Optimization successfully saved!")
        browser.close()

if __name__ == "__main__":
    apply_wall_penetration()
