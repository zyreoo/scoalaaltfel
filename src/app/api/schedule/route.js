import { NextResponse } from "next/server";
import { deleteEntry, getDb, listEntries, upsertEntry } from "../../../lib/firestore";

export const dynamic = "force-dynamic";

if (!process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
  console.warn(
    "FIREBASE_SERVICE_ACCOUNT_BASE64 must be set for the schedule."
  );
}

const editingClosed = process.env.SCHEDULE_EDITING === "closed";

function editingClosedResponse() {
  return NextResponse.json(
    { error: "Editarea orarului este închisă." },
    { status: 403 }
  );
}

function notConfigured(status) {
  return NextResponse.json(
    { entries: [], error: "Baza de date nu este configurată." },
    { status }
  );
}

function serverError(error) {
  console.error(error);
  return NextResponse.json({ error: error.message }, { status: 500 });
}

export const GET = async () => {
  const db = getDb();
  if (!db) return notConfigured(200);

  try {
    return NextResponse.json({ entries: await listEntries(db) });
  } catch (error) {
    return serverError(error);
  }
};

export const POST = async (request) => {
  if (editingClosed) return editingClosedResponse();
  const db = getDb();
  if (!db) return notConfigured(500);

  const { className, day, time, activity, professor } = await request.json();

  if (!className || !day || !time) {
    return NextResponse.json({ error: "Date insuficiente." }, { status: 400 });
  }

  try {
    const entry = await upsertEntry(db, {
      className,
      day,
      time,
      activity: activity ?? "",
      professor: professor ?? "",
    });
    return NextResponse.json({ entry });
  } catch (error) {
    return serverError(error);
  }
};

export const DELETE = async (request) => {
  if (editingClosed) return editingClosedResponse();
  const db = getDb();
  if (!db) return notConfigured(500);

  const { className, day, time } = await request.json();

  if (!className || !day || !time) {
    return NextResponse.json({ error: "Date insuficiente." }, { status: 400 });
  }

  try {
    await deleteEntry(db, { className, day, time });
    return NextResponse.json({ success: true });
  } catch (error) {
    return serverError(error);
  }
};
