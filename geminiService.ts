import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from '../types';

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    diagnosis: { type: Type.STRING, description: "Scientific diagnosis title in Arabic (e.g., Carbonation Induced Corrosion)." },
    diagnosisDetail: { type: Type.STRING, description: "Detailed forensic analysis including Visual Evidence (what is seen) and Root Cause mechanism in Arabic." },
    severity: { type: Type.INTEGER, description: "Severity score 1-5 based on structural integrity risk." },
    estimatedLife: { type: Type.STRING, description: "Estimated remaining service life range if untreated in Arabic." },
    repairs: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "Step-by-step technical repair specification (materials and methods) in Arabic." 
    },
    maintenancePlan: {
      type: Type.OBJECT,
      properties: {
        immediate: { type: Type.ARRAY, items: { type: Type.STRING } },
        shortTerm: { type: Type.ARRAY, items: { type: Type.STRING } },
        longTerm: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    healthIndex: { type: Type.INTEGER, description: "Calculated structural health index (0-100)." },
    technicalStats: {
      type: Type.OBJECT,
      properties: {
        crackDepth: { type: Type.STRING, description: "Estimated depth in mm or 'N/A'" },
        corrosionLevel: { type: Type.STRING, description: "Description of oxidation extent" },
        concreteStrengthEst: { type: Type.STRING, description: "Estimated compressive strength (MPa) based on visual quality" }
      }
    }
  },
  required: ["diagnosis", "severity", "repairs", "maintenancePlan", "healthIndex", "technicalStats"]
};

export const analyzeConcreteImage = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    // Remove data URL prefix if present
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: `Role: Senior Forensic Structural Engineer (PhD level).
            Task: Perform a rigorous forensic analysis of the concrete defect in the image.

            CRITICAL INSTRUCTION:
            1. IGNORE non-concrete surfaces. If image is not concrete/building, return a diagnosis of "صورة غير صالحة" with severity 0.
            2. VISUAL EVIDENCE FIRST: You must identify specific visual markers (e.g., "Reddish-brown staining indicating oxide jacking", "Diagonal cracking at 45 degrees indicating shear failure").
            3. CODE CHECK: Cross-reference observations with ACI 318-19 and ACI 224R-01.

            OUTPUT REQUIREMENTS:
            - Diagnosis Detail MUST start with "المشاهدات البصرية:" listing exactly what pixel features led to the conclusion.
            - Severity must be scientifically calculated based on the threat to load-bearing capacity.
            - Provide detailed repair steps using chemical names (e.g., "Epoxy Injection ASTM C881").

            Output strictly in valid JSON format matching the schema. 
            Language: Arabic (Technical Engineering).`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const chatWithAssistant = async (
  history: {role: string, parts: {text?: string, inlineData?: any}[]}[], 
  message: string,
  image?: string
) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: history,
      config: {
        systemInstruction: "You are Concrete Doctor Assistant, a specialized AI Consultant. You provide advice based on ACI, ASTM, and BS standards. Your responses should be in Arabic, technical, yet easy to understand for site engineers. If the user sends an image, analyze it structurally."
      }
    });

    const messageParts: any[] = [{ text: message }];
    
    if (image) {
      const cleanBase64 = image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
      messageParts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: cleanBase64
        }
      });
    }

    const result = await chat.sendMessage({ message: messageParts });
    return result.text;
  } catch (error) {
    console.error("Chat failed:", error);
    return "عذراً، حدث خطأ في الاتصال بالخادم. يرجى التحقق من الاتصال والمحاولة مرة أخرى.";
  }
};