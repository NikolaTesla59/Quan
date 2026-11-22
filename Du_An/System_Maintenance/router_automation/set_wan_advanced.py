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

    # Click Edit on ipoe_1_d
    page.evaluate("$('span.edit, a.edit, .btn-edit, [class*=\"edit\" i]').first().click()")
    time.sleep(2)

    # Click Advanced under Ethernet Configuration
    print("[*] Expanding Advanced under Ethernet Configuration...")
    page.evaluate("""
    () => {
        $('a:contains("Advanced"), span:contains("Advanced"), .advanced-btn').each(function() {
            if ($(this).closest('#menuTree, #top-menu, #top-nav').length === 0) {
                $(this).click();
            }
        });
    }
    """)
    time.sleep(2)
    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wan_advanced_view.png")

    # Inspect inputs under Advanced
    adv_inputs = page.evaluate("""
    () => {
        let res = [];
        $('input:visible').each(function() {
            res.push({ id: this.id, name: this.name, type: this.type, checked: this.checked, val: $(this).val(), label: $(this).closest('tr, .form-line').text().trim().replace(/\\s+/g, ' ') });
        });
        return res;
    }
    """)
    print("ADVANCED_WAN_INPUTS:", adv_inputs)

    # Check "Use the following DNS Addresses", set 1.1.1.1 and 8.8.8.8, set MTU to 1492
    print("[*] Setting WAN MTU to 1492 and WAN DNS to 1.1.1.1 / 8.8.8.8...")
    page.evaluate("""
    () => {
        // Find MTU input
        $('input#mtu, input[name=\"mtu\"]:visible').val('1492').trigger('change');

        // Check manual DNS checkbox
        $('input[type=\"checkbox\"]').each(function() {
            let label = $(this).closest('tr, .form-line').text();
            if (/dns/i.test(label) && !this.checked) {
                $(this).click();
            }
        });

        // Set DNS inputs
        $('input').each(function() {
            let id = $(this).attr('id') || '';
            let label = $(this).closest('tr, .form-line').text().toLowerCase();
            if (id.includes('pri') || label.includes('primary dns')) {
                $(this).val('1.1.1.1').trigger('change');
            }
            if (id.includes('sec') || label.includes('secondary dns')) {
                $(this).val('8.8.8.8').trigger('change');
            }
        });

        // Click Save
        $('button:contains(\"Save\"):visible, input[value=\"Save\"]:visible').last().click();
    }
    """)
    time.sleep(5)
    page.screenshot(path=r"C:\Users\Admin\.gemini\antigravity\scratch\wan_advanced_saved.png")
    print("[+] WAN Advanced Settings Saved!")

    browser.close()
