"use client";

import { AdminCalendar } from "@/components/admin-calendar";

export default function AdminCalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Calendar Management</h1>
        <p className="text-gray-600">
          View and manage Azaan assignments by date and prayer slot
        </p>
      </div>

      <AdminCalendar />
    </div>
  );
}
