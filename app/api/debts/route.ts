import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import {
  createDebt,
  listOwnDebts,
  listPublicDebts,
} from "@/lib/debts/service";
import { createDebtSchema } from "@/lib/validations/debts";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const scope = url.searchParams.get("scope") ?? "public";
    const minSalePrice = url.searchParams.get("minSalePrice");
    const maxSalePrice = url.searchParams.get("maxSalePrice");
    const country = url.searchParams.get("country") ?? undefined;
    const category = url.searchParams.get("category") ?? undefined;
    const status = url.searchParams.get("status") ?? undefined;

    if (scope === "mine") {
      const profile = await getCurrentProfile();

      if (!profile) {
        return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
      }

      const debts = await listOwnDebts(profile);
      return NextResponse.json({ data: debts });
    }

    const debts = await listPublicDebts({
      minSalePrice: minSalePrice ? Number(minSalePrice) : undefined,
      maxSalePrice: maxSalePrice ? Number(maxSalePrice) : undefined,
      country,
      category,
      status: status as
        | "draft"
        | "active"
        | "negotiation"
        | "closed"
        | "archived"
        | undefined,
    });
    return NextResponse.json({ data: debts });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося отримати борги";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const body = await request.json();
    const parsedBody = createDebtSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані боргу",
          details: parsedBody.error.flatten(),
        },
        { status: 422 },
      );
    }

    const debt = await createDebt(profile, parsedBody.data);

    return NextResponse.json({ data: debt }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося створити борг";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
