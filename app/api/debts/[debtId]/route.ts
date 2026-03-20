import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import { getDebtById, updateDebt } from "@/lib/debts/service";
import { updateDebtSchema } from "@/lib/validations/debts";

type Params = {
  params: Promise<{
    debtId: string;
  }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const { debtId } = await params;
    const debt = await getDebtById(debtId);

    return NextResponse.json({ data: debt });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося отримати борг";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const { debtId } = await params;
    const body = await request.json();
    const parsedBody = updateDebtSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані боргу",
          details: parsedBody.error.flatten(),
        },
        { status: 422 },
      );
    }

    const debt = await updateDebt(profile, debtId, parsedBody.data);

    return NextResponse.json({ data: debt });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося оновити борг";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
