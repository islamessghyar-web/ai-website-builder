const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();

// تمكين قراءة بيانات JSON
app.use(express.json());

// مسار الـ API لإنشاء المواقع
app.post('/api/generate', async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ error: 'مفتاح GEMINI_API_KEY غير مضاف في إعدادات Vercel.' });
        }

        const { prompt } = req.body || {};
        if (!prompt) {
            return res.status(400).json({ error: 'يرجى تقديم وصف للموقع.' });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const fullPrompt = `أنت مطور مواقع محترف. انشئ كود HTML كامل مع CSS و JavaScript مدمجين داخله لبناء هذا الموقع: ${prompt}. قم بإرجاع كود HTML فقط بدون أي شرح أو كلام جانبي.`;

        const result = await model.generateContent(fullPrompt);
        let generatedCode = result.response.text();

        generatedCode = generatedCode.replace(/```html/gi, '').replace(/```/g, '').trim();

        res.json({ code: generatedCode });

    } catch (error) {
        console.error('Error in AI generation:', error);
        res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الموقع.' });
    }
});

// تصدير التطبيق ليعمل كدالة Serverless
module.exports = app;