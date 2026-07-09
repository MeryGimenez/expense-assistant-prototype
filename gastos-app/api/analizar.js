// api/analizar.js
// Función serverless (Vercel) que recibe la imagen de un comprobante,
// la envía a Gemini y devuelve los datos extraídos en JSON.
//
// La API key NUNCA llega al navegador: se lee desde la variable de entorno
// GEMINI_API_KEY que configurás en Vercel (Settings -> Environment Variables).

const MODELO = "gemini-2.5-flash"; // free tier, multimodal. Alternativa: "gemini-2.0-flash"

const CATEGORIAS = [
  "Alimentación", "Transporte", "Servicios", "Ocio", "Salud", "Compras", "Otros",
];

const INSTRUCCION = `Sos un asistente de carga de gastos. Recibís la imagen de un comprobante (ticket, factura o recibo) y devolvés SOLO un objeto JSON.

Reglas estrictas:
- Extraé únicamente los datos que puedas leer con certeza en la imagen.
- Si un dato NO se lee con claridad, poné null. Nunca inventes ni completes valores que no estén en la imagen.
- "categoria" debe ser una de: ${CATEGORIAS.join(", ")}. Inferila por el nombre del comercio; si no hay comercio legible, poné null.
- Devolvé un nivel de confianza (0 a 1) por cada campo.

Formato exacto (sin texto adicional ni bloques de código):
{
  "fecha": "AAAA-MM-DD" | null,
  "comercio": string | null,
  "monto": number | null,
  "moneda": string | null,
  "categoria": string | null,
  "confianza": { "fecha": number, "comercio": number, "monto": number, "categoria": number },
  "notas": string
}`;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Método no permitido." });
    return;
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(500).json({
      error: "Falta configurar GEMINI_API_KEY en Vercel (Settings → Environment Variables).",
    });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const imageBase64 = body && body.imageBase64;
    const mimeType = (body && body.mimeType) || "image/jpeg";

    if (!imageBase64) {
      res.status(400).json({ error: "No se recibió ninguna imagen." });
      return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INSTRUCCION }] },
        contents: [
          {
            parts: [
              { text: "Extraé los datos de este comprobante." },
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0, responseMimeType: "application/json" },
      }),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      const msg = (data && data.error && data.error.message) || "Error de la API de Gemini.";
      res.status(geminiRes.status).json({ error: msg });
      return;
    }

    const parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];
    const text = parts.map((p) => p.text || "").join("");

    res.status(200).json({ raw: text });
  } catch (e) {
    res.status(500).json({ error: "Error procesando la solicitud: " + e.message });
  }
};
