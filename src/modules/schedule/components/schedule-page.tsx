"use client";

import { useState } from "react";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock, MapPin } from "lucide-react";
import { toast } from "sonner";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getWeekStart(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function SchedulePage() {
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [createOpen, setCreateOpen] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    crewId: "",
    jobId: "",
    date: new Date().toISOString().split("T")[0],
    startTime: "08:00",
    endTime: "10:00",
  });

  const utils = api.useUtils();
  const schedule = api.schedule.getWeekly.useQuery({ weekStart });
  const crews = api.crew.list.useQuery();
  const jobs = api.job.list.useQuery({ status: "PENDING" });

  const createSchedule = api.schedule.create.useMutation({
    onSuccess: () => {
      toast.success("Job scheduled");
      setCreateOpen(false);
      schedule.refetch();
      jobs.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const date = new Date(newSchedule.date);
    const [startH, startM] = newSchedule.startTime.split(":").map(Number);
    const [endH, endM] = newSchedule.endTime.split(":").map(Number);
    const startTime = new Date(date);
    startTime.setHours(startH, startM);
    const endTime = new Date(date);
    endTime.setHours(endH, endM);

    createSchedule.mutate({
      crewId: newSchedule.crewId,
      jobId: newSchedule.jobId,
      date,
      startTime,
      endTime,
    });
  }

  function previousWeek() {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  }

  function nextWeek() {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Schedule</h1>
          <p className="text-muted-foreground">
            {formatDate(weekStart)} - {formatDate(weekEnd)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={previousWeek}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextWeek}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Schedule Job</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Schedule a Job</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Job *</label>
                  <Select value={newSchedule.jobId} onValueChange={(v) => setNewSchedule({ ...newSchedule, jobId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pending job" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobs.data?.map((j) => (
                        <SelectItem key={j.id} value={j.id}>{j.title} - {j.customer.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Crew *</label>
                  <Select value={newSchedule.crewId} onValueChange={(v) => setNewSchedule({ ...newSchedule, crewId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select crew" />
                    </SelectTrigger>
                    <SelectContent>
                      {crews.data?.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                            {c.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium">Date</label>
                    <input
                      type="date"
                      className="w-full h-9 px-3 rounded-md border"
                      value={newSchedule.date}
                      onChange={(e) => setNewSchedule({ ...newSchedule, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Start</label>
                    <input
                      type="time"
                      className="w-full h-9 px-3 rounded-md border"
                      value={newSchedule.startTime}
                      onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">End</label>
                    <input
                      type="time"
                      className="w-full h-9 px-3 rounded-md border"
                      value={newSchedule.endTime}
                      onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                    />
                  </div>
                </div>
                <Button type="submit" disabled={createSchedule.isPending} className="w-full">
                  {createSchedule.isPending ? "Scheduling..." : "Schedule Job"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, i) => (
          <div key={i} className="text-center">
            <div className="text-sm font-medium text-muted-foreground">{DAYS[i]}</div>
            <div className="text-lg font-semibold">{day.getDate()}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, i) => {
          const daySchedules = schedule.data?.filter(
            (s) => new Date(s.date).toDateString() === day.toDateString()
          ) || [];

          return (
            <div key={i} className="min-h-[200px] border rounded-lg p-2 space-y-2">
              {daySchedules.length === 0 && (
                <div className="text-xs text-muted-foreground text-center py-4">No jobs</div>
              )}
              {daySchedules.map((s) => (
                <Card key={s.id} className="overflow-hidden">
                  <div className="h-1" style={{ backgroundColor: s.crew.color }} />
                  <CardContent className="p-2 space-y-1">
                    <div className="font-medium text-sm truncate">{s.job.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(s.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      {s.endTime && ` - ${new Date(s.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {s.job.customer.name}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
