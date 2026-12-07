import { NextResponse } from "next/server";

export interface SocietyContactRequest {
  fullName: string;
  designation: string;
  email: string;
  phoneNumber: string;
  societyName: string;
  city: string;
  address?: string;
  totalFlats?: string | number;
  availableRoofAreaSqft?: string | number;
  availableGroundAreaSqft?: string | number;
  selectedSolutions?: string[];
  message?: string;
}

export async function POST(req: Request) {
  try {
    const body: SocietyContactRequest = await req.json();

    if (!body.fullName || !body.email || !body.phoneNumber || !body.societyName || !body.city) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide all required fields (Full Name, Email, Phone Number, Society Name, and City).",
        },
        { status: 400 }
      );
    }

    // Generate unique reference ticket ID
    const randomTicketNum = Math.floor(10000 + Math.random() * 90000);
    const ticketId = `ECO-SOC-${randomTicketNum}`;
    const timestamp = new Date().toISOString();

    console.log(`[EcoSocietyAI Contact] New society onboarding inquiry received:`, {
      ticketId,
      timestamp,
      societyName: body.societyName,
      contactPerson: `${body.fullName} (${body.designation || "Applicant"})`,
      city: body.city,
      email: body.email,
      phone: body.phoneNumber,
      flats: body.totalFlats,
      solutions: body.selectedSolutions,
    });

    return NextResponse.json({
      success: true,
      ticketId,
      timestamp,
      message: "Society onboarding request successfully logged. Our sustainability engineering team will connect within 24 hours.",
    });
  } catch (err: any) {
    console.error("[EcoSocietyAI Contact API Error]:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to process onboarding request. Please try again or reach out directly at onboarding@ecosociety.ai.",
      },
      { status: 500 }
    );
  }
}
