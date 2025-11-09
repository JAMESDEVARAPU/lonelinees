import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      throw new Error("Not authenticated");
    }

    // Get recent mood entries (last 14 days)
    const { data: moodEntries } = await supabaseClient
      .from('mood_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('timestamp', { ascending: false })
      .limit(30);

    // Get recent chat messages (optional, may not exist yet)
    let chatMessages: Array<{ content: string }> = [];
    try {
      const { data } = await supabaseClient
        .from('chat_messages')
        .select('content')
        .eq('user_id', user.id)
        .eq('role', 'user')
        .order('created_at', { ascending: false })
        .limit(20);
      chatMessages = data || [];
    } catch (error) {
      console.log('Chat messages table not available yet');
    }

    const systemPrompt = `You are a mental health AI assistant specializing in loneliness detection. Analyze the user's mood patterns and chat messages to assess their loneliness level.

Provide a detailed analysis including:
1. Loneliness Score (0-100, where 0 is no loneliness, 100 is severe loneliness)
2. Risk Level (Low, Moderate, High, Critical)
3. Key Indicators: List specific patterns that indicate loneliness
4. Insights: Brief explanation of the assessment
5. Recommendations: 3-5 actionable suggestions to address loneliness

Look for patterns like:
- Social isolation indicators
- Lack of social connections or interactions
- Feelings of disconnect or not belonging
- Low mood combined with limited social activity
- Expressions of wanting connection but feeling unable to connect
- Withdrawal from activities
- Emotional distance from others`;

    const userPrompt = `Analyze this user's data for loneliness indicators:

MOOD ENTRIES (last 30):
${moodEntries?.map(entry => `- Mood: ${entry.mood_score}/10, Emotions: ${entry.emotions?.join(', ') || 'none'}, Notes: ${entry.notes || 'none'}`).join('\n') || 'No mood entries'}

RECENT CHAT MESSAGES:
${chatMessages?.map(msg => `- ${msg.content}`).join('\n') || 'No chat messages'}

Provide your analysis in this exact JSON format:
{
  "lonelinessScore": <number 0-100>,
  "riskLevel": "<Low|Moderate|High|Critical>",
  "keyIndicators": ["indicator1", "indicator2", ...],
  "insights": "<brief explanation>",
  "recommendations": ["rec1", "rec2", ...]
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const analysisText = data.choices[0].message.content;
    const analysis = JSON.parse(analysisText);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in detect-loneliness function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
