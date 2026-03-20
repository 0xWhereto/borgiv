import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import { closeAcceptedProposal } from "@/lib/proposals/service";

type Params = {
  params: Promise<{
    proposalId: string;
  }>;
};

export async function POST(_: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const { proposalId } = await params;
    const billingEntry = await closeAcceptedProposal(profile, proposalId);

    return NextResponse.json({ data: billingEntry }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося закрити угоду";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
