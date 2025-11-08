
import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Chapter } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const chapterSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "عنوان الفصل باللغة العربية." },
    scene: { type: Type.STRING, description: "وصف تفصيلي للمشهد الحالي باللغة العربية. يجب أن يكون غامضًا ومخيفًا." },
    dialogue: { type: Type.STRING, description: "حوار لشخصية 'الفتاة' باللغة العربية. إذا لم يكن هناك حوار، يجب أن تكون القيمة null." },
    image_prompt: { type: Type.STRING, description: "وصف دقيق باللغة الإنجليزية لتوليد صورة للمشهد. يجب أن يكون مفصلاً ويعكس أجواء الرعب النفسي." },
    choices: {
      type: Type.ARRAY,
      description: "مصفوفة من 3 خيارات للاعب باللغة العربية. يجب أن تكون الخيارات مثيرة للفضول وتقود إلى مسارات مختلفة.",
      items: { type: Type.STRING }
    },
    isFinal: { type: Type.BOOLEAN, description: "هل هذا هو الفصل الأخير من القصة؟ إذا كان كذلك، يجب أن تكون القيمة true." }
  },
  required: ['title', 'scene', 'dialogue', 'image_prompt', 'choices', 'isFinal']
};

export async function generateNextChapter(history: Chapter[], playerChoice: string): Promise<Chapter> {
  const model = "gemini-2.5-flash";

  const historyContext = history.map((c, i) => `الفصل ${i + 1}: ${c.title}\nالمشهد: ${c.scene}\nالخيارات المتاحة كانت: ${c.choices.join(', ')}`).join('\n\n');
  const prompt = `
أنت كاتب قصص رعب نفسي خبير. مهمتك هي إكمال القصة التفاعلية "البيت الذي لا يقصده".
القصة حتى الآن:
${historyContext}

قرار اللاعب الأخير كان: "${playerChoice}"

بناءً على هذا القرار، قم بإنشاء الفصل التالي من القصة. يجب أن يكون الفصل غامضًا، ومثيرًا للتوتر، ومكتوبًا باللغة العربية الفصحى. يجب أن يكون الرد بصيغة JSON حصرًا.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: chapterSchema,
      temperature: 1.0,
      topP: 0.95,
    },
  });

  const jsonText = response.text.trim();
  const newChapter: Chapter = JSON.parse(jsonText);
  return newChapter;
}

export async function generateImage(prompt: string): Promise<string> {
  const model = 'gemini-2.5-flash-image';
  
  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });
  
  const firstPart = response.candidates?.[0]?.content?.parts[0];
  if (firstPart && firstPart.inlineData) {
    const base64ImageBytes: string = firstPart.inlineData.data;
    return `data:${firstPart.inlineData.mimeType};base64,${base64ImageBytes}`;
  }
  
  throw new Error("Image generation failed or returned no data.");
}

export async function generateSpeech(chapter: Chapter): Promise<string> {
  const model = "gemini-2.5-flash-preview-tts";
  
  let speechConfig: any;
  let textForSpeech: string;

  if (chapter.dialogue) {
    textForSpeech = `
      الراوي: ${chapter.scene}
      الفتاة: ${chapter.dialogue}
    `;
    speechConfig = {
      multiSpeakerVoiceConfig: {
        speakerVoiceConfigs: [
          {
            speaker: 'الراوي',
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          {
            speaker: 'الفتاة',
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
          }
        ]
      }
    };
  } else {
    textForSpeech = chapter.scene;
    speechConfig = {
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: 'Kore' },
      },
    };
  }

  const response = await ai.models.generateContent({
    model: model,
    contents: [{ parts: [{ text: textForSpeech }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: speechConfig,
    },
  });

  const audioPart = response.candidates?.[0]?.content?.parts?.[0];
  if (audioPart && audioPart.inlineData?.data) {
    return audioPart.inlineData.data;
  }

  throw new Error("Speech generation failed or returned no data.");
}
