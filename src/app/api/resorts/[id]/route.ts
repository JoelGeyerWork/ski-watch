import { NextResponse } from "next/server";
import { getResortsCollection } from "@/lib/mongodb";
import type { SkiResort } from "@/lib/types";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const collection = await getResortsCollection();
    const resort = await collection.findOne({ id });

    if (!resort) {
      return NextResponse.json({ error: "Resort not found" }, { status: 404 });
    }

    return NextResponse.json(resort);
  } catch (error) {
    console.error("Failed to fetch resort:", error);
    return NextResponse.json(
      { error: "Failed to fetch resort" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body: Partial<SkiResort> = await request.json();
    const collection = await getResortsCollection();

    const result = await collection.updateOne({ id }, { $set: body });

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Resort not found" }, { status: 404 });
    }

    const updated = await collection.findOne({ id });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update resort:", error);
    return NextResponse.json(
      { error: "Failed to update resort" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const collection = await getResortsCollection();
    const result = await collection.deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Resort not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete resort:", error);
    return NextResponse.json(
      { error: "Failed to delete resort" },
      { status: 500 }
    );
  }
}
