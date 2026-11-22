import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def run():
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
            
        items = page.evaluate("""() => {
            let res = [];
            $('#menuTree li a').each(function() {
                res.push($(this).text().trim());
            });
            return res;
        }""")
        print("Menu items:", items)
        
        # Check Wireless submenus
        page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
        time.sleep(1)
        w_sub = page.evaluate("""() => {
            let res = [];
            $('#menuTree li.ml1:contains(\"Wireless\") ul li a').each(function() {
                res.push($(this).text().trim());
            });
            return res;
        }""")
        print("Wireless submenus:", w_sub)
        
        # Click Advanced Settings under Wireless if exists
        page.evaluate("""() => {
            $('#menuTree li:contains(\"Advanced Settings\") > a, #menuTree li:contains(\"Wireless Settings\") > a').first().click();
        }""")
        time.sleep(2)
        page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\current_wireless.png")
        print("Saved current_wireless.png")
        
        browser.close()

if __name__ == "__main__":
    run()
