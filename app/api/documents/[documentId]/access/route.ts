import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import { createDocumentAccessUrl } from "@/lib/data-room/service";
import { documentAccessSchema } from "@/lib/validations/data-room";

type Params = {
  params: Promise<{
    documentId: string;
  }>;
};

export async function GET(request: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const requestUrl = new URL(request.url);
    const parsedQuery = documentAccessSchema.safeParse({
      disposition: requestUrl.searchParams.get("disposition") ?? "view",
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані доступу до документа",
          details: parsedQuery.error.flatten(),
        },
        { status: 422 },
      );
    }

    const { documentId } = await params;
    const accessUrl = await createDocumentAccessUrl(
      profile,
      documentId,
      parsedQuery.data.disposition,
    );

    return NextResponse.json({ data: accessUrl });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося підготувати доступ до документа";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
