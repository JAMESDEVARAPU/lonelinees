import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmergencyAlertRequest {
  emergencyContact: string;
  userName: string;
  moodScore: number;
  emotionTags: string[];
  textNote?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { emergencyContact, userName, moodScore, emotionTags, textNote }: EmergencyAlertRequest = await req.json();

    console.log('Emergency alert triggered for:', { userName, moodScore, emotionTags });

    // Format WhatsApp message
    const message = `🚨 *Emergency Alert from MindCare AI*

${userName} may need your support.

*Mood Score:* ${moodScore}/10
*Emotions:* ${emotionTags.join(', ')}
${textNote ? `\n*Note:* ${textNote}` : ''}

Please reach out to them soon. They might be going through a difficult time.

_This is an automated alert from MindCare AI mental health app_`;

    // Send WhatsApp message
    // Format: Remove special characters and ensure proper format
    const phoneNumber = emergencyContact.replace(/[^\d+]/g, '');
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${encodeURIComponent(phoneNumber)}&text=${encodeURIComponent(message)}`;

    // Log the alert (in production, this would actually send via WhatsApp API)
    console.log('WhatsApp URL generated:', whatsappUrl);
    console.log('Emergency alert message:', message);

    // For now, return success with the WhatsApp URL
    // In production with Twilio or WhatsApp Business API:
    // - Use proper API credentials
    // - Make actual API call to send message
    // - Handle delivery status

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Emergency alert prepared',
        whatsappUrl,
        // Client can open this URL to send via WhatsApp
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error in send-emergency-alert:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
};

serve(handler);
