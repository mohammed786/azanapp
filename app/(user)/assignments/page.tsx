"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, getSlotTime } from "@/lib/utils";
import { Calendar, Clock } from "lucide-react";

interface Assignment {
  id: string;
  slot: string;
  azaanDateTime: string;
  reminderSent: boolean;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await fetch("/api/assignments/list");
        if (response.ok) {
          const data = await response.json();
          setAssignments(data.assignments);
        }
      } catch (error) {
        console.error("Error fetching assignments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const upcomingAssignments = assignments.filter(
    (a) => new Date(a.azaanDateTime) > new Date()
  );

  const pastAssignments = assignments.filter(
    (a) => new Date(a.azaanDateTime) <= new Date()
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-islamic-600 mx-auto mb-4"></div>
          <p>Loading assignments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Assignments</h1>
        <p className="text-gray-600">
          View your scheduled Azaan assignments
        </p>
      </div>

      {/* Upcoming Assignments */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Upcoming Assignments
        </h2>

        {upcomingAssignments.length === 0 ? (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming assignments</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {upcomingAssignments.map((assignment) => {
              const azaanDate = new Date(assignment.azaanDateTime);
              const now = new Date();
              const hoursUntil = Math.floor(
                (azaanDate.getTime() - now.getTime()) / (1000 * 60 * 60)
              );

              return (
                <Card key={assignment.id} className="border-islamic-200 bg-islamic-50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg text-islamic-700">
                          {assignment.slot}
                        </CardTitle>
                        <CardDescription>
                          {formatDateTime(azaanDate)}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-islamic-600">
                          {hoursUntil > 0 ? `${hoursUntil}h away` : "Today"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>
                        {assignment.reminderSent
                          ? "Reminder sent"
                          : "Reminder pending"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Past Assignments */}
      {pastAssignments.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Past Assignments</h2>
          <div className="grid gap-4">
            {pastAssignments.map((assignment) => (
              <Card key={assignment.id} className="opacity-75">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg text-gray-600">
                        {assignment.slot}
                      </CardTitle>
                      <CardDescription>
                        {formatDateTime(new Date(assignment.azaanDateTime))}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">Completed</Badge>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
