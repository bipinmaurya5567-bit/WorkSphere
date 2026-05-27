// In-memory data store for server fallback when Supabase is not configured.
// This allows the app to be fully interactive even without a database.

export interface Favorite {
  id: string;
  user_id: string;
  venue_id: string;
  name: string;
  category: string;
  address?: string;
  lat: number;
  lng: number;
  created_at: string;
}

export interface HistoryItem {
  id: string;
  user_id: string;
  query: string;
  lat: number;
  lng: number;
  created_at: string;
}

export interface Rating {
  id: string;
  user_id: string;
  venue_id: string;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface Preference {
  user_id: string;
  default_radius: number;
  default_filters: string[];
  updated_at: string;
}

class MockDatabase {
  public favorites: Favorite[] = [];
  public history: HistoryItem[] = [];
  public ratings: Rating[] = [];
  public preferences: Record<string, Preference> = {};

  constructor() {
    // Populate some default history/saves for demo purposes
    const now = new Date().toISOString();
    
    // Add some default records for standard user mock
    const mockUserId = "user_mock_123";
    this.favorites = [
      {
        id: "fav_1",
        user_id: mockUserId,
        venue_id: "node_1001",
        name: "Chaayos",
        category: "cafe",
        address: "Koramangala, Bangalore",
        lat: 12.9352,
        lng: 77.6244,
        created_at: now,
      },
      {
        id: "fav_2",
        user_id: mockUserId,
        venue_id: "node_1002",
        name: "Central District Library",
        category: "library",
        address: "Indiranagar, Bangalore",
        lat: 12.9716,
        lng: 77.6412,
        created_at: now,
      }
    ];

    this.history = [
      {
        id: "hist_1",
        user_id: mockUserId,
        query: "quiet workspace Koramangala",
        lat: 12.9352,
        lng: 77.6244,
        created_at: now,
      },
      {
        id: "hist_2",
        user_id: mockUserId,
        query: "study library Indiranagar",
        lat: 12.9716,
        lng: 77.6412,
        created_at: now,
      }
    ];

    this.ratings = [
      {
        id: "rat_1",
        user_id: mockUserId,
        venue_id: "node_1001",
        rating: 5,
        comment: "Excellent coffee and high-speed wlan!",
        created_at: now,
      }
    ];

    this.preferences[mockUserId] = {
      user_id: mockUserId,
      default_radius: 2000,
      default_filters: ["cafe", "library", "coworking"],
      updated_at: now,
    };
  }
}

// Single instance persisted in memory for dev hot reloading
const globalForMockDb = global as unknown as { mockDb: MockDatabase };
export const mockDb = globalForMockDb.mockDb || new MockDatabase();
if (process.env.NODE_ENV !== "production") globalForMockDb.mockDb = mockDb;
