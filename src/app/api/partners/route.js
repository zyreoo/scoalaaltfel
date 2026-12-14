import { NextResponse } from "next/server";
import { getDb, listPartners } from "../../../lib/firestore";

function normalizePartner(partner, fallbackIndex = 0) {
  if (!partner) {
    return {
      id: `partner-${fallbackIndex}`,
      name: "",
    };
  }

  const normalizedName = partner.name?.toString().trim() ?? "";

  return {
    id:
      partner.id ??
      partner.uuid ??
      partner.slug ??
      (normalizedName || `partner-${fallbackIndex}`),
    name: normalizedName,
  };
}

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { partners: [], error: "Baza de date nu este configurată." },
      { status: 200 }
    );
  }

  try {
    const partners = (await listPartners(db)).map((partner, index) =>
      normalizePartner(partner, index)
    );
    return NextResponse.json({ partners });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
