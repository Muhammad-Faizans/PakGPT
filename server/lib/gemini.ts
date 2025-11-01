import { GoogleGenAI } from "@google/genai";

// Reference: Using Gemini AI blueprint from Replit
// the newest Gemini model series is "gemini-2.5-flash-live" or "gemini-2.5-pro"
// do not change this unless explicitly requested by the user

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is required");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateTextResponse(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-live",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini text generation error:", error);
    throw new Error("Failed to generate text response");
  }
}

export async function generateTextStreamResponse(
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  try {
    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash-live",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    for await (const chunk of response) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Gemini streaming error:", error);
    throw new Error("Failed to generate streaming response");
  }
}

export async function generateImage(prompt: string): Promise<string> {
  try {
    // Note: Gemini image generation uses gemini-2.0-flash-preview-image-generation model
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-preview-image-generation",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No image generated");
    }

    const content = candidates[0].content;
    if (!content || !content.parts) {
      throw new Error("No image content in response");
    }

    // Find the image part
    for (const part of content.parts) {
      if (part.inlineData && part.inlineData.data) {
        // Return base64 encoded image
        return `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini image generation error:", error);
    throw new Error("Failed to generate image");
  }
}

export async function analyzeCode(code: string, task: string): Promise<string> {
  try {
    const prompt = `You are an expert code assistant. Analyze the following code and ${task}:\n\n\`\`\`\n${code}\n\`\`\`\n\nProvide a clear, concise response with code examples if needed.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    return response.text || "I couldn't analyze the code.";
  } catch (error) {
    console.error("Gemini code analysis error:", error);
    throw new Error("Failed to analyze code");
  }
}

export async function solveCodeError(code: string, error: string): Promise<string> {
  try {
    const prompt = `You are an expert debugging assistant. The following code has an error:\n\n\`\`\`\n${code}\n\`\`\`\n\nError message:\n${error}\n\nPlease:\n1. Explain what's causing the error\n2. Provide the fixed code\n3. Explain the solution`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    return response.text || "I couldn't solve the error.";
  } catch (error) {
    console.error("Gemini code solving error:", error);
    throw new Error("Failed to solve code error");
  }
}

export async function generateDesignSuggestion(description: string): Promise<string> {
  try {
    const prompt = `You are a professional graphic designer. Based on this description: "${description}"\n\nProvide creative design suggestions including:\n1. Color palette recommendations\n2. Layout ideas\n3. Typography suggestions\n4. Visual style recommendations\n\nBe specific and professional.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    return response.text || "I couldn't generate design suggestions.";
  } catch (error) {
    console.error("Gemini design suggestion error:", error);
    throw new Error("Failed to generate design suggestions");
  }
}
