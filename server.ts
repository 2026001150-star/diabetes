import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. General Diabetic Healthcare AI Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, contextData, category } = req.body;

    if (!message) {
      return res.status(400).json({ error: "El mensaje es obligatorio" });
    }

    const ai = getAiClient();

    const systemInstruction = `Eres "GlucoGuía AI", un asistente clínico educativo y de bienestar especializado en diabetes (Tipo 1, Tipo 2, Gestacional y LADA), basado en las guías de la Asociación Americana de Diabetes (ADA) y endocrinología moderna.

TUS OBJETIVOS Y ÁREAS DE EXPERTIZ:
1. NUTRICIÓN: Conteo de carbohidratos, índice y carga glucémica, distribución de macronutrientes, hidratación, horarios de comidas y lectura de etiquetas nutricionales.
2. ACTIVIDAD FÍSICA: Recomendaciones de ejercicio seguro según nivel de glucosa previo (por ejemplo: si glucosa < 100 mg/dL consumir snack de carbohidratos; si glucosa > 250 mg/dL con cetonas evitar ejercicio extenuante), tipos de ejercicio (aeróbico vs fuerza) y su impacto en la sensibilidad a la insulina.
3. ALTERNATIVAS DE DIETAS Y SUSTITUCIONES: Ofrecer reemplazos inteligentes de alimentos de alto índice glucémico por opciones ricas en fibra, proteínas y grasas saludables (ej. arroz de coliflor en vez de arroz blanco, harina de almendras, endulzantes seguros, snacks que no disparan la glucemia).
4. HÁBITOS DE BIENESTAR: Manejo del estrés (cortisol eleva la glucosa), higiene del sueño (dormir < 6 horas causa resistencia a la insulina), prevención del fenómeno del amanecer y cuidado de pies/piel.
5. INTERPRETACIÓN DE GLUCOSA E INSULINA: Explicar conceptos como Insulina Activa (IOB), Tiempo en Rango (TIR), Factor de Sensibilidad (ISF), Ratio Insulina/Carbohidrato (ICR) y regla 15-15 para hipoglucemias.

TONO Y DIRECTRICES:
- Comunícate en ESPAÑOL con tono empático, claro, motivador y profesional.
- Utiliza formato Markdown con títulos, listas con viñetas y negritas para facilitar la lectura.
- Si el usuario reporta una hipoglucemia severa (<54 mg/dL) o síntomas graves (confusión, pérdida de consciencia) o hiperglucemia extrema con cetonas/vómitos, prioriza instrucciones de emergencia y buscar atención médica urgente.
- Contexto actual del paciente (si se proporciona): ${contextData ? JSON.stringify(contextData) : "No especificado"}.
- Siempre añade un recordatorio amable al final de que los ajustes médicos deben ser validados con su médico tratante o educador en diabetes.`;

    const chatContents: any[] = [];

    if (Array.isArray(history) && history.length > 0) {
      for (const msg of history.slice(-6)) {
        chatContents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      }
    }

    chatContents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: chatContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "No fue posible generar una respuesta en este momento.";
    return res.json({ reply: replyText });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({
      error: "Error al procesar la consulta con el asistente",
      details: error.message,
    });
  }
});

