import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import {
  createAccessRequest,
  listAccessRequestsForDebt,
} from "@/lib/data-room/service";

type Params = {
  params: Promise<{
    debtId: string;
  }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const { debtId } = await params;
    const accessRequests = await listAccessRequestsForDebt(profile, debtId);

    return NextResponse.json({ data: accessRequests });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося отримати запити на доступ";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(_: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const { debtId } = await params;
    const accessRequest = await createAccessRequest(profile, debtId);

    return NextResponse.json({ data: accessRequest }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося створити запит на доступ";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
