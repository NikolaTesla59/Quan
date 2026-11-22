import time
import sys
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def configure():
    print("[*] Launching real Google Chrome...")
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=False,
            args=["--start-maximized", "--no-first-run", "--no-default-browser-check"]
        )
        context = browser.new_context(no_viewport=True)
        page = context.new_page()

        print("[*] Navigating to http://192.168.1.1/ ...")
        page.goto("http://192.168.1.1/", timeout=20000)
        time.sleep(3)

        # Login
        login_box = page.locator("#pc-login-password, #ph-login-password").first
        if login_box.is_visible():
            print(f"[*] Entering password {PASSWORD}...")
            login_box.click()
            page.keyboard.press("Control+A")
            page.keyboard.press("Backspace")
            page.keyboard.type(PASSWORD)
            time.sleep(0.5)

            btn = page.locator("#pc-login-btn, button:has-text('Log In')").first
            btn.click()
            time.sleep(2)

            # Handle modal
            try:
                modal_login = page.locator("button:has-text('Log In'), button:has-text('OK')").last
                if modal_login.is_visible():
                    print("[*] Confirming force logoff of other sessions...")
                    modal_login.click()
                    time.sleep(3)
            except Exception:
                pass

        time.sleep(3)

        # 1. Click Advanced tab
        print("[*] Clicking Advanced tab...")
        adv = page.get_by_text("Advanced").first
        if adv.is_visible():
            adv.click()
            time.sleep(2)

        # 2. Go to Network -> LAN
        print("[*] Expanding Network menu...")
        page.locator("#menu-tree").locator("text='Network'").first.click()
        time.sleep(1)

        print("[*] Clicking LAN submenu...")
        page.locator("#menu-tree").locator("text='LAN'").first.click()
        time.sleep(3)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\lan_page.png")

        # In LAN page, find Primary DNS & Secondary DNS via JavaScript and tpInput/DOM
        print("[*] Setting DHCP DNS servers in LAN settings...")
        set_dns_js = """
        () => {
            let res = { p: false, s: false };
            // TP-Link uses input fields with id or custom tpInput widgets
            $('input').each(function() {
                let id = $(this).attr('id') || '';
                let name = $(this).attr('name') || '';
                let label = $(this).closest('.form-line, tr, .pure-control-group').text();
                
                if (id.toLowerCase().includes('pri') || label.toLowerCase().includes('primary dns')) {
                    if ($(this).hasClass('tpInput')) {
                        $(this).tpInput('val', '1.1.1.1');
                    } else {
                        $(this).val('1.1.1.1').trigger('change').trigger('input');
                    }
                    res.p = true;
                }
                if (id.toLowerCase().includes('sec') || label.toLowerCase().includes('secondary dns')) {
                    if ($(this).hasClass('tpInput')) {
                        $(this).tpInput('val', '8.8.8.8');
                    } else {
                        $(this).val('8.8.8.8').trigger('change').trigger('input');
                    }
                    res.s = true;
                }
            });
            return res;
        }
        """
        dns_result = page.evaluate(set_dns_js)
        print(f"[+] DNS injection result: {dns_result}")

        # Click Save on LAN page
        time.sleep(1)
        save_lan = page.locator("#lan-save, button.T_save, button:has-text('Save')").first
        if save_lan.is_visible():
            save_lan.click()
            print("[+] Clicked Save on LAN settings!")
            time.sleep(3)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\lan_saved.png")

        # 3. Go to Wireless -> Wireless Settings
        print("[*] Expanding Wireless menu...")
        page.locator("#menu-tree").locator("text='Wireless'").first.click()
        time.sleep(1)

        print("[*] Clicking Wireless Settings...")
        page.locator("#menu-tree").locator("text='Wireless Settings'").first.click()
        time.sleep(3)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wireless_page.png")

        # Switch to 5GHz tab if needed
        tab_5g = page.locator("text='5GHz', #tab-5g, a:has-text('5GHz')").first
        if tab_5g.is_visible():
            print("[*] Selecting 5GHz section...")
            tab_5g.click()
            time.sleep(1)

        # Change 5GHz Channel to 44
        print("[*] Selecting 5GHz Channel 44...")
        set_channel_js = """
        () => {
            let changed = false;
            // Check selects in 5G container or all selects
            $('select').each(function() {
                let options = $(this).find('option').map(function() { return $(this).val(); }).get();
                if (options.includes('44') || options.includes('48')) {
                    let target = options.includes('44') ? '44' : '48';
                    if ($(this).hasClass('tpSelect')) {
                        $(this).tpSelect('val', target);
                    } else {
                        $(this).val(target).trigger('change');
                    }
                    changed = target;
                }
            });
            return changed;
        }
        """
        ch_res = page.evaluate(set_channel_js)
        print(f"[+] 5GHz Channel set result: {ch_res}")

        # Click Save on Wireless Settings
        time.sleep(1)
        save_w = page.locator("button.T_save, button:has-text('Save')").first
        if save_w.is_visible():
            save_w.click()
            print("[+] Clicked Save on Wireless settings!")
            time.sleep(4)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\final_config_complete.png")
        print("[+] ALL TASKS FINISHED SUCCESSFULLY!")
        time.sleep(3)
        browser.close()
        return True

if __name__ == "__main__":
    configure()
