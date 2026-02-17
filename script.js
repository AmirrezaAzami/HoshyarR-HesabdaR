// باز و بسته کردن منوی تنظیمات
function toggleSettings() {
    const modal = document.getElementById('settingsModal');
    modal.classList.toggle('hidden');
    const savedKey = localStorage.getItem('openai_key');
    if (savedKey) document.getElementById('apiKeyInput').value = savedKey;
}

// ذخیره کلید در حافظه مرورگر
function saveSettings() {
    const key = document.getElementById('apiKeyInput').value;
    if (key.startsWith('sk-')) {
        localStorage.setItem('openai_key', key);
        alert('تنظیمات با موفقیت ذخیره شد.');
        toggleSettings();
    } else {
        alert('لطفاً یک API Key معتبر وارد کنید.');
    }
}

async function analyzeEvent() {
    const API_KEY = localStorage.getItem('openai_key');
    if (!API_KEY) {
        alert('ابتدا از طریق آیکون چرخ‌دنده، API Key خود را تنظیم کنید.');
        toggleSettings();
        return;
    }

    const text = document.getElementById('eventInput').value;
    const btn = document.getElementById('btnSubmit');
    const resultSection = document.getElementById('resultSection');
    const tableBody = document.getElementById('accountingTableBody');

    if (!text) return alert("متن رویداد را وارد کنید.");

    btn.disabled = true;
    btn.innerText = "در حال پردازش...";

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo",
                messages: [
                    { role: "system", content: "You are a professional accountant. Return ONLY a JSON array of objects with fields: account, debit, credit." },
                    { role: "user", content: `تحلیل حسابداری کن: ${text}` }
                ],
                temperature: 0.1
            })
        });

        const data = await response.json();
        const entries = JSON.parse(data.choices[0].message.content);

        tableBody.innerHTML = "";
        entries.forEach(e => {
            tableBody.innerHTML += `
                <tr class="border-b">
                    <td class="p-4">${e.account}</td>
                    <td class="p-4 text-center text-emerald-600">${Number(e.debit).toLocaleString()}</td>
                    <td class="p-4 text-center text-rose-600">${Number(e.credit).toLocaleString()}</td>
                </tr>`;
        });
        resultSection.classList.remove('hidden');
    } catch (error) {
        alert("خطا در تحلیل. احتمالاً کلید اشتباه است یا فیلترشکن خاموش است.");
    } finally {
        btn.disabled = false;
        btn.innerText = "تحلیل و صدور سند";
    }
}