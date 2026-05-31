"use client";

import { useState } from "react";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Users, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

const PRESET_COLORS = [
  "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6b7280"
];

export function CrewPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [newCrewName, setNewCrewName] = useState("");
  const [selectedColor, setSelectedColor] = useState("#22c55e");

  const utils = api.useUtils();
  const crews = api.crew.list.useQuery();
  const createCrew = api.crew.create.useMutation({
    onSuccess: () => {
      toast.success("Crew created");
      setCreateOpen(false);
      setNewCrewName("");
      crews.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteCrew = api.crew.delete.useMutation({
    onSuccess: () => {
      toast.success("Crew deleted");
      crews.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createCrew.mutate({ name: newCrewName, color: selectedColor });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Crews</h1>
          <p className="text-muted-foreground">Manage your landscaping teams</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Add Crew</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Crew</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="name">Crew Name</Label>
                <Input
                  id="name"
                  value={newCrewName}
                  onChange={(e) => setNewCrewName(e.target.value)}
                  placeholder="e.g., Alpha Team"
                  required
                />
              </div>
              <div>
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 ${selectedColor === color ? "border-black" : "border-transparent"}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
              </div>
              <Button type="submit" disabled={createCrew.isPending} className="w-full">
                {createCrew.isPending ? "Creating..." : "Create Crew"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {crews.data?.map((crew) => (
          <Card key={crew.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: crew.color + "20" }}
                  >
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: crew.color }}
                    />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{crew.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {crew.members.length} members · {crew._count.jobs} active jobs
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => deleteCrew.mutate({ id: crew.id })}
                  disabled={deleteCrew.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {crew.members.map((member) => (
                  <Badge key={member.id} variant="secondary" className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {member.name}
                    {member.isLead && <span className="text-xs text-primary ml-1">(Lead)</span>}
                  </Badge>
                ))}
                {crew.members.length === 0 && (
                  <span className="text-sm text-muted-foreground">No members yet</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
