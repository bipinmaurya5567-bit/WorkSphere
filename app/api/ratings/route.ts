import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { mockDb } from "@/lib/mockDb";

// GET: Retrieve ratings for a specific venue or all user ratings
export async function GET(req: Request) {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";
    const { searchParams } = new URL(req.url);
    const venueId = searchParams.get("venueId");

    if (isSupabaseConfigured() && supabaseAdmin) {
      let query = supabaseAdmin.from("ratings").select("*");
      if (venueId) {
        query = query.eq("venue_id", venueId);
      } else {
        query = query.eq("user_id", userId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return NextResponse.json(data || []);
    } else {
      // In-memory fallback
      if (venueId) {
        const venueRatings = mockDb.ratings.filter((r) => r.venue_id === venueId);
        return NextResponse.json(venueRatings);
      } else {
        const userRatings = mockDb.ratings.filter((r) => r.user_id === userId);
        return NextResponse.json(userRatings);
      }
    }
  } catch (error: any) {
    console.error("Ratings GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Add or Update personal venue rating
export async function POST(req: Request) {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";
    const body = await req.json();
    const { venueId, rating, comment } = body;

    if (!venueId || rating === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("ratings")
        .upsert(
          {
            user_id: userId,
            venue_id: venueId,
            rating,
            comment,
            created_at: new Date().toISOString(),
          },
          { onConflict: "user_id,venue_id" }
        )
        .select()
        .single();

      if (error) throw error;
      return NextResponse.json(data);
    } else {
      // In-memory fallback
      const existingIndex = mockDb.ratings.findIndex(
        (r) => r.user_id === userId && r.venue_id === venueId
      );

      const newRating = {
        id: existingIndex > -1 ? mockDb.ratings[existingIndex].id : `rat_${Date.now()}`,
        user_id: userId,
        venue_id: venueId,
        rating,
        comment,
        created_at: new Date().toISOString(),
      };

      if (existingIndex > -1) {
        mockDb.ratings[existingIndex] = newRating;
      } else {
        mockDb.ratings.push(newRating);
      }

      return NextResponse.json(newRating);
    }
  } catch (error: any) {
    console.error("Ratings POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
