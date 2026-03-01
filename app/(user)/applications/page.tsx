"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, getSlotTime } from "@/lib/utils";
import { FileText, Play } from "lucide-react";

interface Application {
  id: string;
  preferredSlot: string;
  audioUrl: string;
  status: string;
  rejectionReason?: string;
  createdAt: string;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch("/api/applications/list");
        if (response.ok) {
          const data = await response.json();
          setApplications(data.applications);
        }
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "default";
      case "rejected":
        return "destructive";
      default:
        return "secondary";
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
        <h1 className="text-3xl font-bold mb-2">My Applications</h1>
        <p className="text-gray-600">
          View and manage your Azaan applications
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No applications yet</p>
            <Link href="/apply">
              <Button>Submit Your First Application</Button>
            </Link>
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
                      {app.preferredSlot} - {getSlotTime(app.preferredSlot)}
                    </CardTitle>
                    <CardDescription>
                      Submitted on {formatDate(new Date(app.createdAt))}
                    </CardDescription>
                  </div>
                  <Badge variant={getStatusColor(app.status)}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Audio Player */}
                <div>
                  <p className="text-sm font-medium mb-2">Your Recording</p>
                  <audio
                    src={app.audioUrl}
                    controls
                    className="w-full"
                  />
                </div>

                {/* Rejection Reason */}
                {app.status === "rejected" && app.rejectionReason && (
                  <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-sm font-medium text-red-900">
                      Rejection Reason
                    </p>
                    <p className="text-sm text-red-700 mt-1">
                      {app.rejectionReason}
                    </p>
                  </div>
                )}

                {/* Status Message */}
                {app.status === "pending" && (
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-sm text-yellow-700">
                      Your application is under review. You'll be notified once the admin reviews it.
                    </p>
                  </div>
                )}

                {app.status === "approved" && (
                  <div className="p-3 bg-islamic-50 rounded-lg border border-islamic-200">
                    <p className="text-sm text-islamic-700">
                      ✓ Your application has been approved! You can now be assigned to specific dates.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
