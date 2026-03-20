import { NextResponse } from "next/server";

import { getCurrentProfile } from "@/lib/auth/session";
import { updateAccessRequestStatus } from "@/lib/data-room/service";
import { updateAccessRequestSchema } from "@/lib/validations/data-room";

type Params = {
  params: Promise<{
    accessRequestId: string;
  }>;
};

export async function PATCH(request: Request, { params }: Params) {
  try {
    const profile = await getCurrentProfile();

    if (!profile) {
      return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
    }

    const body = await request.json();
    const parsedBody = updateAccessRequestSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Некоректні дані запиту на доступ",
          details: parsedBody.error.flatten(),
        },
        { status: 422 },
      );
    }

    const { accessRequestId } = await params;
    const accessRequest = await updateAccessRequestStatus(
      profile,
      accessRequestId,
      parsedBody.data.status,
    );

    return NextResponse.json({ data: accessRequest });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не вдалося оновити запит на доступ";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
