"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Zap, Shield, Globe } from "lucide-react";

export default function HeroSection() {
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!orbRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      orbRef.current.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        padding: "8rem 1.5rem 4rem",
        textAlign: "center",
      }}
    >
      {/* Animated background orbs */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <div
          ref={orbRef}
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 600,
            height: 600,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
            filter: "blur(40px)",
            transition: "transform 0.15s ease-out",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "20%",
            width: 300,
            height: 300,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(20,184,166,0.12) 0%, transparent 70%)",
            filter: "blur(30px)",
            animation: "float 6s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "20%",
            right: "15%",
            width: 250,
            height: 250,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(244,63,94,0.1) 0%, transparent 70%)",
            filter: "blur(30px)",
            animation: "float 8s ease-in-out infinite reverse",
          }}
        />

        {/* Grid lines */}
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.04 }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#8b5cf6" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, maxWidth: 800 }}>
        {/* Badge */}
        <div
          className="animate-fade-in-up glass"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 18px",
            borderRadius: "99px",
            marginBottom: "2rem",
            fontSize: "0.8rem",
            color: "var(--accent-light)",
            fontWeight: 600,
          }}
        >
          <Zap size={13} />
          AI-Powered Workspace Discovery
          <span
            style={{
              display: "inline-block",
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--teal)",
              boxShadow: "0 0 8px var(--teal)",
              animation: "pulse-glow 1.5s ease-in-out infinite",
            }}
          />
        </div>

        {/* Heading */}
        <h1
          className="animate-fade-in-up delay-100"
          style={{
            fontSize: "clamp(2.5rem, 7vw, 5rem)",
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: "1.5rem",
            letterSpacing: "-0.02em",
          }}
        >
          Find Your{" "}
          <span className="gradient-text">Perfect</span>
          <br />
          Workspace
        </h1>

        <p
          className="animate-fade-in-up delay-200"
          style={{
            fontSize: "clamp(1rem, 2.5vw, 1.25rem)",
            color: "var(--text-secondary)",
            maxWidth: 580,
            margin: "0 auto 2.5rem",
            lineHeight: 1.7,
          }}
        >
          Discover cafes, libraries, and coworking spaces near you with real-time
          mapping, turn-by-turn routing, and intelligent filtering.
        </p>

        {/* CTA Buttons */}
        <div
          className="animate-fade-in-up delay-300"
          style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}
        >
          <Link
            href="/sign-up"
            className="btn-primary"
            style={{
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "1rem",
              padding: "0.9rem 2rem",
            }}
          >
            Start Exploring
            <ArrowRight size={18} />
          </Link>
          <Link
            href="/sign-in"
            className="btn-ghost"
            style={{ textDecoration: "none", fontSize: "1rem", padding: "0.9rem 2rem" }}
          >
            Sign In
          </Link>
        </div>

        {/* Stats */}
        <div
          className="animate-fade-in-up delay-400"
          style={{
            display: "flex",
            gap: "3rem",
            justifyContent: "center",
            marginTop: "4rem",
            flexWrap: "wrap",
          }}
        >
          {[
            { value: "10M+", label: "Venues Worldwide" },
            { value: "Real-time", label: "Live Mapping" },
            { value: "OSRM", label: "Road Routing" },
          ].map((stat) => (
            <div key={stat.label} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  background: "linear-gradient(135deg, #a78bfa, #14b8a6)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 4 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating icons */}
      <div
        className="animate-float"
        style={{
          position: "absolute",
          top: "25%",
          left: "8%",
          width: 52,
          height: 52,
          borderRadius: 14,
          background: "rgba(139,92,246,0.15)",
          border: "1px solid rgba(139,92,246,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(10px)",
        }}
      >
        <MapPin size={22} color="#8b5cf6" />
      </div>

      <div
        className="animate-float delay-300"
        style={{
          position: "absolute",
          top: "35%",
          right: "8%",
          width: 52,
          height: 52,
          borderRadius: 14,
          background: "rgba(20,184,166,0.15)",
          border: "1px solid rgba(20,184,166,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(10px)",
        }}
      >
        <Globe size={22} color="#14b8a6" />
      </div>

      <div
        className="animate-float delay-500"
        style={{
          position: "absolute",
          bottom: "30%",
          left: "12%",
          width: 52,
          height: 52,
          borderRadius: 14,
          background: "rgba(244,63,94,0.12)",
          border: "1px solid rgba(244,63,94,0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(10px)",
        }}
      >
        <Shield size={22} color="#f43f5e" />
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: "absolute",
          bottom: "2.5rem",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          color: "var(--text-muted)",
          fontSize: "0.75rem",
        }}
      >
        <div
          style={{
            width: 22,
            height: 36,
            border: "2px solid rgba(255,255,255,0.15)",
            borderRadius: 11,
            display: "flex",
            justifyContent: "center",
            paddingTop: 6,
          }}
        >
          <div
            style={{
              width: 4,
              height: 8,
              background: "var(--accent)",
              borderRadius: 2,
              animation: "float 1.5s ease-in-out infinite",
            }}
          />
        </div>
        Scroll to explore
      </div>
    </section>
  );
}
