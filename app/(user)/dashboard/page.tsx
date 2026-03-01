"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, getSlotTime } from "@/lib/utils";
import { Calendar, FileText, CheckCircle } from "lucide-react";

interface Assignment {
  id: string;
  slot: string;
  azaanDateTime: string;
  application: {
    preferredSlot: string;
  };
}

interface Application {
  id: string;
  preferredSlot: string;
  status: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignRes, appRes] = await Promise.all([
          fetch("/api/assignments/list"),
          fetch("/api/applications/list"),
        ]);

        if (assignRes.ok) {
          const data = await assignRes.json();
          setAssignments(data.assignments);
        }

        if (appRes.ok) {
          const data = await appRes.json();
          setApplications(data.applications);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const upcomingAssignments = assignments
    .filter((a) => new Date(a.azaanDateTime) > new Date())
    .slice(0, 3);

  const pendingApplications = applications.filter((a) => a.status === "pending");
  const approvedApplications = applications.filter((a) => a.status === "approved");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-islamic-600 mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-islamic-600 to-islamic-700 text-white rounded-lg p-8">
        <h2 className="text-3xl font-bold mb-2">Welcome to Azaan System</h2>
        <p className="text-islamic-100">Manage your Azaan applications and assignments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{applications.length}</div>
            <p className="text-xs text-gray-500 mt-1">
              {pendingApplications.length} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Approved Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-islamic-600">
              {approvedApplications.length}
            </div>
            <p className="text-xs text-gray-500 mt-1">Ready for assignment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Upcoming Assignments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-islamic-600">
              {upcomingAssignments.length}
            </div>
            <p className="text-xs text-gray-500 mt-1">Next 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Assignments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Upcoming Assignments
          </CardTitle>
          <CardDescription>Your next scheduled Azaan slots</CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingAssignments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between p-4 bg-islamic-50 rounded-lg border border-islamic-200"
                >
                  <div>
                    <p className="font-semibold text-islamic-700">
                      {assignment.slot}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatDateTime(new Date(assignment.azaanDateTime))}
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-islamic-600" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No upcoming assignments. Apply for Azaan to get started!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Applications
            </CardTitle>
            <CardDescription>
              {applications.length} total applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/applications">
              <Button className="w-full">View All Applications</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Apply for Azaan
            </CardTitle>
            <CardDescription>Submit a new application</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/apply">
              <Button className="w-full">New Application</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
