import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/generate', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'الرجاء إدخال وصف للموقع' });
    }

    const systemInstruction = `
      أنت خبير في بناء واجهات وتطبيقات الويب. 
      المطلوب منك إنشاء كود HTML متكامل تماماً يحتوي على التنسيقات (CSS داخلي) والمنطق (JavaScript داخلي) بناءً على طلب المستخدم.
      
      شروط إجبارية:
      1. أرجع فقط كود الويب الصريح داخل وسم HTML دون أي شروحات أو نصوص جانبية أو أوسمة markdown مثل \`\`\`html.
      2. يجب أن يحتوي الكود على Tailwind CSS عبر CDN لتوفير تصميم عصري وجميل فوراً:
         <script src="https://cdn.tailwindcss.com"></script>
      3. أضف أي مكتبة تحتاجها (مثل FontAwesome للأيقونات) ليكون التصميم متكاملاً.
      4. الكود يجب أن يكون شاملاً وجاهزاً للعمل مباشرة داخل iframe.
    `;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-3.5-flash',
      systemInstruction: systemInstruction 
    });

    const result = await model.generateContent(prompt);
    let generatedCode = result.response.text();
    
    // تنظيف الكود من أوسمة الماركداون
    generatedCode = generatedCode.replace(/```html/g, '').replace(/```/g, '').trim();

    res.json({ code: generatedCode });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الموقع' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});module.exports = app;