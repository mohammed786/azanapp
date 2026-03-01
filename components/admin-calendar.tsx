"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Assignment {
  id: string;
  slot: string;
  azaanDateTime: string;
  user: {
    name: string;
    jamaatId: string;
  };
}

interface ApprovedUser {
  id: string;
  preferredSlot: string;
  userId: string;
  user: {
    id: string;
    name: string;
    jamaatId: string;
  };
}

interface CalendarData {
  assignments: Assignment[];
  approvedUsers: ApprovedUser[];
  month: number;
  year: number;
}

export function AdminCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>("Fajr");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    fetchCalendarData();
  }, [currentDate]);

  const fetchCalendarData = async () => {
    try {
      const response = await fetch(
        `/api/admin/calendar?year=${currentDate.getFullYear()}&month=${currentDate.getMonth() + 1}`
      );
      if (response.ok) {
        const data = await response.json();
        setCalendarData(data);
      }
    } catch (error) {
      console.error("Error fetching calendar:", error);
      toast.error("Failed to load calendar");
    } finally {
      setIsLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getAssignmentsForDate = (day: number, slot: string) => {
    if (!calendarData) return [];
    const dateStr = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    )
      .toISOString()
      .split("T")[0];

    return calendarData.assignments.filter((a) => {
      const assignDate = new Date(a.azaanDateTime).toISOString().split("T")[0];
      return assignDate === dateStr && a.slot === slot;
    });
  };

  const handleAssign = async () => {
    if (!selectedDate || !selectedUserId) {
      toast.error("Please select a user");
      return;
    }

    setIsAssigning(true);
    try {
      const approvedApp = calendarData?.approvedUsers.find(
        (u) => u.userId === selectedUserId
      );

      if (!approvedApp) {
        toast.error("User not found");
        return;
      }

      const azaanDateTime = new Date(selectedDate);
      const slotHours: Record<string, number> = {
        Fajr: 5,
        Zuhr: 12,
        Maghrib: 18,
      };
      azaanDateTime.setHours(slotHours[selectedSlot] || 12, 0, 0, 0);

      const response = await fetch("/api/admin/assignments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: approvedApp.id,
          azaanDateTime: azaanDateTime.toISOString(),
        }),
      });

      if (response.ok) {
        toast.success("Assignment created!");
        setSelectedDate(null);
        setSelectedUserId("");
        fetchCalendarData();
      } else {
        toast.error("Failed to create assignment");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-islamic-600 mx-auto mb-4"></div>
          <p>Loading calendar...</p>
        </div>
      </div>
    );
  }

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days: (number | null)[] = [];

  // Empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const year = currentDate.getFullYear();

  return (
    <div className="space-y-6">
      {/* Month Navigation */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                {monthName} {year}
              </CardTitle>
              <CardDescription>Manage Azaan assignments</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentDate(
                    new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
                  )
                }
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentDate(
                    new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
                  )
                }
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Calendar Grid */}
      <div className="space-y-4">
        {["Fajr", "Zuhr", "Maghrib"].map((slot) => (
          <Card key={slot}>
            <CardHeader>
              <CardTitle className="text-lg">{slot}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                    {day}
                  </div>
                ))}
                {days.map((day, idx) => {
                  const assignments = day ? getAssignmentsForDate(day, slot) : [];
                  const isAssigned = assignments.length > 0;

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        if (day && !isAssigned) {
                          setSelectedDate(
                            new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
                          );
                          setSelectedSlot(slot);
                        }
                      }}
                      className={`aspect-square rounded-lg border p-2 text-xs font-medium transition-colors ${
                        day === null
                          ? "bg-gray-50 border-gray-200"
                          : isAssigned
                          ? "bg-islamic-100 border-islamic-300 cursor-default"
                          : "bg-white border-gray-200 hover:bg-gray-50 cursor-pointer"
                      }`}
                    >
                      {day && (
                        <div>
                          <div className="font-semibold">{day}</div>
                          {isAssigned && (
                            <div className="text-xs text-islamic-700 mt-1">
                              {assignments[0].user.name.split(" ")[0]}
                            </div>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Assignment Dialog */}
      <Dialog open={!!selectedDate} onOpenChange={() => setSelectedDate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Azaan</DialogTitle>
            <DialogDescription>
              {selectedDate?.toLocaleDateString()} • {selectedSlot}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Select User</label>
              <Select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                disabled={isAssigning}
              >
                <option value="">Choose a user...</option>
                {calendarData?.approvedUsers
                  .filter((u) => u.preferredSlot === selectedSlot)
                  .map((user) => (
                    <option key={user.id} value={user.userId}>
                      {user.user.name} ({user.user.jamaatId})
                    </option>
                  ))}
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedDate(null)}
              disabled={isAssigning}
            >
              Cancel
            </Button>
            <Button onClick={handleAssign} disabled={isAssigning || !selectedUserId}>
              {isAssigning ? "Assigning..." : "Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
