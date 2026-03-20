import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import { createProposal } from "@/lib/proposals/service";
import { createProposalSchema } from "@/lib/validations/proposals";

export async function POST(request: Request) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const body = await request.json();
    const parsedBody = createProposalSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані пропозиції",
          details: parsedBody.error.flatten(),
        },
        { status: 422 },
      );
    }

    const proposal = await createProposal(profile, parsedBody.data);

    return NextResponse.json({ data: proposal }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося створити пропозицію";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
