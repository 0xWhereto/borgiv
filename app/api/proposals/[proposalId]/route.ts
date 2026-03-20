import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import { updateProposalStatus } from "@/lib/proposals/service";
import { updateProposalStatusSchema } from "@/lib/validations/proposals";

type Params = {
  params: Promise<{
    proposalId: string;
  }>;
};

export async function PATCH(request: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const body = await request.json();
    const parsedBody = updateProposalStatusSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані статусу пропозиції",
          details: parsedBody.error.flatten(),
        },
        { status: 422 },
      );
    }

    const { proposalId } = await params;
    const proposal = await updateProposalStatus(profile, proposalId, parsedBody.data.status);

    return NextResponse.json({ data: proposal });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося оновити пропозицію";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
