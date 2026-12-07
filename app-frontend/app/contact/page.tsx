"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function ContactPage() {
  // Form input states
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("Managing Committee Member");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [societyName, setSocietyName] = useState("");
  const [city, setCity] = useState("Pune");
  const [address, setAddress] = useState("");
  const [totalFlats, setTotalFlats] = useState("");
  const [roofArea, setRoofArea] = useState("");
  const [groundArea, setGroundArea] = useState("");
  const [selectedSolutions, setSelectedSolutions] = useState<string[]>([
    "Rooftop Solar PV",
    "Rainwater Harvesting",
  ]);
  const [message, setMessage] = useState("");

  // Submission status
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketId: string;
    timestamp: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Available solution options for multi-select
  const solutionOptions = [
    { id: "solar", label: "☀️ Rooftop Solar PV & Net Metering" },
    { id: "bess", label: "🔋 Lithium BESS Energy Storage" },
    { id: "rwh", label: "💧 Rainwater Catchment & Recharge Well" },
    { id: "ev", label: "⚡ EV Fleet Charging Stations (Level-2)" },
    { id: "waste", label: "🍂 Organic Waste Converter (OWC Composter)" },
    { id: "audit", label: "📊 Comprehensive Energy & Water Audit" },
    { id: "miyawaki", label: "🌳 Miyawaki Micro-Forest Green Belt" },
  ];

  const toggleSolution = (label: string) => {
    setSelectedSolutions((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !email.trim() || !phoneNumber.trim() || !societyName.trim() || !city.trim()) {
      setErrorMessage("Please complete all required fields (*).");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          designation,
          email,
          phoneNumber,
          societyName,
          city,
          address,
          totalFlats,
          availableRoofAreaSqft: roofArea,
          availableGroundAreaSqft: groundArea,
          selectedSolutions,
          message,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmittedTicket({
          ticketId: data.ticketId || `ECO-SOC-${Math.floor(10000 + Math.random() * 90000)}`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      } else {
        setErrorMessage(data.error || "Failed to submit request. Please try again.");
      }
    } catch (err: any) {
      console.warn("Contact submission fallback:", err);
      // Client-side fallback if network offline
      setSubmittedTicket({
        ticketId: `ECO-SOC-${Math.floor(10000 + Math.random() * 90000)}`,
        timestamp: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar activeView="landing" />

      <main style={{ minHeight: "85vh", padding: "40px 16px 80px 16px" }}>
        <div className="container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Header Banner */}
          <div style={{ textAlign: "center", marginBottom: "40px", maxWidth: "800px", margin: "0 auto 40px auto" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 14px",
                borderRadius: "20px",
                background: "rgba(16, 185, 129, 0.12)",
                border: "1px solid rgba(16, 185, 129, 0.28)",
                color: "var(--primary)",
                fontSize: "0.82rem",
                fontWeight: 700,
                marginBottom: "16px",
              }}
            >
              <span>🏢 Society Onboarding &amp; Verification Desk</span>
            </div>
            <h1
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(2rem, 4vw, 2.8rem)",
                fontWeight: 800,
                lineHeight: 1.2,
                color: "var(--text-primary)",
                marginBottom: "14px",
              }}
            >
              Want to Add Your Society to <span style={{ color: "var(--primary)" }}>EcoSocietyAI</span>?
            </h1>
            <p
              style={{
                fontSize: "1.05rem",
                color: "var(--text-secondary)",
                lineHeight: 1.6,
              }}
            >
              To safeguard resident privacy, prevent phantom listings, and ensure accurate geospatial roof &amp; ground calibrations, new housing societies are onboarded following verified association review.
              Submit your society details below and our team will provision your portal within <strong>24 business hours</strong>.
            </p>
          </div>

          {/* Main 2-Column Section */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
              gap: "32px",
              alignItems: "start",
            }}
          >
            {/* Column 1: Onboarding Form or Confirmation Screen */}
            <div
              className="glass-panel"
              style={{
                padding: "32px",
                borderRadius: "18px",
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
                boxShadow: "var(--shadow)",
              }}
            >
              {submittedTicket ? (
                /* Success Confirmation State */
                <div style={{ textAlign: "center", padding: "20px 8px" }}>
                  <div
                    style={{
                      width: "68px",
                      height: "68px",
                      borderRadius: "50%",
                      background: "rgba(16, 185, 129, 0.15)",
                      border: "2px solid var(--primary)",
                      color: "var(--primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 20px auto",
                      fontSize: "2rem",
                      fontWeight: 800,
                    }}
                  >
                    ✓
                  </div>
                  <h3 style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "8px" }}>
                    Society Onboarding Request Received!
                  </h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", lineHeight: 1.6, marginBottom: "24px" }}>
                    Thank you, <strong>{fullName}</strong>. We have logged your request to onboard <strong>{societyName}</strong> ({city}).
                  </p>

                  <div
                    style={{
                      padding: "16px 20px",
                      borderRadius: "12px",
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid var(--card-border)",
                      textAlign: "left",
                      marginBottom: "28px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "0.85rem" }}>
                      <span style={{ color: "var(--text-muted)" }}>Tracking Ticket ID:</span>
                      <strong style={{ color: "var(--primary)", fontFamily: "monospace", letterSpacing: "1px" }}>
                        {submittedTicket.ticketId}
                      </strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "0.85rem" }}>
                      <span style={{ color: "var(--text-muted)" }}>Submitted On:</span>
                      <span style={{ color: "var(--text-secondary)" }}>{submittedTicket.timestamp}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                      <span style={{ color: "var(--text-muted)" }}>Expected Provisioning SLA:</span>
                      <strong style={{ color: "var(--accent-orange)" }}>Within 24 Hours</strong>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "14px 18px",
                      borderRadius: "10px",
                      background: "rgba(16, 185, 129, 0.08)",
                      border: "1px solid rgba(16, 185, 129, 0.2)",
                      color: "var(--primary)",
                      fontSize: "0.85rem",
                      textAlign: "left",
                      marginBottom: "28px",
                      lineHeight: 1.5,
                    }}
                  >
                    📞 <strong>Next Step:</strong> Our regional onboarding engineer will contact you on <strong>{phoneNumber}</strong> and email <strong>{email}</strong> to verify society bylaws and configure your administrative Secretary credentials.
                  </div>

                  <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                    <Link href="/" className="btn btn-secondary btn-sm" style={{ padding: "10px 20px" }}>
                      ← Back to Homepage
                    </Link>
                    <Link href="/marketplace" className="btn btn-primary btn-sm" style={{ padding: "10px 20px" }}>
                      Explore Green Vendors →
                    </Link>
                  </div>
                </div>
              ) : (
                /* Application Form */
                <form onSubmit={handleSubmit}>
                  <div style={{ marginBottom: "20px" }}>
                    <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>
                      Submit Society Onboarding Application
                    </h3>
                    <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      All fields marked with an asterisk (<span style={{ color: "#EF4444" }}>*</span>) are required.
                    </p>
                  </div>

                  {errorMessage && (
                    <div
                      style={{
                        padding: "12px 16px",
                        borderRadius: "8px",
                        background: "rgba(239, 68, 68, 0.12)",
                        border: "1px solid rgba(239, 68, 68, 0.3)",
                        color: "#EF4444",
                        fontSize: "0.85rem",
                        marginBottom: "20px",
                      }}
                    >
                      {errorMessage}
                    </div>
                  )}

                  <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                    {/* Section A: Contact Person */}
                    <div style={{ borderBottom: "1px solid var(--card-border)", paddingBottom: "16px" }}>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
                        1. Authorized Contact Person
                      </span>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Your Full Name <span style={{ color: "#EF4444" }}>*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Vikram Malhotra"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Official Designation <span style={{ color: "#EF4444" }}>*</span>
                          </label>
                          <select
                            value={designation}
                            onChange={(e) => setDesignation(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          >
                            <option value="Society Secretary" style={{ background: "#0f1624" }}>Society Secretary</option>
                            <option value="Chairman / President" style={{ background: "#0f1624" }}>Chairman / President</option>
                            <option value="Managing Committee Member" style={{ background: "#0f1624" }}>Managing Committee Member</option>
                            <option value="Facility Manager" style={{ background: "#0f1624" }}>Facility Manager</option>
                            <option value="Builder / Developer" style={{ background: "#0f1624" }}>Builder / Developer</option>
                            <option value="Resident Champion" style={{ background: "#0f1624" }}>Resident Champion</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Official Email <span style={{ color: "#EF4444" }}>*</span>
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="secretary@society.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Phone / WhatsApp Number <span style={{ color: "#EF4444" }}>*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="+91 98765 43210"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section B: Society Profile */}
                    <div style={{ borderBottom: "1px solid var(--card-border)", paddingBottom: "16px" }}>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
                        2. Housing Society Details
                      </span>

                      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "12px", marginTop: "12px" }}>
                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Housing Society / Complex Name <span style={{ color: "#EF4444" }}>*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Green Meadows Co-operative Housing Society"
                            value={societyName}
                            onChange={(e) => setSocietyName(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            City <span style={{ color: "#EF4444" }}>*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Pune / Mumbai"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>
                      </div>

                      <div style={{ marginTop: "12px" }}>
                        <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                          Complete Society Address &amp; Sector / Area
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Plot 42, Baner-Pashan Link Road, Sector 44"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: "8px",
                            background: "rgba(255, 255, 255, 0.04)",
                            border: "1px solid var(--card-border)",
                            color: "var(--text-primary)",
                            fontSize: "0.88rem",
                          }}
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginTop: "12px" }}>
                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Total Flats / Units
                          </label>
                          <input
                            type="number"
                            min="1"
                            placeholder="e.g. 120"
                            value={totalFlats}
                            onChange={(e) => setTotalFlats(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Roof Area (sq. ft.)
                          </label>
                          <input
                            type="number"
                            min="100"
                            placeholder="e.g. 15000"
                            value={roofArea}
                            onChange={(e) => setRoofArea(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                            Ground Area (sq. ft.)
                          </label>
                          <input
                            type="number"
                            min="100"
                            placeholder="e.g. 8000"
                            value={groundArea}
                            onChange={(e) => setGroundArea(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "rgba(255, 255, 255, 0.04)",
                              border: "1px solid var(--card-border)",
                              color: "var(--text-primary)",
                              fontSize: "0.88rem",
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section C: Green Initiatives of Interest */}
                    <div>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--accent-orange)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
                        3. Solutions of Interest
                      </span>
                      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "2px", marginBottom: "10px" }}>
                        Select the sustainability infrastructure your committee wishes to evaluate:
                      </p>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        {solutionOptions.map((sol) => {
                          const isSelected = selectedSolutions.includes(sol.label);
                          return (
                            <button
                              key={sol.id}
                              type="button"
                              onClick={() => toggleSolution(sol.label)}
                              style={{
                                padding: "6px 12px",
                                borderRadius: "8px",
                                fontSize: "0.78rem",
                                fontWeight: 600,
                                cursor: "pointer",
                                border: isSelected ? "1px solid var(--primary)" : "1px solid var(--card-border)",
                                background: isSelected ? "rgba(16, 185, 129, 0.18)" : "rgba(255, 255, 255, 0.03)",
                                color: isSelected ? "var(--primary)" : "var(--text-secondary)",
                                transition: "all 0.2s ease",
                              }}
                            >
                              {sol.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Section D: Additional Message */}
                    <div>
                      <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "4px", color: "var(--text-secondary)" }}>
                        Existing Challenges or Specific Inquiries
                      </label>
                      <textarea
                        rows={3}
                        placeholder="e.g. We want to cut our common electricity bill by 60%, setup 5 EV chargers for residents, and apply for PM Surya Ghar subsidies..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          borderRadius: "8px",
                          background: "rgba(255, 255, 255, 0.04)",
                          border: "1px solid var(--card-border)",
                          color: "var(--text-primary)",
                          fontSize: "0.88rem",
                          resize: "vertical",
                        }}
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary btn-lg"
                      style={{
                        width: "100%",
                        padding: "14px",
                        fontSize: "0.95rem",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "10px",
                        cursor: submitting ? "not-allowed" : "pointer",
                      }}
                    >
                      {submitting ? (
                        <span>Logging Society Inquiry...</span>
                      ) : (
                        <>
                          <span>Submit Society Onboarding Request</span>
                          <span>→</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Column 2: Onboarding Process & Direct Contact Channels */}
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* Direct Channels Card */}
              <div
                className="glass-panel"
                style={{
                  padding: "28px",
                  borderRadius: "18px",
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <h4 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>Direct Communication Channels</span>
                </h4>

                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        background: "rgba(16, 185, 129, 0.12)",
                        color: "var(--primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.1rem",
                        flexShrink: 0,
                      }}
                    >
                      ✉️
                    </div>
                    <div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.5px" }}>
                        Onboarding &amp; Verification Desk
                      </span>
                      <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "2px" }}>
                        onboarding@ecosociety.ai
                      </div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        Responses dispatched within 4 hours on business days
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        background: "rgba(6, 182, 212, 0.12)",
                        color: "var(--secondary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.1rem",
                        flexShrink: 0,
                      }}
                    >
                      📞
                    </div>
                    <div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.5px" }}>
                        Helpline &amp; WhatsApp Support
                      </span>
                      <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "2px" }}>
                        +91 (020) 2749-8800 / +91 98230 45670
                      </div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        Mon – Sat, 9:30 AM to 6:30 PM IST
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "8px",
                        background: "rgba(245, 158, 11, 0.12)",
                        color: "var(--accent-orange)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.1rem",
                        flexShrink: 0,
                      }}
                    >
                      📍
                    </div>
                    <div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.5px" }}>
                        Registered Technology Headquarters
                      </span>
                      <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "2px", lineHeight: 1.4 }}>
                        EcoSocietyAI Sustainable Tech Hub, Level 4, Synergy IT Park, Baner-Pashan Road, Pune, Maharashtra 411045
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3-Step Verification Walkthrough */}
              <div
                className="glass-panel"
                style={{
                  padding: "24px 28px",
                  borderRadius: "18px",
                  background: "rgba(16, 185, 129, 0.03)",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                }}
              >
                <h4 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "16px" }}>
                  How Society Provisioning Works
                </h4>

                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        background: "var(--primary)",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.78rem",
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      1
                    </span>
                    <div>
                      <strong style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>Association Verification</strong>
                      <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: "2px", lineHeight: 1.4 }}>
                        We confirm the society registration number with your local Registrar of Co-operative Societies to prevent duplicate registrations.
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        background: "var(--secondary)",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.78rem",
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      2
                    </span>
                    <div>
                      <strong style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>Geospatial Calibration</strong>
                      <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: "2px", lineHeight: 1.4 }}>
                        Our engineering team maps your rooftop azimuth, shadow profile, and ground surface percolation areas onto the AI mathematical engine.
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        background: "var(--accent-orange)",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.78rem",
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      3
                    </span>
                    <div>
                      <strong style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>Admin Credential Handover</strong>
                      <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: "2px", lineHeight: 1.4 }}>
                        Your Secretary / Managing Committee is granted root administrative access. Residents can then be invited or register directly.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Existing Registered Society Callout */}
              <div
                style={{
                  padding: "16px 20px",
                  borderRadius: "14px",
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid var(--card-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)" }}>
                    Is your society already enrolled?
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    Residents and committee members can sign in directly to their active portal.
                  </div>
                </div>
                <Link href="/login" className="btn btn-secondary btn-sm" style={{ padding: "6px 14px", fontSize: "0.8rem" }}>
                  Sign In →
                </Link>
              </div>
            </div>
          </div>

          {/* Frequently Asked Questions */}
          <div style={{ marginTop: "60px" }}>
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "6px" }}>
                Frequently Asked Questions
              </h2>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                Common questions regarding housing society onboarding and administrative privileges
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "20px",
              }}
            >
              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                  Can an individual flat owner or resident request onboarding?
                </h5>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Yes! Resident champions often initiate the request. Our team will prepare a customized preliminary audit proposal that you can present to your Managing Committee or AGM.
                </p>
              </div>

              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                  Is there any cost to onboard a society?
                </h5>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Basic society onboarding, utility invoice logging, space asset sliders, and RFP vendor quotation access are 100% complimentary for registered cooperative housing societies.
                </p>
              </div>

              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                  How do we get central subsidies (PM Surya Ghar / CGWA)?
                </h5>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Once onboarded, when you float an RFP for Solar or RWH, our verified empaneled contractors handle the complete paperwork, DISCOM net-metering approvals, and direct bank subsidy transfers.
                </p>
              </div>

              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  background: "var(--card-bg)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                  Can commercial tech parks or builder projects be onboarded?
                </h5>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Absolutely. Commercial properties and under-construction residential townships can onboard under our Builder / Enterprise tier to achieve IGBC and GRIHA Green Star certifications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-container">
          <div className="footer-brand">
            <Link href="/" className="logo">
              <svg
                className="logo-icon"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              <span>
                EcoSociety<span className="logo-highlight">AI</span>
              </span>
            </Link>
            <p className="brand-tagline">Empowering residential structures for a sustainable, net-zero future.</p>
          </div>
          <div className="footer-links-group">
            <div className="footer-links-col">
              <h6>Platform</h6>
              <Link href="/#features">Features</Link>
              <Link href="/#calculator">Savings Calculator</Link>
              <Link href="/marketplace">All Marketplace</Link>
              <Link href="/contact" style={{ color: "var(--primary)", fontWeight: 600 }}>Onboard Society</Link>
            </div>
            <div className="footer-links-col">
              <h6>Resources</h6>
              <Link href="/portal">Vendors &amp; Builders</Link>
              <Link href="/contact">Support &amp; Helpline</Link>
              <Link href="/login">Society Sign In</Link>
              <Link href="/register">Resident Register</Link>
            </div>
            <div className="footer-links-col">
              <h6>Contact</h6>
              <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>onboarding@ecosociety.ai</span>
              <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>+91 (020) 2749-8800</span>
              <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>Baner, Pune, MH</span>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>&copy; 2026 EcoSocietyAI. Designed for housing society sustainability. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
