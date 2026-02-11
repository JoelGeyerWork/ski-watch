import { NextResponse } from "next/server";
import { getRatingsCollection } from "@/lib/mongodb";

export async function DELETE() {
  try {
    const collection = await getRatingsCollection();
    const result = await collection.deleteMany({});
    return NextResponse.json({
      message: "Cache cleared",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Failed to clear cache:", error);
    return NextResponse.json(
      { error: "Failed to clear cache" },
      { status: 500 }
    );
  }
}
