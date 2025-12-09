
import { GoogleGenAI } from "@google/genai";
import { User } from "../types";

// Note: In a real app, strict error handling and environmental checks are needed.
// We are using a mock fallback if no key is present to ensure the UI works for the demo.

const apiKey = process.env.API_KEY || ''; 
// Initialize client only if key exists, otherwise we'll mock responses
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateIcebreaker = async (user1: User, user2: User): Promise<string> => {
  if (!ai) {
    // Fallback for demo purposes
    return new Promise(resolve => 
      setTimeout(() => resolve(`Hey! I noticed we both like ${user1.interests[0]?.name || 'hobbies'}. Have you been doing it long?`), 1000)
    );
  }

  try {
    const prompt = `
      User A Bio: ${user1.bio}
      User A Interests: ${user1.interests.map(i => i.name).join(', ')}
      
      User B Bio: ${user2.bio}
      User B Interests: ${user2.interests.map(i => i.name).join(', ')}
      
      Generate a fun, casual, and unique single-sentence icebreaker that User A could send to User B based on their shared or complementary interests. Do not use quotes.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || "Hi! Looks like we have some shared interests.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Hi! Looks like we have some cool shared interests.";
  }
};

export const analyzeCompatibility = async (user1: User, user2: User): Promise<string> => {
    if (!ai) {
        return new Promise(resolve => 
            setTimeout(() => resolve("You both enjoy creative pursuits. Your combined energy for Art and Tech could lead to some amazing collaborations!"), 1500)
        );
    }

    try {
        const prompt = `
          Analyze the compatibility of these two users for a friendship or hobby-buddy connection.
          User 1: ${JSON.stringify(user1)}
          User 2: ${JSON.stringify(user2)}
          
          Provide a short, 2-sentence summary of why they would make good connections.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text?.trim() || "Great potential for connection based on shared hobbies.";
    } catch (e) {
        return "Great potential for connection based on shared hobbies.";
    }
};

export const checkContentSafety = async (text: string): Promise<boolean> => {
    if (!ai || !text.trim()) return true;

    try {
        const prompt = `
          Analyze the following text for toxicity, hate speech, or inappropriate content. 
          Return "SAFE" if it is safe to publish, or "UNSAFE" if it violates common community guidelines.
          Text: "${text}"
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const result = response.text?.trim().toUpperCase();
        return result === 'SAFE';
    } catch (e) {
        return true; // Fallback to allow if API fails
    }
};

export const generateSmartReplies = async (messages: string[]): Promise<string[]> => {
    if (!ai || messages.length === 0) return ['Sounds good!', 'Tell me more', 'Thanks!'];

    try {
        const prompt = `
           Based on this conversation history, suggest 3 short, casual, and relevant quick replies for the user to send next.
           History: ${JSON.stringify(messages.slice(-3))}
           Format: Return only the 3 phrases separated by pipes, e.g. "Cool!|No way|I agree"
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const text = response.text?.trim() || "";
        return text.split('|').map(s => s.trim()).filter(s => s.length > 0).slice(0, 3);
    } catch (e) {
        return ['Sounds good!', 'Interesting', 'Sure'];
    }
};

export const enhanceBio = async (currentBio: string, interests: string[]): Promise<string> => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve("Passionate about " + interests.slice(0,2).join(' & ') + ". Looking to connect with like-minded creators and explorers!"), 1500));
    }
    
    try {
        const prompt = `
            Rewrite this social media bio to be more engaging, professional, and charismatic. Use emojis if appropriate.
            Current Bio: "${currentBio}"
            Interests: ${interests.join(', ')}
            Target Audience: Potential friends and collaborators on a hobby network.
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text?.trim() || currentBio;
    } catch (e) {
        return currentBio;
    }
};

export const generateImagePrompt = async (description: string): Promise<string> => {
    // This is a placeholder for real image generation integration (e.g., Imagen or external API)
    // For now, we simulate success for the frontend.
    return new Promise(resolve => setTimeout(() => resolve(`https://picsum.photos/seed/${encodeURIComponent(description)}/600/400`), 2000));
};
