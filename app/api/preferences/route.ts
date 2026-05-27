import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { mockDb } from "@/lib/mockDb";

// GET: Retrieve default preferences for active user
export async function GET() {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("user_preferences")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (error && error.code !== "PGRST116") { // Ignore PGRST116 (No rows found)
        throw error;
      }
      return NextResponse.json(data || {
        default_radius: 2000,
        default_filters: ["cafe", "library", "coworking"],
      });
    } else {
      // In-memory fallback
      const pref = mockDb.preferences[userId] || {
        user_id: userId,
        default_radius: 2000,
        default_filters: ["cafe", "library", "coworking"],
        updated_at: new Date().toISOString(),
      };
      return NextResponse.json(pref);
    }
  } catch (error: any) {
    console.error("Preferences GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Save or Update user preferences
export async function POST(req: Request) {
  try {
    const authSession = await auth();
    const userId = authSession.userId || "user_mock_123";
    const body = await req.json();
    const { defaultRadius, defaultFilters } = body;

    if (!defaultRadius || !defaultFilters) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("user_preferences")
        .upsert({
          user_id: userId,
          default_radius: defaultRadius,
          default_filters: defaultFilters,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return NextResponse.json(data);
    } else {
      // In-memory fallback
      const updatedPref = {
        user_id: userId,
        default_radius: defaultRadius,
        default_filters: defaultFilters,
        updated_at: new Date().toISOString(),
      };
      mockDb.preferences[userId] = updatedPref;
      return NextResponse.json(updatedPref);
    }
  } catch (error: any) {
    console.error("Preferences POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
