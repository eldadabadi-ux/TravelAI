import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserPreferences, TripItinerary, Activity } from "../types";

const apiKey = process.env.API_KEY; 
const ai = new GoogleGenAI({ apiKey: apiKey });

const cleanAndParseJson = (text: string) => {
  try {
    // Remove markdown code blocks if present (```json ... ```)
    let cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Sometimes the model adds explanatory text, try to find the first { or [ and the last } or ]
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }
    
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse JSON from AI", e);
    throw new Error("AI response was not valid JSON");
  }
};

// Shared schema definition - Used for Prompt Context ONLY
const itinerarySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    tripTitle: { type: Type.STRING, description: "A creative title for the trip in Hebrew" },
    summary: { type: Type.STRING, description: "A brief summary of what to expect in Hebrew" },
    flights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          direction: { type: Type.STRING, enum: ['outbound', 'inbound'] },
          flightNumber: { type: Type.STRING },
          airline: { type: Type.STRING },
          departureTime: { type: Type.STRING },
          arrivalTime: { type: Type.STRING },
          airport: { type: Type.STRING },
          terminal: { type: Type.STRING },
          gate: { type: Type.STRING, description: "Typical gate or TBD" },
          checkInCounter: { type: Type.STRING, description: "Check-in info" }
        }
      }
    },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          date: { type: Type.STRING, description: "The specific date for this day (DD/MM/YYYY)" },
          theme: { type: Type.STRING, description: "Theme of the day in Hebrew" },
          weather: {
            type: Type.OBJECT,
            properties: {
              condition: { type: Type.STRING, description: "Sunny, Rainy, Cloudy, Stormy, Snowing" },
              minTemp: { type: Type.STRING, description: "Night/Min temp e.g. 12°C" },
              maxTemp: { type: Type.STRING, description: "Day/Max temp e.g. 24°C" },
              icon: { type: Type.STRING, enum: ["sun", "rain", "cloud", "snow", "storm"] }
            }
          },
          transportationTip: { type: Type.STRING, description: "Best way to get around this day (Walk, Metro, Taxi) in Hebrew" },
          activities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING, description: "Time of day (e.g., 09:00)" },
                activityName: { type: Type.STRING, description: "Name of the place or activity in Hebrew" },
                description: { type: Type.STRING, description: "Short explanation in Hebrew" },
                extendedDescription: { type: Type.STRING, description: "A detailed paragraph with historical facts, what to look for, or hidden gems inside this place. In Hebrew." },
                locationName: { type: Type.STRING, description: "Exact name of the location for Google Maps search" },
                costEstimate: { type: Type.STRING, description: "Estimated cost in Hebrew" },
                website: { type: Type.STRING, description: "Official website URL" },
                phoneNumber: { type: Type.STRING, description: "Phone number with country code" },
                tips: { type: Type.STRING, description: "Insider tips in Hebrew: Free entry hours, best time to visit, shortcuts, etc." },
                travelFromPrevious: {
                  type: Type.OBJECT,
                  description: "How to get here from the previous activity (null for first activity)",
                  properties: {
                    method: { type: Type.STRING, description: "Walk, Taxi, Bus, Metro" },
                    duration: { type: Type.STRING, description: "e.g. 15 min" },
                    distance: { type: Type.STRING, description: "e.g. 1.2 km" },
                    description: { type: Type.STRING, description: "Short Hebrew instruction e.g. Take line 5" }
                  }
                }
              },
              required: ["time", "activityName", "description", "extendedDescription", "locationName", "costEstimate"]
            }
          }
        },
        required: ["dayNumber", "date", "theme", "transportationTip", "activities", "weather"]
      }
    },
    emergencyInfo: {
      type: Type.OBJECT,
      properties: {
        police: { type: Type.STRING },
        ambulance: { type: Type.STRING },
        embassy: { type: Type.STRING, description: "Israeli embassy details or local authority" },
        generalTip: { type: Type.STRING, description: "Important safety tip in Hebrew" }
      },
      required: ["police", "ambulance", "embassy", "generalTip"]
    },
    packingList: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of items to pack in Hebrew"
    },
    mustTryFood: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dishName: { type: Type.STRING },
          description: { type: Type.STRING, description: "Description of the dish" },
          recommendedPlace: { type: Type.STRING, description: "A specific famous restaurant, stall, or bar known for this dish based on tourist reviews" },
          website: { type: Type.STRING, description: "URL of the place" },
          phoneNumber: { type: Type.STRING, description: "Phone number of the place" }
        },
        required: ["dishName", "description", "recommendedPlace"]
      },
      description: "List of exactly 15 local foods with specific restaurant recommendations"
    }
  },
  required: ["tripTitle", "summary", "days", "emergencyInfo", "packingList", "mustTryFood", "flights"]
};

const activitySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    time: { type: Type.STRING, description: "Time of day (e.g., 09:00)" },
    activityName: { type: Type.STRING, description: "Name of the place or activity in Hebrew" },
    description: { type: Type.STRING, description: "Short explanation in Hebrew" },
    extendedDescription: { type: Type.STRING, description: "A detailed paragraph with historical facts, what to look for, or hidden gems inside this place. In Hebrew." },
    locationName: { type: Type.STRING, description: "Exact name of the location for Google Maps search" },
    costEstimate: { type: Type.STRING, description: "Estimated cost in Hebrew" },
    website: { type: Type.STRING, description: "Official website URL" },
    phoneNumber: { type: Type.STRING, description: "Phone number with country code" },
    tips: { type: Type.STRING, description: "Insider tips in Hebrew: Free entry hours, best time to visit, shortcuts, etc." }
  },
  required: ["time", "activityName", "description", "extendedDescription", "locationName", "costEstimate"]
};

export const generateItinerary = async (prefs: UserPreferences): Promise<TripItinerary> => {
  const travelersDesc = prefs.travelersAges.length > 0 
    ? `סה"כ ${prefs.travelersAges.length} מטיילים בגילאים: ${prefs.travelersAges.join(', ')}` 
    : 'לא צוינו גילאים';

  const flightInfo = `
    טיסת הלוך: ${prefs.outboundFlight?.flightNumber || 'לא ידוע'} בשעה ${prefs.outboundFlight?.departureTime || 'לא ידוע'}.
    טיסת חזור: ${prefs.inboundFlight?.flightNumber || 'לא ידוע'} בשעה ${prefs.inboundFlight?.departureTime || 'לא ידוע'}.
  `;

  const allInterests = [...prefs.interests];
  if (prefs.customInterest) {
    allInterests.push(prefs.customInterest);
  }

  const constraintsInfo = prefs.constraints ? `CRITICAL MANDATORY CONSTRAINTS/REQUESTS FROM USER: ${prefs.constraints}` : "No specific constraints.";

  const visitContext = prefs.isFirstTime ? 'זהו ביקור ראשון ביעד, כלול את אתרי החובה.' : 'זהו ביקור חוזר, נסה לגוון עם דברים חדשים.';
  
  let attractionStyle = '';
  if (prefs.attractionType === 'classic') attractionStyle = 'התמקד באטרקציות תיירותיות קלאסיות ומוכרות.';
  else if (prefs.attractionType === 'hidden') attractionStyle = 'התמקד בפנינים נסתרות, מקומות של מקומיים ודברים מחוץ למסלול השחוק.';
  else attractionStyle = 'שלב בין אטרקציות מוכרות לפנינים נסתרות.';

  const prompt = `
    You are an expert travel agent.
    
    Task: Create a detailed travel itinerary in JSON format.
    
    Destination: ${prefs.destination}
    Dates: ${prefs.startDate} to ${prefs.endDate}
    Travelers: ${travelersDesc}
    Flights: ${flightInfo}
    Budget: ${prefs.budget}
    Interests: ${allInterests.join(", ")}
    Dietary: ${prefs.dietaryRestrictions || "None"}
    Accessibility: ${prefs.accessibility || "Standard"}
    ${constraintsInfo}
    
    Style:
    ${visitContext}
    ${attractionStyle}

    Requirements:
    1. USE GOOGLE SEARCH to find REAL weather forecasts (Min/Max Temp) for ${prefs.startDate} to ${prefs.endDate}.
    2. Adapt activities to the weather.
    3. USE GOOGLE SEARCH to find REAL flight details if provided.
    4. Provide detailed descriptions in HEBREW.
    5. Calculate 'travelFromPrevious' for efficiency between activities.
    6. **Provide exactly 15 items in 'mustTryFood'.**
    7. **USE GOOGLE SEARCH to find real 'website' and 'phoneNumber' for every activity and restaurant recommended.**
    8. **Provide specific 'tips' for activities (e.g. "Free entrance on Tuesdays", "Best to arrive at sunset").**
    9. **STRICTLY FOLLOW the user's constraints: ${prefs.constraints || "None"}.**
    10. IMPORTANT: Ensure valid JSON. Escape all double quotes inside strings.
    
    Output Format:
    Return ONLY valid JSON matching this schema structure:
    ${JSON.stringify(itinerarySchema, null, 2)}
  `;

  let attempt = 0;
  const maxAttempts = 2;

  while (attempt < maxAttempts) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }], 
          systemInstruction: "You are a helpful travel agent. Always output valid JSON. Speak Hebrew. Do not include markdown formatting or explanations outside the JSON."
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      const itinerary = cleanAndParseJson(text) as TripItinerary;
      
      // Add Metadata
      itinerary.id = crypto.randomUUID();
      itinerary.createdAt = new Date().toISOString();
      
      return itinerary;
    } catch (error) {
      console.error(`Attempt ${attempt + 1} failed:`, error);
      attempt++;
      if (attempt === maxAttempts) throw error;
      await new Promise(r => setTimeout(r, 1000));
    }
  }
  
  throw new Error("Failed to generate itinerary after multiple attempts");
};

