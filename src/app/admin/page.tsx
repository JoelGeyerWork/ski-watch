"use client";

import { useState, useEffect } from "react";
import type { SkiResort } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ResortFormData = {
  id: string;
  name: string;
  location: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  snowDepth: number; // Manual for now
};

const emptyResort: ResortFormData = {
  id: "",
  name: "",
  location: "",
  imageUrl: "/placeholder.jpg",
  latitude: 0,
  longitude: 0,
  snowDepth: 50,
};

export default function AdminPage() {
  const [resorts, setResorts] = useState<SkiResort[]>([]);
  const [form, setForm] = useState<ResortFormData>(emptyResort);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResorts();
  }, []);

  async function fetchResorts() {
    try {
      const res = await fetch("/api/resorts?all=true");
      const data = await res.json();
      setResorts(data);
    } catch (error) {
      console.error("Failed to fetch resorts:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const url = editingId ? `/api/resorts/${editingId}` : "/api/resorts";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setForm(emptyResort);
        setEditingId(null);
        fetchResorts();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to save resort");
      }
    } catch (error) {
      console.error("Failed to save resort:", error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this resort?")) return;

    try {
      const res = await fetch(`/api/resorts/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchResorts();
      }
    } catch (error) {
      console.error("Failed to delete resort:", error);
    }
  }

  function handleEdit(resort: SkiResort) {
    setForm({
      id: resort.id,
      name: resort.name,
      location: resort.location,
      imageUrl: resort.imageUrl,
      latitude: resort.latitude,
      longitude: resort.longitude,
      snowDepth: resort.snowDepth ?? 50,
    });
    setEditingId(resort.id);
  }

  function handleCancel() {
    setForm(emptyResort);
    setEditingId(null);
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Resort Admin</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{editingId ? "Edit Resort" : "Add New Resort"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">ID</label>
                  <Input
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="unique-id"
                    disabled={!!editingId}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Name</label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Resort Name"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Location</label>
                  <Input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="City, State"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Image URL</label>
                  <Input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="/placeholder.jpg"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Latitude</label>
                  <Input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
                    placeholder="39.6403"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Longitude</label>
                  <Input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
                    placeholder="-106.3742"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Snow Depth (inches)</label>
                  <Input
                    type="number"
                    value={form.snowDepth}
                    onChange={(e) => setForm({ ...form, snowDepth: Number(e.target.value) })}
                    min={0}
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Lift status, snowfall, and ratings are fetched automatically from Liftie and Open-Meteo APIs.
              </p>
              <div className="flex gap-2">
                <Button type="submit">{editingId ? "Update" : "Add"} Resort</Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Existing Resorts</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : resorts.length === 0 ? (
              <p className="text-muted-foreground">No resorts yet. Add one above.</p>
            ) : (
              <div className="space-y-2">
                {resorts.map((resort) => (
                  <div
                    key={resort.id}
                    className="flex items-center justify-between p-3 border rounded-md"
                  >
                    <div>
                      <p className="font-medium">{resort.name}</p>
                      <p className="text-sm text-muted-foreground">{resort.location}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(resort)}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
                        onClick={() => handleDelete(resort.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
