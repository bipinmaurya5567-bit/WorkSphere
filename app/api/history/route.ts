import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { mockDb } from "@/lib/mockDb";

// GET: Retrieve search history for active user
export async function GET() {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("search_history")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      return NextResponse.json(data || []);
    } else {
      // In-memory fallback
      const userHistory = mockDb.history
        .filter((h) => h.user_id === userId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 10);
      return NextResponse.json(userHistory);
    }
  } catch (error: any) {
    console.error("History GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Add new search history record
export async function POST(req: Request) {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";
    const body = await req.json();
    const { query, lat, lng } = body;

    if (!query) {
      return NextResponse.json({ error: "Missing query" }, { status: 400 });
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("search_history")
        .insert({
          user_id: userId,
          query,
          lat: lat ?? 0,
          lng: lng ?? 0,
        })
        .select()
        .single();

      if (error) throw error;
      return NextResponse.json(data);
    } else {
      // In-memory fallback
      const newHistoryItem = {
        id: `hist_${Date.now()}`,
        user_id: userId,
        query,
        lat: lat ?? 0,
        lng: lng ?? 0,
        created_at: new Date().toISOString(),
      };
      mockDb.history.unshift(newHistoryItem); // Add to front
      return NextResponse.json(newHistoryItem);
    }
  } catch (error: any) {
    console.error("History POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
