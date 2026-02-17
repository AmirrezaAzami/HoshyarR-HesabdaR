// ۱. مدیریت بخش تنظیمات (ذخیره کلید در مرورگر کاربر)
function toggleSettings() {
    const modal = document.getElementById('settingsModal');
    modal.classList.toggle('hidden');
    const savedKey = localStorage.getItem('openai_key');
    if (savedKey) document.getElementById('apiKeyInput').value = savedKey;
}

function saveSettings() {
    const key = document.getElementById('apiKeyInput').value.trim();
    if (key.startsWith('sk-')) {
        localStorage.setItem('openai_key', key);
        alert('✅ تنظیمات با موفقیت ذخیره شد.');
        toggleSettings();
    } else {
        alert('❌ لطفاً یک API Key معتبر که با sk- شروع می‌شود وارد کنید.');
    }
}

// ۲. تابع اصلی تحلیل رویداد مالی
async function analyzeEvent() {
    const API_KEY = localStorage.getItem('openai_key');
    
    // بررسی وجود کلید
    if (!API_KEY) {
        alert('⚠️ ابتدا از طریق آیکون چرخ‌دنده، API Key خود را وارد و ذخیره کنید.');
        toggleSettings();
        return;
    }

    const text = document.getElementById('eventInput').value.trim();
    const btn = document.getElementById('btnSubmit');
    const resultSection = document.getElementById('resultSection');
    const tableBody = document.getElementById('accountingTableBody');

    if (!text) {
        alert("لطفاً شرح رویداد مالی را وارد کنید.");
        return;
    }

    // حالت انتظار
    btn.disabled = true;
    btn.innerHTML = "در حال تحلیل توسط هوش مصنوعی...";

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
                    { 
                        role: "system", 
                        content: "You are a professional accountant. Return ONLY a valid JSON array of objects with fields: account, debit, credit. Use Persian for account names." 
                    },
                    { 
                        role: "user", 
                        content: `تحلیل حسابداری رویداد مقابل و صدور سند: ${text}` 
                    }
                ],
                temperature: 0.1
            })
        });

        // بررسی پاسخ سرور
        if (!response.ok) {
            const errorData = await response.json();
            console.error("OpenAI Error:", errorData);
            
            // نمایش پیام خطای دقیق به کاربر
            if (errorData.error.code === "insufficient_quota") {
                alert("❌ خطا: اعتبار (شارژ) اکانت شما تمام شده است.");
            } else if (errorData.error.code === "invalid_api_key") {
                alert("❌ خطا: کلید API وارد شده اشتباه است.");
            } else {
                alert(`خطای سیستم: ${errorData.error.message}`);
            }
            return;
        }

        const data = await response.json();
        const content = data.choices[0].message.content.trim();
        
        // تبدیل متن به JSON
        const journalEntries = JSON.parse(content);

        // نمایش در جدول
        tableBody.innerHTML = "";
        journalEntries.forEach(entry => {
            tableBody.innerHTML += `
                <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td class="p-4 font-medium text-slate-700">${entry.account}</td>
                    <td class="p-4 text-center text-emerald-600 font-bold">${Number(entry.debit).toLocaleString()}</td>
                    <td class="p-4 text-center text-rose-600 font-bold">${Number(entry.credit).toLocaleString()}</td>
                </tr>
            `;
        });

        resultSection.classList.remove('hidden');
        resultSection.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error("Network Error:", error);
        alert("❌ خطا در برقراری ارتباط. مطمئن شوید فیلترشکن شما روشن است.");
    } finally {
        btn.disabled = false;
        btn.innerHTML = "تحلیل و صدور سند";
    }
}
