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
    page.evaluate("$('#menuTree li.ml1:contains(\"Network\") > a').click()")
    time.sleep(1)
    page.evaluate("$('#menuTree li:contains(\"Internet\") > a').click()")
    time.sleep(2)

    # 1. Update DNS Lookup for 3G/4G Backup to 1.1.1.1
    print("[*] Setting Backup DNS Lookup to 1.1.1.1...")
    page.evaluate("""
    () => {
        let dnsInp = $('input#dns, input[name=\"dns\"]:visible');
        if (dnsInp.length) {
            dnsInp.val('1.1.1.1').trigger('change');
            $('button:contains(\"Save\"):visible').last().click();
        }
    }
    """)
    time.sleep(2)

    # 2. Click Edit on ipoe_1_d
    print("[*] Clicking Edit on ipoe_1_d...")
    page.evaluate("""
    () => {
        $('span.edit, a.edit, .btn-edit, [class*=\"edit\" i]').first().click();
    }
    """)
    time.sleep(3)
    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wan_edit_modal.png")

    # Inspect inputs in edit modal
    inputs = page.evaluate("""
    () => {
        let res = [];
        $('input:visible').each(function() {
            res.push({ id: this.id, name: this.name, type: this.type, checked: this.checked, val: $(this).val(), label: $(this).closest('tr, .form-line').text().trim().replace(/\\s+/g, ' ') });
        });
        return res;
    }
    """)
    print("WAN_EDIT_INPUTS:", inputs)

    browser.close()
