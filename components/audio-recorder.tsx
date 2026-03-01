"use client";

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Play, Trash2 } from "lucide-react";

interface AudioRecorderProps {
  onRecordingComplete: (file: File) => void;
}

export function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [waveformData, setWaveformData] = useState<Uint8Array>(new Uint8Array(0));

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      // Setup audio visualization
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/mp3" });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Draw waveform
      const drawWaveform = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);
        setWaveformData(dataArray);

        ctx.fillStyle = "rgb(240, 253, 244)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgb(34, 197, 94)";
        ctx.beginPath();

        const sliceWidth = (canvas.width * 1.0) / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * canvas.height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }

          x += sliceWidth;
        }

        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();

        if (isRecording) {
          animationRef.current = requestAnimationFrame(drawWaveform);
        }
      };

      drawWaveform();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
  };

  const clearRecording = () => {
    setRecordedBlob(null);
    setAudioUrl("");
    setWaveformData(new Uint8Array(0));
  };

  const handleSubmit = () => {
    if (recordedBlob) {
      const file = new File([recordedBlob], `azaan-${Date.now()}.mp3`, {
        type: "audio/mp3",
      });
      onRecordingComplete(file);
    }
  };

  return (
    <div className="space-y-4">
      {/* Recording Controls */}
      <div className="flex gap-2">
        {!isRecording && !recordedBlob && (
          <Button
            onClick={startRecording}
            className="flex items-center gap-2"
            size="lg"
          >
            <Mic className="w-4 h-4" />
            Start Recording
          </Button>
        )}

        {isRecording && (
          <Button
            onClick={stopRecording}
            variant="destructive"
            className="flex items-center gap-2"
            size="lg"
          >
            <Square className="w-4 h-4" />
            Stop Recording
          </Button>
        )}

        {recordedBlob && (
          <>
            <Button
              onClick={clearRecording}
              variant="outline"
              className="flex items-center gap-2"
              size="lg"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex items-center gap-2"
              size="lg"
            >
              <Play className="w-4 h-4" />
              Use This Recording
            </Button>
          </>
        )}
      </div>

      {/* Waveform Visualization */}
      {(isRecording || recordedBlob) && (
        <div className="bg-islamic-50 rounded-lg p-4">
          <canvas
            ref={canvasRef}
            width={400}
            height={100}
            className="w-full border border-islamic-200 rounded"
          />
        </div>
      )}

      {/* Playback */}
      {audioUrl && (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm font-medium mb-2">Preview Recording</p>
          <audio
            src={audioUrl}
            controls
            className="w-full"
          />
        </div>
      )}

      {/* File Info */}
      {recordedBlob && (
        <div className="text-sm text-gray-600">
          <p>File size: {(recordedBlob.size / 1024).toFixed(2)} KB</p>
          <p>Duration: {(recordedBlob.size / 16000).toFixed(1)} seconds</p>
        </div>
      )}
    </div>
  );
}
