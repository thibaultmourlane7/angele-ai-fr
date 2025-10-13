// api/generate.js — Fonction serverless pour Vercel
import fetch from 'node-fetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée' });

  try {
    const { prompt, generateImage } = req.body || {};
    if (!prompt) return res.status(400).json({ error: 'Prompt manquant' });

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    if (!OPENAI_API_KEY) return res.status(500).json({ error: 'OPENAI_API_KEY non configurée' });

    // Requête texte
    const chatResp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: "Tu es Angèl, une assistante IA dédiée aux artisans. Réponds en français, clairement et de façon concise." },
          { role: 'user', content: `Explique et détaille la prestation suivante pour un client non spécialiste : ${prompt}` }
        ],
        max_tokens: 600
      })
    });

    const chatData = await chatResp.json();
    const text = (chatData?.choices?.[0]?.message?.content) || null;

    let imageUrl = null;
    if (generateImage) {
      const imgResp = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: 'gpt-image-1',
          prompt: `Illustration professionnelle de la prestation suivante pour un client : ${prompt}`,
          size: '1024x1024'
        })
      });
      const imgData = await imgResp.json();
      imageUrl = imgData?.data?.[0]?.url || null;
    }

    return res.status(200).json({ text, image: imageUrl, raw: { chat: chatData } });
  } catch (err) {
    console.error('Erreur API Angèl:', err);
    return res.status(500).json({ error: 'Erreur interne du serveur' });
  }
}
