import { ResortCard } from "@/components/resort-card";
import type { SkiResort } from "@/lib/types";

type ResortCategories = {
  topRated: SkiResort[];
  mostSnowy: SkiResort[];
  worst: SkiResort[];
};

async function getResorts(): Promise<ResortCategories | null> {
  try {
    const res = await fetch("http://localhost:3000/api/resorts", {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

function ResortRow({
  title,
  subtitle,
  resorts,
}: {
  title: string;
  subtitle: string;
  resorts: SkiResort[];
}) {
  return (
    <section className="mb-12">
      <div className="mb-4">
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>
      <div className="grid grid-cols-5 gap-6">
        {resorts.map((resort, index) => (
          <ResortCard key={resort.id} resort={resort} rank={index + 1} />
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const data = await getResorts();

  return (
    <div className="min-h-screen bg-background">
      <header>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold tracking-tight">Ski Watch</h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Find your perfect powder day. Real-time conditions for 50+ resorts worldwide.
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        {!data ? (
          <p className="text-center text-muted-foreground">
            No resorts found. Add some in the{" "}
            <a href="/admin" className="underline">
              admin page
            </a>
            .
          </p>
        ) : (
          <>
            <ResortRow
              title="Top Rated"
              subtitle="Best overall conditions right now"
              resorts={data.topRated}
            />
            <ResortRow
              title="Most Snow"
              subtitle="Deepest base + recent snowfall"
              resorts={data.mostSnowy}
            />
            <ResortRow
              title="Worst Conditions"
              subtitle="Might want to skip these today"
              resorts={data.worst}
            />
          </>
        )}
      </main>
    </div>
  );
}
