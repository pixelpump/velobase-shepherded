"use client";

import { useState } from "react";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, MapPin, Clock, Trash2, Briefcase } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  SCHEDULED: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-100 text-gray-800",
};

export function JobPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [newJob, setNewJob] = useState({
    title: "",
    description: "",
    customerId: "",
    propertyId: "",
    crewId: "",
    estimatedHours: "",
  });

  const utils = api.useUtils();
  const jobs = api.job.list.useQuery();
  const customers = api.customer.list.useQuery();
  const crews = api.crew.list.useQuery();

  const selectedCustomer = customers.data?.find(c => c.id === newJob.customerId);

  const createJob = api.job.create.useMutation({
    onSuccess: () => {
      toast.success("Job created");
      setCreateOpen(false);
      setNewJob({ title: "", description: "", customerId: "", propertyId: "", crewId: "", estimatedHours: "" });
      jobs.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteJob = api.job.delete.useMutation({
    onSuccess: () => {
      toast.success("Job deleted");
      jobs.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createJob.mutate({
      ...newJob,
      customerId: newJob.customerId,
      propertyId: newJob.propertyId,
      crewId: newJob.crewId || undefined,
      estimatedHours: newJob.estimatedHours ? parseFloat(newJob.estimatedHours) : undefined,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Jobs</h1>
          <p className="text-muted-foreground">Track landscaping work orders</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> New Job</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Job</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  placeholder="e.g., Lawn maintenance"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  placeholder="Scope of work"
                />
              </div>
              <div>
                <Label>Customer *</Label>
                <Select value={newJob.customerId} onValueChange={(v) => setNewJob({ ...newJob, customerId: v, propertyId: "" })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.data?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Property *</Label>
                <Select value={newJob.propertyId} onValueChange={(v) => setNewJob({ ...newJob, propertyId: v })} disabled={!newJob.customerId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select property" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedCustomer?.properties.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.name} - {p.address}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Crew (Optional)</Label>
                  <Select value={newJob.crewId} onValueChange={(v) => setNewJob({ ...newJob, crewId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Assign crew" />
                    </SelectTrigger>
                    <SelectContent>
                      {crews.data?.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="hours">Est. Hours</Label>
                  <Input
                    id="hours"
                    type="number"
                    step="0.5"
                    value={newJob.estimatedHours}
                    onChange={(e) => setNewJob({ ...newJob, estimatedHours: e.target.value })}
                    placeholder="2.5"
                  />
                </div>
              </div>
              <Button type="submit" disabled={createJob.isPending} className="w-full">
                {createJob.isPending ? "Creating..." : "Create Job"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {jobs.data?.map((job) => (
          <Card key={job.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{job.title}</CardTitle>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.customer.name}
                      </span>
                      {job.crew && (
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: job.crew.color }} />
                          {job.crew.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={STATUS_COLORS[job.status]}>{job.status}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => deleteJob.mutate({ id: job.id })}
                    disabled={deleteJob.isPending || job.status === "IN_PROGRESS"}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{job.description || "No description"}</p>
              {job.estimatedHours && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                  <Clock className="w-3 h-3" /> Est: {job.estimatedHours} hrs
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
