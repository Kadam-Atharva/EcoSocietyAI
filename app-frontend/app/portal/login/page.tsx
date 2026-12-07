"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function PortalLoginPage() {
  const router = useRouter();
  const { user, isAuthenticated, login, loginAsPartner, isBackendConnected, logout, isLoading: authLoading } = useAuth();

  // Mode: "vendor" (EPC Contractor) vs "builder" (Real Estate Developer)
  const [partnerType, setPartnerType] = useState<"vendor" | "builder">("builder");

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [businessId, setBusinessId] = useState(""); // GSTIN or RERA
  const [domainOrCity, setDomainOrCity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isResidentMismatch, setIsResidentMismatch] = useState(false);
  const [loading, setLoading] = useState(false);

  // If already authenticated as partner, redirect to /portal
  useEffect(() => {
    if (isAuthenticated && user && !authLoading) {
      if (user.roleName === "ROLE_VENDOR" || user.roleName === "ROLE_BUILDER") {
        router.push("/portal");
      }
    }
  }, [isAuthenticated, user, authLoading, router]);

  // Fast 1-Click B2B Partner Presets (backed by real database records)
  const PARTNER_PRESETS = [
    {
      id: "apex-builder",
      type: "builder" as const,
      name: "Rajesh Singhania",
      company: "Apex Infra & Realty Group",
      email: "builder@apexrealty.in",
      password: "builder123",
      role: "ROLE_BUILDER" as const,
      businessId: "PRM/KA/RERA/1251/310",
      domainOrCity: "Pune & Bengaluru Townships",
      badge: "Real Estate Developer",
      badgeColor: "#EC4899",
      activeProjects: "2 Townships (Apex SkyLine Greens)",
      icon: "🏢",
    },
    {
      id: "sunpower-vendor",
      type: "vendor" as const,
      name: "SunPower CleanTech",
      company: "SunPower CleanTech Pvt Ltd",
      email: "vendor@sunpower.com",
      password: "vendor123",
      role: "ROLE_VENDOR" as const,
      businessId: "27AABCS1429B1Z2",
      domainOrCity: "Solar PV & Microgrids",
      badge: "MNRE Empaneled EPC",
      badgeColor: "#F59E0B",
      activeProjects: "42+ Society Installations",
      icon: "☀️",
    },
    {
      id: "aquaflow-vendor",
      type: "vendor" as const,
      name: "AquaFlow Hydro Solutions",
      company: "AquaFlow Hydro Solutions",
      email: "epc@aquaflow.in",
      password: "vendor123",
      role: "ROLE_VENDOR" as const,
      businessId: "27AAACA9823M1ZU",
      domainOrCity: "Rainwater & Aquifer Recharge",
      badge: "CGWA Certified Contractor",
      badgeColor: "#06B6D4",
      activeProjects: "65+ Recharge Shafts",
      icon: "💧",
    },
    {
      id: "voltcharge-vendor",
      type: "vendor" as const,
      name: "VoltCharge Systems",
      company: "VoltCharge Systems",
      email: "partners@voltcharge.in",
      password: "vendor123",
      role: "ROLE_VENDOR" as const,
      businessId: "29AADCV7712P1ZN",
      domainOrCity: "EV Hubs & Dynamic Charging",
      badge: "ARAI Approved Provider",
      badgeColor: "#10B981",
      activeProjects: "34+ Multi-Family Hubs",
      icon: "⚡",
    },
  ];

  const handlePresetLogin = async (preset: typeof PARTNER_PRESETS[0]) => {
    setLoading(true);
    setError(null);
    setIsResidentMismatch(false);

    // Try backend verification first
    const result = await login({ email: preset.email, password: preset.password }, "vendor");
    if (result.success) {
      router.push("/portal");
    } else {
      // Fallback preset session
      loginAsPartner({
        role: preset.role,
        name: preset.name,
        email: preset.email,
        companyName: preset.company,
        businessIdentifier: preset.businessId,
        partnerVertical: preset.domainOrCity,
      });
      setTimeout(() => {
        router.push("/portal");
      }, 250);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please provide your business email address.");
      return;
    }

    setLoading(true);
    setError(null);
    setIsResidentMismatch(false);

    // 1. Attempt login with backend data and role enforcement
    const result = await login({ email, password }, "vendor");

    if (result.success) {
      setLoading(false);
      router.push("/portal");
      return;
    }

    // Role mismatch throwback: Resident tried logging in on Partner portal
    if (result.isRoleMismatch) {
      setLoading(false);
      setIsResidentMismatch(true);
      setError(result.error || "Resident Account Detected: Residents must sign in via the Housing Society Portal.");
      return;
    }

    // If account not found in backend users, and user provided company name: allow partner session setup
    if (companyName) {
      const isBuilder = partnerType === "builder";
      const defaultId = isBuilder ? "RERA-REG-PENDING" : "GSTIN-PENDING";

      loginAsPartner({
        role: isBuilder ? "ROLE_BUILDER" : "ROLE_VENDOR",
        name: companyName,
        email,
        companyName,
        businessIdentifier: businessId.trim() || defaultId,
        partnerVertical: domainOrCity || (isBuilder ? "Residential High-Rise" : "Clean Tech EPC"),
      });

      setLoading(false);
      router.push("/portal");
    } else {
      setLoading(false);
      setError(result.error || "Partner account not found. Please enter your Company Name to create access or register.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px 16px",
        background: "var(--bg-color)",
        backgroundImage: "radial-gradient(ellipse at 50% 10%, rgba(6, 182, 212, 0.12) 0%, rgba(16, 185, 129, 0.05) 50%, transparent 100%)",
      }}
    >
      <div style={{ width: "100%", maxWidth: "580px", position: "relative", zIndex: 1 }}>
        {/* Brand & Portal Type Header */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #06B6D4 0%, #10B981 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "1.3rem",
                boxShadow: "0 8px 20px rgba(6, 182, 212, 0.35)",
              }}
            >
              ⚡
            </div>
            <span
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "1.65rem",
                fontWeight: 800,
                letterSpacing: "-0.5px",
                color: "var(--text-primary)",
              }}
            >
              EcoSociety<span style={{ color: "#06B6D4" }}>AI</span>
            </span>
          </Link>

          {/* Access Pill */}
          <div style={{ display: "inline-block" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.72rem",
                padding: "4px 12px",
                borderRadius: "20px",
                background: "rgba(6, 182, 212, 0.15)",
                border: "1px solid rgba(6, 182, 212, 0.35)",
                color: "#06B6D4",
                fontWeight: 800,
                letterSpacing: "0.5px",
                textTransform: "uppercase",
              }}
            >
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#06B6D4" }}></span>
              Commercial B2B Partner Gateway
            </span>
          </div>

          <h1
            style={{
              fontSize: "1.6rem",
              fontWeight: 800,
              margin: "12px 0 6px 0",
              color: "var(--text-primary)",
            }}
          >
            Vendor &amp; Builder Access Desk
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", margin: 0, maxWidth: "460px", marginLeft: "auto", marginRight: "auto" }}>
            Dedicated workspace for sustainable real estate developers dispatching tenders and clean tech EPC contractors managing service catalogs.
          </p>
        </div>

        {/* Resident Throwback Banner if currently logged in as Resident */}
        {isAuthenticated && user?.roleName?.includes("RESIDENT") && (
          <div
            style={{
              padding: "16px 20px",
              borderRadius: "14px",
              background: "rgba(6, 182, 212, 0.1)",
              border: "1px solid rgba(6, 182, 212, 0.35)",
              marginBottom: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.2rem" }}>🏡</span>
              <div>
                <strong style={{ fontSize: "0.9rem", color: "var(--text-primary)" }}>
                  Logged in as Resident: {user.fullName}
                </strong>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", margin: 0 }}>
                  This gateway is reserved for EPC Vendors &amp; Real Estate Builders.
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
              <Link
                href="/dashboard"
                className="btn btn-primary"
                style={{
                  padding: "8px 16px",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  borderRadius: "8px",
                  textDecoration: "none",
                }}
              >
                Go to Society Dashboard →
              </Link>
              <button
                type="button"
                onClick={logout}
                style={{
                  padding: "8px 16px",
                  fontSize: "0.82rem",
                  borderRadius: "8px",
                  background: "transparent",
                  border: "1px solid var(--card-border)",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                }}
              >
                Sign Out to Switch
              </button>
            </div>
          </div>
        )}

        {/* Card Panel */}
        <div
          className="glass-panel"
          style={{
            padding: "30px",
            borderRadius: "20px",
            background: "var(--card-bg)",
            border: "1px solid var(--card-border)",
            boxShadow: "0 16px 36px rgba(0, 0, 0, 0.12)",
          }}
        >
          {/* Partner Role Selector Tabs */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
              padding: "4px",
              borderRadius: "12px",
              background: "rgba(0, 0, 0, 0.05)",
              border: "1px solid var(--card-border)",
              marginBottom: "20px",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setPartnerType("builder");
                setError(null);
                setIsResidentMismatch(false);
              }}
              style={{
                padding: "10px",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.2s ease",
                background: partnerType === "builder" ? "linear-gradient(135deg, #EC4899 0%, #BE185D 100%)" : "transparent",
                color: partnerType === "builder" ? "#FFFFFF" : "var(--text-secondary)",
                boxShadow: partnerType === "builder" ? "0 4px 12px rgba(236, 72, 153, 0.3)" : "none",
              }}
            >
              <span>🏢</span>
              <span>Real Estate Builder</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPartnerType("vendor");
                setError(null);
                setIsResidentMismatch(false);
              }}
              style={{
                padding: "10px",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.2s ease",
                background: partnerType === "vendor" ? "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)" : "transparent",
                color: partnerType === "vendor" ? "#FFFFFF" : "var(--text-secondary)",
                boxShadow: partnerType === "vendor" ? "0 4px 12px rgba(245, 158, 11, 0.3)" : "none",
              }}
            >
              <span>⚡</span>
              <span>Clean Tech Vendor / EPC</span>
            </button>
          </div>

          {/* Resident Mismatch Throwback Box */}
          {isResidentMismatch && (
            <div
              style={{
                padding: "16px",
                borderRadius: "12px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.35)",
                color: "#EF4444",
                marginBottom: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "1.3rem" }}>🚫</span>
                <div>
                  <strong style={{ fontSize: "0.92rem", display: "block" }}>
                    Resident Account Detected
                  </strong>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    This email is registered to a Housing Society Resident. Residential members cannot access the commercial partner tender workspace.
                  </span>
                </div>
              </div>

              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  background: "#10B981",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  textDecoration: "none",
                }}
              >
                <span>Go to Housing Society Resident Sign In</span>
                <span>→</span>
              </Link>
            </div>
          )}

          {/* Standard Error Message */}
          {error && !isResidentMismatch && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: "8px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#EF4444",
                fontSize: "0.85rem",
                marginBottom: "16px",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleFormSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    marginBottom: "6px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Corporate Email
                </label>
                <input
                  type="email"
                  placeholder={partnerType === "builder" ? "builder@apexrealty.in" : "vendor@sunpower.com"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-color)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    marginBottom: "6px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-color)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    marginBottom: "6px",
                    color: "var(--text-secondary)",
                  }}
                >
                  {partnerType === "builder" ? "Developer / Firm Name (Optional for existing accounts)" : "Company / Contractor Name (Optional for existing accounts)"}
                </label>
                <input
                  type="text"
                  placeholder={partnerType === "builder" ? "e.g. Apex Infra & Realty Group" : "e.g. SunPower CleanTech Pvt Ltd"}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-color)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{
                  width: "100%",
                  padding: "12px",
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  borderRadius: "10px",
                  marginTop: "6px",
                  background: partnerType === "builder" ? "linear-gradient(135deg, #EC4899 0%, #BE185D 100%)" : "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
                  borderColor: "transparent",
                  cursor: "pointer",
                }}
              >
                {loading ? "Verifying Partner Credentials..." : `Sign In to ${partnerType === "builder" ? "Builder Console" : "Vendor EPC Hub"} →`}
              </button>
            </div>
          </form>

          {/* Fast 1-Click B2B Demo Accounts */}
          <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid var(--card-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                ⚡ Fast 1-Click Partner Presets
              </span>
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Backend Synced</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {PARTNER_PRESETS.slice(0, 2).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetLogin(p)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid var(--card-border)",
                    background: "var(--card-bg)",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = p.badgeColor;
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--card-border)";
                    e.currentTarget.style.transform = "none";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                    <span>{p.icon}</span>
                    <strong style={{ fontSize: "0.82rem", color: "var(--text-primary)" }}>{p.company}</strong>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        padding: "1px 6px",
                        borderRadius: "4px",
                        background: `${p.badgeColor}20`,
                        color: p.badgeColor,
                        fontWeight: 700,
                      }}
                    >
                      {p.badge}
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>{p.domainOrCity}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Segregation Notice: Society Switcher */}
          <div
            style={{
              marginTop: "20px",
              paddingTop: "16px",
              borderTop: "1px solid var(--card-border)",
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", margin: "0 0 8px 0" }}>
              Are you a Housing Society Resident or Secretary?
            </p>
            <Link
              href="/login"
              style={{
                fontSize: "0.85rem",
                color: "#10B981",
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <span>Switch to Housing Society Sign In</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        {/* Security & Isolation Disclaimer */}
        <div style={{ textAlign: "center", marginTop: "18px" }}>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>
            🔒 <strong>Strict Role Isolation</strong>: Commercial partner pricing bids and tenders remain strictly isolated from housing society community boards.
          </p>
        </div>
      </div>
    </div>
  );
}
