const { GoogleGenerativeAI } = require('@google/generative-ai');

module.exports = async (req, res) => {
  // السماح بالطلبات من أي مصدر (CORS)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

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

    return res.status(200).json({ code: generatedCode });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الموقع.' });
  }
};