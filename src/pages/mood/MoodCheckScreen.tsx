import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { ROUTES } from "@/utils/constants";
import { useMood } from "@/hooks/useMood";
import MoodScale from "@/components/mood/MoodScale";
import EmotionTags from "@/components/mood/EmotionTags";
import VoiceRecorder from "@/components/mood/VoiceRecorder";

const MoodCheckScreen = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    currentMood,
    setCurrentMood,
    selectedEmotions,
    toggleEmotion,
    addMoodEntry,
  } = useMood();
  
  const [textNote, setTextNote] = useState("");
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);

  const handleSubmit = () => {
    addMoodEntry({
      moodScore: currentMood,
      emotionTags: selectedEmotions,
      textNote: textNote || undefined,
      voiceNote: voiceBlob ? "recorded" : undefined,
    });

    toast({
      title: "Mood recorded!",
      description: "Your mood has been saved successfully.",
    });

    navigate(ROUTES.DASHBOARD);
  };

  return (
    <Layout>
      <div className="container py-6 space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold">Mood Check-In</h1>
          <p className="text-muted-foreground">How are you feeling right now?</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Rate Your Mood</CardTitle>
          </CardHeader>
          <CardContent>
            <MoodScale value={currentMood} onChange={setCurrentMood} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Select Emotions</CardTitle>
          </CardHeader>
          <CardContent>
            <EmotionTags 
              selectedEmotions={selectedEmotions}
              onToggle={toggleEmotion}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Voice Note (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <VoiceRecorder onRecordingComplete={setVoiceBlob} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Notes (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Describe your feelings in more detail..."
              value={textNote}
              onChange={(e) => setTextNote(e.target.value)}
              rows={4}
            />
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            className="flex-1"
          >
            Save Mood Entry
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default MoodCheckScreen;
