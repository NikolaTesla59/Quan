import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def do_login():
    print("[*] Launching Chrome...")
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=False,
            args=["--start-maximized", "--no-first-run", "--no-default-browser-check"]
        )
        context = browser.new_context(no_viewport=True)
        page = context.new_page()

        print("[*] Opening http://192.168.1.1/ ...")
        page.goto("http://192.168.1.1/", timeout=15000)
        time.sleep(2)

        # Fill password
        login_box = page.locator("#pc-login-password, #ph-login-password").first
        if login_box.is_visible():
            print(f"[*] Entering password {PASSWORD}...")
            login_box.click()
            page.keyboard.press("Control+A")
            page.keyboard.press("Backspace")
            page.keyboard.type(PASSWORD)
            time.sleep(0.5)

            # Click Log In
            btn = page.locator("#pc-login-btn, button:has-text('Log In')").first
            btn.click()
            time.sleep(2)

            # Force logoff modal if present
            try:
                modal = page.locator("button:has-text('Log In')").last
                if modal.is_visible():
                    print("[*] Confirming force logoff of other session...")
                    modal.click()
                    time.sleep(3)
            except:
                pass

        time.sleep(3)

        # Click Advanced tab
        adv = page.get_by_text("Advanced").first
        if adv.is_visible():
            adv.click()
            print("[+] Entered Advanced Dashboard successfully!")
            time.sleep(2)

        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\current_dashboard.png")
        print("[+] Dashboard captured!")
        time.sleep(10)
        browser.close()

if __name__ == "__main__":
    do_login()
