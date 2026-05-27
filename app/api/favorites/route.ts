import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { mockDb } from "@/lib/mockDb";

// GET: Retrieve all favorites for active user
export async function GET() {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("favorites")
        .select("*")
        .eq("user_id", userId);

      if (error) throw error;
      return NextResponse.json(data || []);
    } else {
      // In-memory fallback
      const userFavs = mockDb.favorites.filter((f) => f.user_id === userId);
      return NextResponse.json(userFavs);
    }
  } catch (error: any) {
    console.error("Favorites GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Add or Toggle favorite status
export async function POST(req: Request) {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";
    const body = await req.json();
    const { venueId, name, category, address, lat, lng } = body;

    if (!venueId || !name || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      // Check if already favorited
      const { data: existing } = await supabaseAdmin
        .from("favorites")
        .select("id")
        .eq("user_id", userId)
        .eq("venue_id", venueId)
        .single();

      if (existing) {
        // Toggle behavior: Delete if it already exists
        const { error } = await supabaseAdmin
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("venue_id", venueId);

        if (error) throw error;
        return NextResponse.json({ status: "removed", venueId });
      } else {
        // Insert new favorite
        const { data, error } = await supabaseAdmin
          .from("favorites")
          .insert({
            user_id: userId,
            venue_id: venueId,
            name,
            category,
            address,
            lat,
            lng,
          })
          .select()
          .single();

        if (error) throw error;
        return NextResponse.json({ status: "added", data });
      }
    } else {
      // In-memory fallback toggle
      const existingIndex = mockDb.favorites.findIndex(
        (f) => f.user_id === userId && f.venue_id === venueId
      );

      if (existingIndex > -1) {
        mockDb.favorites.splice(existingIndex, 1);
        return NextResponse.json({ status: "removed", venueId });
      } else {
        const newFav = {
          id: `fav_${Date.now()}`,
          user_id: userId,
          venue_id: venueId,
          name,
          category,
          address,
          lat,
          lng,
          created_at: new Date().toISOString(),
        };
        mockDb.favorites.push(newFav);
        return NextResponse.json({ status: "added", data: newFav });
      }
    }
  } catch (error: any) {
    console.error("Favorites POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
