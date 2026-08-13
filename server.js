const express = require('express');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();

app.use(express.json());

// تقديم الملفات الثابتة بشكل صحيح على Vercel
app.use(express.static(path.join(process.cwd(), 'public')));

// مسار الصفحة الرئيسية
app.get('/', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
});

// تهيئة Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// مسار إنشاء الموقع بالذكاء الاصطناعي
app.post('/generate', async (req, res) => {
    try {
        if (!genAI) {
            return res.status(500).json({ error: 'مفتاح GEMINI_API_KEY غير مضاف في إعدادات البيئة (Environment Variables).' });
        }

        const { prompt } = req.body;
        if (!prompt) {
            return res.status(400).json({ error: 'يرجى تقديم وصف للموقع.' });
        }

        // استخدام نموذج gemini-1.5-flash لسرعته وملاءمته للمواقع
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const fullPrompt = `أنت مطور مواقع محترف. انشئ كود HTML كامل مع CSS و JavaScript مدمجين داخله لبناء هذا الموقع: ${prompt}. قم بإرجاع كود HTML فقط بدون أي شرح أو كلام جانبي.`;

        const result = await model.generateContent(fullPrompt);
        let generatedCode = result.response.text();

        // تنظيف الكود من أوسمة الماركداون إذا وجدت
        generatedCode = generatedCode.replace(/```html/gi, '').replace(/```/g, '').trim();

        res.json({ code: generatedCode });

    } catch (error) {
        console.error('Error generating website:', error);
        res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الموقع.' });
    }
});

// تشغيل السيرفر محلياً
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// ⚠️ سطر مهم جداً ليعمل السيرفر على Vercel Serverless
module.exports = app;