import { GoogleGenAI, Modality } from "@google/genai";
import type { FormState } from "../components/InputForm";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBlogPost = async (data: FormState): Promise<string> => {
  const {
    topic,
    tone,
    primaryKeyword,
    secondaryKeywords,
    audience,
    numSections,
    wordCount,
    numImages,
    contentDepth,
    cta,
    humanize,
  } = data;
    
  const humanizeInstruction = humanize
    ? `
    **Humanization Instructions:**
    - **Sound Natural and Humanized:** Avoid robotic language. Write with personality and a natural flow. Use a first-person or second-person narrative where appropriate (e.g., "I think...", "You'll find...").
    - **Be Engaging:** Use rhetorical questions and a conversational style to connect with the reader.
    - **Use Contractions:** Use contractions like "it's," "you're," and "can't".
    - **Vary Sentence Structure:** Mix short, punchy sentences with longer, more complex ones to create a pleasing rhythm.`
    : '';

  const prompt = `
    You are an expert blog writer and SEO strategist who writes engaging, human-like, and informative content optimized for both SEO and AEO (Answer Engine Optimization).

    **Blog Title / Topic:** ${topic}
    
    **Core Instructions:**
    - **Primary Keyword:** Focus on the primary keyword "${primaryKeyword}".
    - **Secondary Keywords:** Naturally integrate these secondary keywords: "${secondaryKeywords}".
    - **Tone of Voice:** Maintain a ${tone} tone.
    - **Target Audience:** Write for ${audience}.
    - **Content Depth:** The complexity should be at an '${contentDepth}' level.
    - **Word Count:** Aim for a total word count of approximately ${wordCount} words.
    - **Structure:** Organize the post into about ${numSections} main sections using H2 and H3 headings.
    - **Image Suggestions:** Strategically place exactly ${numImages} relevant image suggestions. Format them EXACTLY as \`[IMAGE: A descriptive prompt for an AI image generator]\`. For example: \`[IMAGE: A vibrant chart showing the growth of renewable energy sources over the last decade]\`.
    - **Call-to-Action (CTA):** Conclude the blog post with this call to action: "${cta}".
    ${humanizeInstruction}

    **Content Requirements:**
    - Write a catchy introduction with a strong hook.
    - Use short paragraphs and bullet points for high readability.
    - Include trending insights and statistics (latest where possible) to add credibility.
    - Include an FAQ section at the end with concise, direct answers.
    - Add internal linking ideas (suggest linking to "related articles").
    - Suggest 3–5 credible backlink opportunities (reputed blogs, news, or data sources).

    **Optimize for:** Featured snippets, “People Also Ask” results, and voice search.
    
    **Final Output:** Generate the full blog post in markdown format. Do not include any of your own commentary or explanations outside of the blog post content itself. Start directly with the H1 title.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error generating blog post:", error);
    throw new Error("Failed to generate blog post content from the API.");
  }
};


export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Photorealistic, high-quality blog image with a 16:9 aspect ratio: ${prompt}`,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    // A successful response might still indicate that the prompt was blocked.
    if (response.promptFeedback?.blockReason) {
        throw new Error(`Image generation failed due to safety policies (${response.promptFeedback.blockReason}). Please try a different prompt.`);
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData?.data) {
        return part.inlineData.data;
      }
    }
    
    // If the loop completes and no image is found in a successful response.
    throw new Error("The model did not return an image. Please try again.");

  } catch (error) {
    console.error("Error generating image:", error);
    // Re-throw a consolidated error message for the UI to display.
    throw new Error(`Failed to generate image. ${error.message}`);
  }
};