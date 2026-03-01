"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDate, getSlotTime } from "@/lib/utils";
import { Play, CheckCircle, XCircle } from "lucide-react";

interface Application {
  id: string;
  userId: string;
  preferredSlot: string;
  audioUrl: string;
  status: string;
  createdAt: string;
  user: {
    name: string;
    jamaatId: string;
  };
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/admin/applications/pending");
      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications);
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to load applications");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (appId: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch("/api/admin/applications/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: appId }),
      });

      if (response.ok) {
        toast.success("Application approved!");
        setSelectedApp(null);
        fetchApplications();
      } else {
        toast.error("Failed to approve application");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (appId: string) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch("/api/admin/applications/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: appId,
          reason: rejectionReason,
        }),
      });

      if (response.ok) {
        toast.success("Application rejected!");
        setSelectedApp(null);
        setRejectionReason("");
        fetchApplications();
      } else {
        toast.error("Failed to reject application");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-islamic-600 mx-auto mb-4"></div>
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Pending Applications</h1>
        <p className="text-gray-600">
          {applications.length} application{applications.length !== 1 ? "s" : ""} awaiting review
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No pending applications</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {app.user.name}
                    </CardTitle>
                    <CardDescription>
                      {app.user.jamaatId} • {app.preferredSlot} ({getSlotTime(app.preferredSlot)})
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">
                    {formatDate(new Date(app.createdAt))}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Audio Player */}
                <div>
                  <p className="text-sm font-medium mb-2">Audio Sample</p>
                  <audio
                    src={app.audioUrl}
                    controls
                    className="w-full"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => setSelectedApp(app)}
                    className="flex-1 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </Button>
                  <Button
                    onClick={() => setSelectedApp(app)}
                    variant="destructive"
                    className="flex-1 flex items-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Review Dialog */}
      <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Application</DialogTitle>
            <DialogDescription>
              {selectedApp?.user.name} • {selectedApp?.preferredSlot}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Audio Player */}
            {selectedApp && (
              <div>
                <p className="text-sm font-medium mb-2">Audio Sample</p>
                <audio
                  src={selectedApp.audioUrl}
                  controls
                  className="w-full"
                />
              </div>
            )}

            {/* Rejection Reason */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Rejection Reason (if rejecting)
              </label>
              <Input
                placeholder="Explain why you're rejecting this application..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                disabled={isProcessing}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setSelectedApp(null)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedApp && handleReject(selectedApp.id)}
              disabled={isProcessing || !rejectionReason.trim()}
            >
              {isProcessing ? "Processing..." : "Reject"}
            </Button>
            <Button
              onClick={() => selectedApp && handleApprove(selectedApp.id)}
              disabled={isProcessing}
            >
              {isProcessing ? "Processing..." : "Approve"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
