import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import {
  createDocumentRecord,
  listDebtDocuments,
} from "@/lib/data-room/service";
import { createDocumentUploadSchema } from "@/lib/validations/data-room";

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
    const documents = await listDebtDocuments(debtId);

    return NextResponse.json({ data: documents });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося отримати документи";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const { debtId } = await params;
    const body = await request.json();
    const parsedBody = createDocumentUploadSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані завантаження документа",
          details: parsedBody.error.flatten(),
        },
        { status: 422 },
      );
    }

    const uploadData = await createDocumentRecord(profile, {
      debtId,
      ...parsedBody.data,
    });

    return NextResponse.json({ data: uploadData }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося підготувати завантаження";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
