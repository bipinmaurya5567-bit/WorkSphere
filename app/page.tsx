import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import Link from "next/link";
import { ArrowRight, MapPin, CheckCircle2 } from "lucide-react";

export default function LandingPage() {
  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar />
      <HeroSection />
      <FeaturesSection />

      {/* How it works */}
      <section
        id="how-it-works"
        style={{
          padding: "6rem 1.5rem",
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "5px 16px",
                borderRadius: 99,
                background: "rgba(20,184,166,0.12)",
                border: "1px solid rgba(20,184,166,0.25)",
                color: "#14b8a6",
                fontSize: "0.78rem",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                marginBottom: "1rem",
              }}
            >
              How It Works
            </div>
            <h2
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              Three steps to your{" "}
              <span className="gradient-text">ideal workspace</span>
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "2rem",
            }}
          >
            {[
              {
                step: "01",
                title: "Sign In",
                desc: "Create your free account using Clerk's secure authentication in seconds.",
                color: "#8b5cf6",
              },
              {
                step: "02",
                title: "Search or Locate",
                desc: "Allow location access or search any city to find workspaces in that area.",
                color: "#14b8a6",
              },
              {
                step: "03",
                title: "Navigate & Work",
                desc: "Select a venue, get real road directions via OSRM, and head straight there.",
                color: "#f59e0b",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="glass glass-hover"
                style={{
                  padding: "2rem",
                  borderRadius: "var(--radius-lg)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "1.25rem",
                    right: "1.25rem",
                    fontSize: "3.5rem",
                    fontWeight: 900,
                    color: `${s.color}10`,
                    lineHeight: 1,
                    userSelect: "none",
                  }}
                >
                  {s.step}
                </div>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: `${s.color}18`,
                    border: `1px solid ${s.color}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1.25rem",
                    fontSize: "1.4rem",
                  }}
                >
                  {s.step === "01" ? "🔐" : s.step === "02" ? "🗺️" : "🚀"}
                </div>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    marginBottom: "0.625rem",
                    color: s.color,
                  }}
                >
                  {s.title}
                </h3>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.65,
                  }}
                >
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: "7rem 1.5rem", textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Background glow */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: 600, height: 400,
          background: "radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ position: "relative", maxWidth: 640, margin: "0 auto" }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 22,
              background: "linear-gradient(135deg, #8b5cf6, #14b8a6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 2rem",
              boxShadow: "0 16px 40px rgba(139,92,246,0.35)",
              animation: "float 4s ease-in-out infinite",
            }}
          >
            <MapPin size={36} color="#fff" />
          </div>

          <h2
            style={{
              fontSize: "clamp(2rem, 5vw, 3.25rem)",
              fontWeight: 900,
              marginBottom: "1.25rem",
              letterSpacing: "-0.02em",
            }}
          >
            Start working from{" "}
            <span className="gradient-text">anywhere</span> today
          </h2>

          <p
            style={{
              fontSize: "1.1rem",
              color: "var(--text-secondary)",
              marginBottom: "2.5rem",
              lineHeight: 1.7,
            }}
          >
            Join WorkSphere and never struggle to find the perfect place to work again.
          </p>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "2rem" }}>
            <Link
              href="/sign-up"
              className="btn-primary"
              style={{
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: "1rem",
                padding: "0.9rem 2.25rem",
              }}
            >
              Get Started — It&apos;s Free
              <ArrowRight size={18} />
            </Link>
          </div>

          <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap" }}>
            {["No credit card required", "Free forever", "Instant access"].map((item) => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.83rem", color: "var(--text-muted)" }}>
                <CheckCircle2 size={14} color="var(--emerald)" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "2rem 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: "linear-gradient(135deg, #8b5cf6, #14b8a6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MapPin size={13} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: "0.9rem" }}>WorkSphere</span>
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          Powered by OpenStreetMap · OSRM · Unsplash · Clerk
        </p>
      </footer>
    </div>
  );
}