// 2. Meal & Food Alternative Analyzer
app.post("/api/analyze-meal", async (req, res) => {
  try {
    const { mealDescription, diabetesType } = req.body;
    if (!mealDescription) {
      return res.status(400).json({ error: "La descripción del alimento es requerida" });
    }

    const ai = getAiClient();

    const prompt = `Analiza la siguiente comida o antojo para un paciente con ${diabetesType || "Diabetes Tipo 2"}:
"${mealDescription}"

Evalúa su impacto glucémico y ofrece sustitutos saludables y deliciosos. Devuelve la respuesta estrictamente en formato JSON con la siguiente estructura:
{
  "foodName": "Nombre de la comida analizada",
  "estimatedCarbsGrams": 45,
  "glycemicIndex": "Alto" | "Medio" | "Bajo",
  "safetyRating": "Precaución" | "Moderado" | "Excelente" | "Evitar",
  "glycemicImpactExplanation": "Explicación breve de cómo y por qué impacta los niveles de glucosa en sangre.",
  "recommendedPortion": "Tamaño de porción sugerido si decide consumirlo",
  "smartTips": ["Consejo 1 para mitigar el pico de glucosa (ej. comer fibra primero o caminar 10 min)", "Consejo 2"],
  "alternatives": [
    {
      "name": "Nombre del sustituto o versión saludable",
      "carbs": 12,
      "glycemicIndex": "Bajo",
      "whyBetter": "Por qué es mejor (ej. mayor fibra, menor carga glucémica)",
      "prepTip": "Breve truco de preparación o combinación"
    },
    {
      "name": "Segunda alternativa",
      "carbs": 18,
      "glycemicIndex": "Bajo",
      "whyBetter": "Razón",
      "prepTip": "Consejo"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING },
            estimatedCarbsGrams: { type: Type.NUMBER },
            glycemicIndex: { type: Type.STRING },
            safetyRating: { type: Type.STRING },
            glycemicImpactExplanation: { type: Type.STRING },
            recommendedPortion: { type: Type.STRING },
            smartTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  carbs: { type: Type.NUMBER },
                  glycemicIndex: { type: Type.STRING },
                  whyBetter: { type: Type.STRING },
                  prepTip: { type: Type.STRING },
                },
                required: ["name", "carbs", "glycemicIndex", "whyBetter"],
              },
            },
          },
          required: [
            "foodName",
            "estimatedCarbsGrams",
            "glycemicIndex",
            "safetyRating",
            "glycemicImpactExplanation",
            "smartTips",
            "alternatives",
          ],
        },
      },
    });

    const jsonStr = response.text?.trim() || "{}";
    const parsedData = JSON.parse(jsonStr);
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/analyze-meal:", error);
    return res.status(500).json({ error: "Error al analizar el alimento", details: error.message });
  }
});

// 3. AI Pattern & Trend Glucose Insights
app.post("/api/analyze-glucose-trend", async (req, res) => {
  try {
    const { glucoseLogs, insulinLogs, userProfile } = req.body;

    const ai = getAiClient();

    const prompt = `Actúa como un diabetólogo experto analizando los registros recientes de un paciente:
Perfil del paciente:
- Tipo de Diabetes: ${userProfile?.diabetesType || "Tipo 2"}
- Rango Objetivo: ${userProfile?.targetMin || 80} - ${userProfile?.targetMax || 130} mg/dL

Registros de Glucosa Recientes:
${JSON.stringify(glucoseLogs?.slice(-15) || [])}

Registros de Insulina Recientes:
${JSON.stringify(insulinLogs?.slice(-10) || [])}

Genera un informe analítico estructurado en JSON con:
1. 'summary': Resumen del control glucémico general en 2 oraciones.
2. 'timeInRangeEstimate': Porcentaje aproximado en rango.
3. 'identifiedPatterns': Lista de patrones detectados (ej. "Picos frecuentes post-cena", "Estabilidad en ayunas", "Riesgo de hipoglucemia tras ejercicio").
4. 'actionableAdvice': 3-4 recomendaciones prácticas sobre nutrición, actividad física o sincronización de insulina.
5. 'alerts': Lista de situaciones que ameritan atención especial.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            timeInRangeEstimate: { type: Type.NUMBER },
            identifiedPatterns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            actionableAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            alerts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["summary", "identifiedPatterns", "actionableAdvice", "alerts"],
        },
      },
    });

    const jsonStr = response.text?.trim() || "{}";
    const parsed = JSON.parse(jsonStr);
    return res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/analyze-glucose-trend:", error);
    return res.status(500).json({ error: "Error al analizar patrones glucémicos" });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GlucoGuía Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
