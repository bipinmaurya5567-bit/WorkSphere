"use client";
import { Search, Loader2, MapPin } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface SearchBarProps {
  onSearch: (query: string, coords?: [number, number]) => void;
  loading?: boolean;
  initialValue?: string;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

export default function SearchBar({ onSearch, loading, initialValue = "" }: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [suggesting, setSuggesting] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const fetchSuggestions = async (q: string) => {
    if (q.length < 3) { setSuggestions([]); return; }
    setSuggesting(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`,
        { headers: { "Accept-Language": "en" } }
      );
      const data: NominatimResult[] = await res.json();
      setSuggestions(data);
    } catch {
      setSuggestions([]);
    } finally {
      setSuggesting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 350);
  };

  const handleSelect = (result: NominatimResult) => {
    setQuery(result.display_name.split(",")[0]);
    setSuggestions([]);
    onSearch(result.display_name, [parseFloat(result.lat), parseFloat(result.lon)]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSuggestions([]);
      onSearch(query);
    }
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <form onSubmit={handleSubmit} style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            left: "1rem",
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-muted)",
            pointerEvents: "none",
          }}
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin-slow" />
          ) : (
            <Search size={18} />
          )}
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="Search city, neighborhood, or place…"
          value={query}
          onChange={handleChange}
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button
            type="submit"
            style={{
              position: "absolute",
              right: "0.75rem",
              top: "50%",
              transform: "translateY(-50%)",
              background: "var(--accent)",
              border: "none",
              borderRadius: 8,
              padding: "5px 14px",
              color: "#fff",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            Go
          </button>
        )}
      </form>

      {/* Suggestions dropdown */}
      {suggestions.length > 0 && (
        <div
          className="glass"
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            zIndex: 9999,
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          }}
        >
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSelect(s)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "0.7rem 1rem",
                background: "transparent",
                border: "none",
                borderBottom:
                  i < suggestions.length - 1 ? "1px solid var(--border)" : "none",
                color: "var(--text-primary)",
                cursor: "pointer",
                textAlign: "left",
                fontSize: "0.875rem",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background =
                  "rgba(139,92,246,0.08)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "transparent")
              }
            >
              <MapPin size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {s.display_name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
