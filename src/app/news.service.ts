import {Injectable} from '@angular/core';
import {GoogleGenAI, Modality} from '@google/genai';

@Injectable({providedIn: 'root'})
export class NewsService {
  private ai = new GoogleGenAI({apiKey: GEMINI_API_KEY});

  async getNewsSummary(
    sources: string[],
    categories: string[],
    length: 'Short' | 'Medium' | 'Long'
  ): Promise<string> {
    const prompt = `Fetch news from ${sources.length > 0 ? sources.join(', ') : 'reputable news outlets'} in categories ${categories.length > 0 ? categories.join(', ') : 'general news'}. Provide a summary suitable for a ${length} audio report.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    return response.text || 'No summary available.';
  }

  async generateAudio(text: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{parts: [{text: text}]}],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Kore'},
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('Failed to generate audio');
    }
    return `data:audio/wav;base64,${base64Audio}`;
  }
}
