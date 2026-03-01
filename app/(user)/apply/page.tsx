"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioRecorder } from "@/components/audio-recorder";
import { FileText } from "lucide-react";

export default function ApplyPage() {
  const router = useRouter();
  const [slot, setSlot] = useState("Fajr");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRecordingComplete = (file: File) => {
    setAudioFile(file);
    toast.success("Recording ready to submit!");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!audioFile) {
      toast.error("Please record audio first");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("preferredSlot", slot);
      formData.append("audioFile", audioFile);

      const response = await fetch("/api/applications/submit", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || "Submission failed");
        return;
      }

      toast.success("Application submitted successfully!");
      router.push("/applications");
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Apply for Azaan
          </CardTitle>
          <CardDescription>
            Record your Azaan and submit your application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Slot Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Preferred Prayer Slot
              </label>
              <Select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="Fajr">Fajr (5:00 AM)</option>
                <option value="Zuhr">Zuhr (12:00 PM)</option>
                <option value="Maghrib">Maghrib (6:00 PM)</option>
                {/* TODO: Add Asr and Isha options */}
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                Select the prayer time you prefer to perform Azaan
              </p>
            </div>

            {/* Audio Recording */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Record Your Azaan
              </label>
              <AudioRecorder onRecordingComplete={handleRecordingComplete} />
              <p className="text-xs text-gray-500 mt-2">
                Maximum file size: 10MB. Supported formats: MP3, WAV, OGG
              </p>
            </div>

            {/* Recording Status */}
            {audioFile && (
              <div className="p-4 bg-islamic-50 rounded-lg border border-islamic-200">
                <p className="text-sm font-medium text-islamic-700">
                  ✓ Recording ready to submit
                </p>
                <p className="text-xs text-islamic-600 mt-1">
                  File: {audioFile.name} ({(audioFile.size / 1024).toFixed(2)} KB)
                </p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={!audioFile || isSubmitting}
              size="lg"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-600">
          <p>• Record a clear sample of your Azaan</p>
          <p>• Ensure good audio quality without background noise</p>
          <p>• Your application will be reviewed by the admin</p>
          <p>• You'll receive a notification once approved or rejected</p>
          <p>• Once approved, you can be assigned to specific dates</p>
        </CardContent>
      </Card>
    </div>
  );
}
