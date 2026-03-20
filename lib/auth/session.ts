import { cache } from "react";
import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME } from "@/lib/auth/cookie";
import { db } from "@/lib/db";
import type { ProfileRecord } from "@/lib/types/profile";

export const getCurrentSession = cache(async () => {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionToken) {
    return null;
  }

  const session = await db.session.findUnique({
    where: { token: sessionToken },
    include: {
      user: {
        include: {
          profile: true,
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date()) {
    return null;
  }

  return session;
});

export const getCurrentProfile = cache(async () => {
  const session = await getCurrentSession();

  if (!session?.user.profile) {
    return null;
  }

  const profile = session.user.profile;

  return {
    id: profile.id,
    role: profile.role,
    full_name_or_company: profile.fullNameOrCompany,
    edrpou: profile.edrpou,
    contact: profile.contact,
    verification_status: profile.verificationStatus,
    accepted_terms_at: profile.acceptedTermsAt.toISOString(),
    accepted_privacy_at: profile.acceptedPrivacyAt.toISOString(),
    created_at: profile.createdAt.toISOString(),
    updated_at: profile.updatedAt.toISOString(),
  } as ProfileRecord;
});
