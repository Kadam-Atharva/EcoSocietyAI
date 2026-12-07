"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function RegisterPage() {
  const router = useRouter();
  const { signup, availableSocieties, isBackendConnected, backendUrl } = useAuth();

  const [roleName, setRoleName] = useState<"ROLE_ADMIN" | "ROLE_RESIDENT" | "ROLE_VENDOR" | "ROLE_BUILDER">("ROLE_RESIDENT");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [societyId, setSocietyId] = useState<number>(availableSocieties[0]?.societyId || 1);
  const [flatNumber, setFlatNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [reraNumber, setReraNumber] = useState("");
  const [corporateAddress, setCorporateAddress] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isPartner = roleName === "ROLE_VENDOR" || roleName === "ROLE_BUILDER";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) {
      setError("Please fill in your name and email.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const selectedSociety = availableSocieties.find((s) => s.societyId === societyId);

    const result = await signup({
      fullName,
      email,
      password: password || "temp123",
      phoneNumber,
      roleName,
      societyId: !isPartner ? societyId : undefined,
      societyName: !isPartner ? selectedSociety?.societyName : undefined,
      flatNumber: roleName === "ROLE_RESIDENT" ? flatNumber : undefined,
      companyName: isPartner ? companyName || fullName : undefined,
      gstNumber: roleName === "ROLE_VENDOR" ? gstNumber : undefined,
      reraRegistrationNumber: roleName === "ROLE_BUILDER" ? reraNumber : undefined,
      corporateAddress: roleName === "ROLE_BUILDER" ? corporateAddress : undefined,
    });

    setSubmitting(false);

    if (result.success) {
      if (result.redirectTo) {
        router.push(result.redirectTo);
      } else if (isPartner) {
        router.push("/portal");
      } else {
        router.push("/dashboard");
      }
    } else {
      setError(result.error || "Registration failed. Please check your information.");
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
        padding: "32px 16px",
        background: "var(--bg-color)",
        backgroundImage: "var(--bg-gradient)",
      }}
    >
      <div style={{ width: "100%", maxWidth: "600px", position: "relative", zIndex: 1 }}>
        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
              marginBottom: "8px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #10B981 0%, #06B6D4 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "1.2rem",
                boxShadow: "0 8px 16px rgba(16, 185, 129, 0.3)",
              }}
            >
              🌱
            </div>
            <span
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "1.6rem",
                fontWeight: 800,
                letterSpacing: "-0.5px",
                color: "var(--text-primary)",
              }}
            >
              EcoSociety<span style={{ color: "var(--primary)" }}>AI</span>
            </span>
          </Link>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              margin: "6px 0 4px 0",
              color: "var(--text-primary)",
            }}
          >
            Create Your Account
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
            Role-based access for housing societies, verified green vendors, and project builders
          </p>
        </div>

        {/* Backend Connectivity Status Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            padding: "6px 14px",
            borderRadius: "20px",
            background: isBackendConnected ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
            border: `1px solid ${isBackendConnected ? "rgba(16, 185, 129, 0.3)" : "rgba(245, 158, 11, 0.3)"}`,
            marginBottom: "16px",
            fontSize: "0.75rem",
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: isBackendConnected ? "#10B981" : "#F59E0B",
            }}
          />
          <span style={{ color: isBackendConnected ? "var(--primary)" : "var(--accent-orange)", fontWeight: 600 }}>
            {isBackendConnected
              ? `Backend Sync Active: ${backendUrl}`
              : `Local Demo Mode (Backend Offline)`}
          </span>
        </div>

        {/* Registration Card */}
        <div
          style={{
            background: "var(--card-bg-solid)",
            border: "1px solid var(--card-border)",
            borderRadius: "16px",
            padding: "28px",
            boxShadow: "0 24px 48px -12px rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(16px)",
          }}
        >
          {error && (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "8px",
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#EF4444",
                fontSize: "0.85rem",
                marginBottom: "20px",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Role Picker (4 Distinct Roles) */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  marginBottom: "8px",
                  color: "var(--text-secondary)",
                }}
              >
                Select your account role:
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "8px" }}>
                {[
                  { id: "ROLE_RESIDENT", label: "Resident", icon: "🏡", color: "#06B6D4" },
                  { id: "ROLE_ADMIN", label: "Society Admin", icon: "🏢", color: "#10B981" },
                  { id: "ROLE_VENDOR", label: "Green Vendor", icon: "⚡", color: "#F59E0B" },
                  { id: "ROLE_BUILDER", label: "Builder", icon: "🏗️", color: "#EC4899" },
                ].map((role) => {
                  const isSelected = roleName === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setRoleName(role.id as any)}
                      style={{
                        padding: "10px 6px",
                        borderRadius: "10px",
                        border: isSelected ? `2px solid ${role.color}` : "1px solid var(--card-border)",
                        background: isSelected ? `${role.color}18` : "rgba(255, 255, 255, 0.03)",
                        color: isSelected ? role.color : "var(--text-primary)",
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <span style={{ fontSize: "1.2rem" }}>{role.icon}</span>
                      <span>{role.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Portal Context Notice */}
              <div
                style={{
                  marginTop: "10px",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  background: isPartner ? "rgba(245, 158, 11, 0.08)" : "rgba(16, 185, 129, 0.08)",
                  border: `1px solid ${isPartner ? "rgba(245, 158, 11, 0.25)" : "rgba(16, 185, 129, 0.25)"}`,
                  fontSize: "0.76rem",
                  color: "var(--text-secondary)",
                }}
              >
                {isPartner ? (
                  <span>
                    🔑 <strong>Partner Workspace Access:</strong> You will be routed to the <strong>Vendor &amp; Builder B2B Portal</strong> (/portal) to manage tenders, leads, and statutory green sizing.
                  </span>
                ) : (
                  <span>
                    🌱 <strong>Society Workspace Access:</strong> You will be routed to the <strong>Housing Society Dashboard</strong> (/dashboard) to manage community sustainability, utility logs, and AI roadmaps.
                  </span>
                )}
              </div>
            </div>

            {/* Common Fields */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    marginBottom: "6px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Full Name / Contact Person
                </label>
                <input
                  type="text"
                  placeholder="e.g. Atharva Kadam"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid var(--card-border)",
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
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    marginBottom: "6px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98200 00000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid var(--card-border)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    marginBottom: "6px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@ecosociety.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid var(--card-border)",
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
                    fontSize: "0.8rem",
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
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid var(--card-border)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* Society Resident / Admin Specific Fields */}
            {!isPartner && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: roleName === "ROLE_RESIDENT" ? "1.5fr 1fr" : "1fr",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "6px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Select Housing Society
                  </label>
                  <select
                    value={societyId}
                    onChange={(e) => setSocietyId(Number(e.target.value))}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid var(--card-border)",
                      color: "var(--text-primary)",
                      fontSize: "0.9rem",
                      outline: "none",
                    }}
                  >
                    {availableSocieties.map((s) => (
                      <option
                        key={s.societyId}
                        value={s.societyId}
                        style={{ background: "#0F1624", color: "#F9FAFB" }}
                      >
                        {s.societyName} ({s.city || "Pune"})
                      </option>
                    ))}
                  </select>
                  <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", flexWrap: "wrap" }}>
                    <span style={{ color: "var(--text-muted)" }}>Can't find your housing society?</span>
                    <Link href="/contact" style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "underline" }}>
                      Contact us to add and onboard your society →
                    </Link>
                  </div>
                </div>

                {roleName === "ROLE_RESIDENT" && (
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        marginBottom: "6px",
                        color: "var(--text-secondary)",
                      }}
                    >
                      Flat / Unit #
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. B-404"
                      value={flatNumber}
                      onChange={(e) => setFlatNumber(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid var(--card-border)",
                        color: "var(--text-primary)",
                        fontSize: "0.9rem",
                        outline: "none",
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Vendor Specific Fields */}
            {roleName === "ROLE_VENDOR" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.4fr 1fr",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "6px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Clean Tech Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SunPower CleanTech Pvt Ltd"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid var(--card-border)",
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
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "6px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    GSTIN Number
                  </label>
                  <input
                    type="text"
                    placeholder="27AABCS1234D1Z5"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid var(--card-border)",
                      color: "var(--text-primary)",
                      fontSize: "0.9rem",
                      outline: "none",
                    }}
                  />
                </div>
              </div>
            )}

            {/* Builder Specific Fields */}
            {roleName === "ROLE_BUILDER" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.2fr 1fr",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "6px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Development Firm / Builder Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Apex Infra & Realty Group"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid var(--card-border)",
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
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: "6px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    RERA Registration #
                  </label>
                  <input
                    type="text"
                    placeholder="PRM/KA/RERA/1251"
                    value={reraNumber}
                    onChange={(e) => setReraNumber(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid var(--card-border)",
                      color: "var(--text-primary)",
                      fontSize: "0.9rem",
                      outline: "none",
                    }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "8px",
                background: isPartner
                  ? "linear-gradient(135deg, #06B6D4 0%, #10B981 100%)"
                  : "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
                border: "none",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "1rem",
                fontFamily: "var(--font-heading)",
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(16, 185, 129, 0.3)",
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting
                ? "Creating Account in Backend..."
                : isPartner
                ? "Complete Registration & Enter Partner Portal →"
                : "Complete Registration & Enter Society Dashboard →"}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
            Already registered?{" "}
            <Link
              href="/login"
              style={{
                color: "var(--primary)",
                fontWeight: 600,
                textDecoration: "underline",
              }}
            >
              Sign In to Society Portal
            </Link>
            {" • "}
            <Link
              href="/portal/login"
              style={{
                color: "#06B6D4",
                fontWeight: 600,
                textDecoration: "underline",
              }}
            >
              Partner Gateway Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
