import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SkiResort } from "@/lib/types";

function ConditionDots({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <div
          key={i}
          className={`h-2.5 w-2.5 rounded-full ${
            i < rating ? "bg-primary" : "bg-muted"
          }`}
        />
      ))}
    </div>
  );
}

export function ResortCard({ resort, rank }: { resort: SkiResort; rank: number }) {
  const hasImage = resort.imageUrl && resort.imageUrl !== "/placeholder.jpg";

  return (
    <Card className="relative overflow-hidden flex flex-col">
      {hasImage && (
        <div className="relative h-32 w-full">
          <Image
            src={resort.imageUrl}
            alt={resort.name}
            fill
            className="object-cover"
          />
          <div className="absolute top-2 left-2">
            <Badge variant="secondary" className="text-sm font-bold">
              #{rank}
            </Badge>
          </div>
          <div className="absolute top-2 right-2">
            <Badge variant={resort.status === "Open" ? "default" : "destructive"}>
              {resort.status ?? "Unknown"}
            </Badge>
          </div>
        </div>
      )}
      <CardHeader className={hasImage ? "pt-3" : "min-h-[120px]"}>
        <div className="flex items-start justify-between">
          {!hasImage && (
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-sm font-bold">
                #{rank}
              </Badge>
              <div>
                <CardTitle className="text-lg">{resort.name}</CardTitle>
                <CardDescription>{resort.location}</CardDescription>
              </div>
            </div>
          )}
          {hasImage && (
            <div>
              <CardTitle className="text-lg">{resort.name}</CardTitle>
              <CardDescription>{resort.location}</CardDescription>
            </div>
          )}
          {!hasImage && (
            <Badge variant={resort.status === "Open" ? "default" : "destructive"}>
              {resort.status ?? "Unknown"}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4 pb-3 border-b">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold">{resort.temperature ?? 32}°F</span>
            <span className="text-sm text-muted-foreground">{resort.conditions ?? "Unknown"}</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Stat label="24h Snow" value={`${resort.snowfall24h ?? 0}"`} />
          <Stat label="Base Depth" value={`${resort.snowDepth ?? 0}"`} />
          <Stat
            label="Lifts"
            value={`${resort.liftsOpen ?? 0}/${resort.liftsTotal ?? 0}`}
          />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Rating</span>
          <ConditionDots rating={resort.conditionRating ?? 3} />
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}
