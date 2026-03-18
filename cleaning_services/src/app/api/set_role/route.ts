import { NextResponse } from "next/server";
import { auth }         from "~/server/auth";
import { db }           from "~/server/db";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = await req.json() as { role?: string };
  const { role } = body;

  if (role !== "CLIENT" && role !== "CLEANER") {
    return NextResponse.json(
      { error: "Invalid role. Must be CLIENT or CLEANER." },
      { status: 400 }
    );
  }

  await db.user.update({
    where: { id: session.user.id },
    data:  { role },
  });

  return NextResponse.json({ success: true, role });
}