import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProductsService } from 'src/products/products.service';

@Injectable()
export class ChatService {
  private genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  private MODEL_NAME = process.env.GEMINI_MODEL as string;

  constructor(private productsService: ProductsService) {}

  private safeParseJSON(text: string): any {
    try {
      const match = text.match(/\{[\s\S]*\}/);
      return match ? JSON.parse(match[0]) : null;
    } catch {
      return null;
    }
  }

  async handleChat(userMessage: string): Promise<string> {
    // Basic safety
    if (/api\s*key|secret|token/i.test(userMessage)) {
      return "I can't help with that.";
    }

    const analyzerPrompt = `Return ONLY valid JSON. No markdown. No explanation.\nSchema: \n{"needProducts": boolean,"budget": number | null,"brands": string[],"compare": string[]}\nUser query:"${userMessage}"`;

    try {
      const analyzerModel = this.genAI.getGenerativeModel({
        model: this.MODEL_NAME,
      });

      const analyzerRes = await analyzerModel.generateContent(analyzerPrompt);
      const analyzerText = analyzerRes.response.text();
      const analysis = this.safeParseJSON(analyzerText) ?? {
        needProducts: false,
        budget: null,
        brands: [],
        compare: [],
      };

      const { needProducts, budget, brands, compare } = analysis as {
        needProducts: boolean;
        budget: number | null;
        brands: string[];
        compare: string[];
      };

      let products: any[] = [];

      if (needProducts) {
        if (compare?.length >= 2) {
          products = await this.productsService.getByNames(compare);
        } else if (brands?.length > 0 && budget) {
          products = await this.productsService.getByBrandAndBudget(
            brands[0],
            budget,
          );
        } else if (budget) {
          products = await this.productsService.getByBudget(budget);
        } else {
          products = await this.productsService.search(userMessage);
        }
      }

      const finalPrompt = `You are a shopping assistant.User query: "${userMessage}" Analyzer output:${JSON.stringify(analysis)}Available products:${JSON.stringify(products)}\nRules:- Use ONLY provided product data\n- Do NOT hallucinate specs\n- If comparing, clearly list pros/cons\n- Give short, helpful recommendations\n- If no products match, say so clearly.\nRespond in plain text.`;

      const finalModel = this.genAI.getGenerativeModel({
        model: this.MODEL_NAME,
      });

      const finalRes = await finalModel.generateContent(finalPrompt);
      return finalRes.response.text();
    } catch (error) {
      console.error('Chat error:', error);
      return 'Something went wrong. Please try again.';
    }
  }
}
