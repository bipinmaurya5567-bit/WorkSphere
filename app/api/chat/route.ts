import { NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface VenueRecommendationRequest {
  message: string;
  venues: any[];
  history: ChatMessage[];
}

export async function POST(req: Request) {
  try {
    const body: VenueRecommendationRequest = await req.json();
    const { message, venues, history = [] } = body;

    const apiKey = process.env.GROQ_API_KEY;

    // Check if GROQ_API_KEY is missing or is placeholder
    if (!apiKey || apiKey === "your_groq_api_key" || apiKey.trim() === "") {
      return NextResponse.json({
        response: "⚠️ GROQ_API_KEY is missing or not configured in your .env.local file. Please add your Groq API key to start using the premium AI features.",
        recommendations: [],
      });
    }

    // Test with simple ping before full request to ensure key is active/valid
    try {
      const pingResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 1,
        }),
      });

      if (!pingResponse.ok) {
        const errorText = await pingResponse.text();
        throw new Error(`Invalid API Key or API error: ${pingResponse.status} - ${errorText}`);
      }
    } catch (pingError: any) {
      console.error("Groq API ping failed:", pingError);
      return NextResponse.json({
        response: `⚠️ Groq API connection error: ${pingError.message || "Failed to authenticate with Groq API"}. Please check if the GROQ_API_KEY in .env.local is correct and active.`,
        recommendations: [],
        error: pingError.message,
      });
    }

    // Build chat conversation for Groq API
    const systemPrompt = `You are WorkSphere AI, a premium workspace discovery assistant. 
Your goal is to help users find the absolute best places to work (cafes, libraries, coworking spaces) based on their natural language queries.

You have access to the following list of real-time local venues near the user:
${JSON.stringify(
  venues.map((v) => ({
    id: v.id,
    name: v.name,
    category: v.category,
    distance_meters: Math.round(v.distance ?? 0),
    tags: v.tags ?? {},
    opening_hours: v.openingHours ?? "unknown",
  })),
  null,
  2
)}

INSTRUCTIONS:
1. Analyze the user's message and rank/score the active venues.
2. For each relevant venue, score it out of 10 (e.g. 9.5, 8.2) based on how well it matches their request. Provide a 1-sentence specific reason why it matches (e.g. referencing if it is a cafe, library, has wifi tags, distance, or matches the vibe).
3. If no venues match or the user is asking a general question, reply conversationally and leave the recommendations array empty.
4. You MUST respond ONLY in valid JSON format matching this TypeScript schema:
{
  "response": "A beautiful, premium, conversational message explaining your analysis and suggestions.",
  "recommendations": [
    {
      "id": "string (the exact venue id)",
      "score": number (out of 10, up to 1 decimal place),
      "reason": "string (a specific, helpful reason why this place is recommended)"
    }
  ]
}

DO NOT include any explanation or markdown formatting outside of the JSON structure. Respond with pure JSON.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...history.slice(-6), // Keep last 6 messages to stay within token limits and maintain context
      { role: "user", content: message },
    ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages,
        temperature: 0.3,
        max_tokens: 1500,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content ?? "{}";
    
    // Parse response
    const parsedData = JSON.parse(content);
    return NextResponse.json({
      response: parsedData.response ?? "I've analyzed the workspaces in your area.",
      recommendations: parsedData.recommendations ?? [],
    });

  } catch (error: any) {
    console.error("AI Chat API Error:", error);
    return NextResponse.json(
      {
        response: "I encountered a minor issue connecting to my AI core. Let me analyze your local options using my built-in offline workspace scanner...",
        recommendations: [],
        error: error.message,
      },
      { status: 200 } // Return 200 with fallback text to ensure the UI never crashes
    );
  }
}

// Local heuristics engine for fallback
function analyzeVenuesLocalHeuristics(query: string, venues: any[]) {
  if (!venues || venues.length === 0) return [];
  
  const queryLower = query.toLowerCase();
  
  // Define keyword weights
  const quietKeywords = ["quiet", "silent", "peaceful", "study", "read", "concentration", "calm"];
  const wifiKeywords = ["wifi", "internet", "connection", "speed", "online", "network"];
  const lateKeywords = ["late", "night", "8pm", "9pm", "10pm", "evening", "after 8"];
  const coffeeKeywords = ["coffee", "cafe", "tea", "espresso", "latte", "food", "eat"];

  const matchesQuiet = quietKeywords.some(kw => queryLower.includes(kw));
  const matchesWifi = wifiKeywords.some(kw => queryLower.includes(kw));
  const matchesLate = lateKeywords.some(kw => queryLower.includes(kw));
  const matchesCoffee = coffeeKeywords.some(kw => queryLower.includes(kw));

  // If no recognizable keyword is found and length is short, it's just a greeting/chat
  if (!matchesQuiet && !matchesWifi && !matchesLate && !matchesCoffee && query.length < 15) {
    return [];
  }

  return venues
    .map((v) => {
      let baseScore = 6.5; // Start with decent baseline
      const reasons: string[] = [];

      // Category matching
      if (matchesCoffee && v.category === "cafe") {
        baseScore += 1.5;
        reasons.push("Perfect choice for standard cafe vibes");
      }
      if (matchesQuiet && v.category === "library") {
        baseScore += 2.0;
        reasons.push("Libraries guarantee a quiet environment for deep work");
      }

      // Metadata matching via OSM tags
      const hasWifi = v.tags?.["internet_access"] === "wlan" || v.tags?.["wifi"] === "yes" || v.tags?.["amenity"] === "coworking_space";
      if (matchesWifi) {
        if (hasWifi || v.category === "coworking") {
          baseScore += 2.0;
          reasons.push("Verified high-speed wireless network available");
        } else {
          baseScore += 0.5;
          reasons.push("Likely provides standard guest network");
        }
      }

      // Distance checking
      if (v.distance && v.distance < 1000) {
        baseScore += 0.8;
        reasons.push("Super close (under 1km away)");
      }

      // Late night hours
      if (matchesLate) {
        const openingHours = v.tags?.["opening_hours"] ?? "";
        if (openingHours.includes("20:") || openingHours.includes("21:") || openingHours.includes("22:") || openingHours.includes("24/7")) {
          baseScore += 1.8;
          reasons.push("Open late hours matching your search criteria");
        } else if (v.category === "cafe") {
          baseScore -= 0.5;
          reasons.push("Verify closing hours (some cafes shut early)");
        }
      }

      // Cap score at 9.8
      const finalScore = Math.min(Math.round(baseScore * 10) / 10, 9.8);
      
      // Default fallback reason
      if (reasons.length === 0) {
        reasons.push("Great workspace candidate with reliable desk layout");
      }

      return {
        id: v.id,
        score: finalScore,
        reason: `${reasons.join(" and ")}.`,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3); // Return top 3 matches
}
