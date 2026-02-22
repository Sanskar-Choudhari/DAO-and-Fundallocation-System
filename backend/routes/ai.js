const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

const CATEGORIES = ['Road', 'Water', 'Electric', 'Drainage', 'Public', 'Education', 'General'];
const PLACEHOLDER_KEY_RE = /^AIzaSyBx{3,}/;

async function analyzeIssueWithGemini(title, description) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || PLACEHOLDER_KEY_RE.test(apiKey)) {
        // Fallback if no real key configured
        return {
            category: 'General',
            priority: Math.floor(Math.random() * 40) + 40,
            estimatedCostEth: Math.floor(Math.random() * 80) + 20,
            summary: 'AI analysis unavailable — please configure a valid Gemini API key.',
        };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are a civic issue analyst for a DAO-based community governance system.

Analyze the following civic issue and return a JSON object with these exact fields:
- category: one of [${CATEGORIES.join(', ')}]
- priority: integer 0-100 (higher = more urgent)
- estimatedCostEth: estimated repair/resolution cost in ETH (number)
- summary: one sentence describing the core problem and community impact

Issue Title: "${title}"
Issue Description: "${description}"

Respond ONLY with the raw JSON object, no markdown, no code fences, no extra text.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Parse the JSON from Gemini response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Gemini returned unexpected format');

    const parsed = JSON.parse(jsonMatch[0]);
    return {
        category: CATEGORIES.includes(parsed.category) ? parsed.category : 'General',
        priority: Math.min(100, Math.max(0, parseInt(parsed.priority) || 50)),
        estimatedCostEth: parseFloat(parsed.estimatedCostEth) || 0,
        summary: parsed.summary || '',
    };
}

// POST /api/ai/analyze - standalone AI analysis endpoint
router.post('/analyze', async (req, res) => {
    const { title, description } = req.body;
    if (!title || !description) {
        return res.status(400).json({ error: 'title and description are required' });
    }

    try {
        const analysis = await analyzeIssueWithGemini(title, description);
        res.json(analysis);
    } catch (err) {
        console.error('Gemini API error:', err.message);
        res.status(500).json({ error: 'AI analysis failed', details: err.message });
    }
});

module.exports = router;
module.exports.analyzeIssueWithGemini = analyzeIssueWithGemini;