export const updateItinerary = async (
  currentItinerary: TripItinerary, 
  userRequest: string,
  userLocation?: { lat: number, lng: number }
): Promise<TripItinerary> => {
  const locationString = userLocation ? `Lat: ${userLocation.lat}, Lng: ${userLocation.lng}` : "Unknown";
  
  const prompt = `
    You are a travel assistant.
    
    Current Itinerary JSON:
    ${JSON.stringify(currentItinerary)}

    User Location: ${locationString}
    User Request: "${userRequest}"

    Task:
    1. Modify the itinerary based on the request.
    2. Use Google Maps/Search tool to find real places, websites, and phones if needed.
    3. Return the FULL updated JSON matching the original structure.
    4. Keep descriptions in Hebrew.
    5. IMPORTANT: Ensure valid JSON.
    
    Output:
    Return ONLY valid JSON.
  `;

  const toolConfig = userLocation ? {
    retrievalConfig: {
      latLng: {
        latitude: userLocation.lat,
        longitude: userLocation.lng
      }
    }
  } : undefined;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        toolConfig: toolConfig,
        systemInstruction: "You are a helpful travel assistant. Always output valid JSON. Speak Hebrew."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const updatedItinerary = cleanAndParseJson(text) as TripItinerary;
    
    updatedItinerary.id = currentItinerary.id;
    updatedItinerary.createdAt = currentItinerary.createdAt;
    
    return updatedItinerary;
  } catch (error) {
    console.error("Error updating itinerary:", error);
    throw error;
  }
};

export const modifySingleActivity = async (
  activity: Activity,
  instruction: string,
  location?: { lat: number, lng: number }
): Promise<Activity> => {
  const locationString = location ? `Lat: ${location.lat}, Lng: ${location.lng}` : "Unknown";

  const prompt = `
    You are a travel assistant.
    
    Current Activity JSON:
    ${JSON.stringify(activity)}

    User Instruction: "${instruction}"
    User Location: ${locationString}

    Task:
    1. Modify this specific activity based on the instruction.
    2. Use Google Maps/Search to find real places, website, phone.
    3. Return ONLY the Activity JSON object.
    4. Keep text in Hebrew.
    5. IMPORTANT: Ensure valid JSON.
    
    Output Format:
    ${JSON.stringify(activitySchema, null, 2)}
  `;

  const toolConfig = location ? {
    retrievalConfig: {
      latLng: {
        latitude: location.lat,
        longitude: location.lng
      }
    }
  } : undefined;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        toolConfig: toolConfig,
        systemInstruction: "You are a travel assistant. Always output valid JSON. Speak Hebrew."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return cleanAndParseJson(text) as Activity;
  } catch (error) {
    console.error("Error modifying activity:", error);
    throw error;
  }
};

export const generateDestinationImage = async (tripTitle: string): Promise<string | null> => {
  const destination = tripTitle.replace(/טיול ל|טיול ב|טיול/g, '').trim();
  const prompt = `A breathtaking, cinematic, high-quality landscape travel photography shot of ${destination || 'travel destination'}. beautiful lighting, 4k resolution, wide angle, inspiring view.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
};