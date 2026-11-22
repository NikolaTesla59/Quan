import time
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PASSWORD = os.getenv("ROUTER_ADMIN_PASSWORD", "")

def check_connected_clients():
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

        # Check DHCP Clients in Network -> LAN Settings or Status
        page.evaluate("$('#menuTree li.ml1:contains(\"Network\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"LAN Settings\") > a, #menuTree li:contains(\"LAN\") > a').first().click()")
        time.sleep(3)

        # Scrape client table
        clients = page.evaluate("""() => {
            let res = [];
            $('table tr').each(function() {
                let row = $(this).text().trim().replace(/\\s+/g, ' ');
                if (row) res.push(row);
            });
            return res;
        }""")
        print("DHCP / LAN Table:", clients[:15])

        # Also check Wireless -> Statistics (shows active Wi-Fi clients)
        page.evaluate("$('#menuTree li.ml1:contains(\"Wireless\") > a').click()")
        time.sleep(1)
        page.evaluate("$('#menuTree li:contains(\"Statistics\") > a').click()")
        time.sleep(2)
        w_clients = page.evaluate("""() => {
            let res = [];
            $('table tr').each(function() {
                let row = $(this).text().trim().replace(/\\s+/g, ' ');
                if (row) res.push(row);
            });
            return res;
        }""")
        print("Wireless Clients:", w_clients[:15])
        
        browser.close()

if __name__ == "__main__":
    check_connected_clients()
