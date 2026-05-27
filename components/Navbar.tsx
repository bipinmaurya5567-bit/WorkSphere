"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useUser, SignOutButton } from "@clerk/nextjs";
import { MapPin, Menu, X, Zap } from "lucide-react";

export default function Navbar() {
  const { user, isSignedIn } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: "0 1.5rem",
        height: "68px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        transition: "all 0.3s ease",
        background: scrolled
          ? "rgba(10,10,15,0.9)"
          : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled
          ? "1px solid rgba(255,255,255,0.06)"
          : "1px solid transparent",
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          textDecoration: "none",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, var(--accent), var(--teal))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 15px rgba(108,99,255,0.6)",
            border: "1px solid rgba(108,99,255,0.3)",
          }}
        >
          <MapPin size={18} color="#fff" />
        </div>
        <span
          style={{
            fontSize: "1.25rem",
            fontWeight: 800,
            background: "linear-gradient(135deg, var(--accent-light), var(--teal))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          WorkSphere
        </span>
      </Link>

      {/* Desktop Nav */}
      <div
        className="desktop-nav"
        style={{ display: "flex", alignItems: "center", gap: "2rem" }}
      >
        <NavLink href="#features">Features</NavLink>
        <NavLink href="#how-it-works">How It Works</NavLink>

        {isSignedIn ? (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Link
              href="/workspace"
              className="btn-primary"
              style={{
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "0.6rem 1.25rem",
                fontSize: "0.875rem",
              }}
            >
              <Zap size={15} />
              Open App
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <img
                src={user?.imageUrl}
                alt={user?.fullName ?? "User"}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: "2px solid var(--accent)",
                }}
              />
              <SignOutButton>
                <button className="btn-ghost" style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}>
                  Sign Out
                </button>
              </SignOutButton>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Link href="/sign-in" className="btn-ghost" style={{ textDecoration: "none", padding: "0.6rem 1.25rem", fontSize: "0.875rem" }}>
              Sign In
            </Link>
            <Link href="/sign-up" className="btn-primary" style={{ textDecoration: "none", padding: "0.6rem 1.25rem", fontSize: "0.875rem" }}>
              Get Started
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        style={{ display: "none", background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer" }}
        className="mobile-menu-btn"
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      style={{
        color: "var(--text-secondary)",
        textDecoration: "none",
        fontSize: "0.9rem",
        fontWeight: 500,
        transition: "color 0.2s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
      onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
    >
      {children}
    </a>
  );
}
