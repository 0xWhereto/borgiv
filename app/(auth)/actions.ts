"use server";

import { redirect } from "next/navigation";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session-manager";
import { db } from "@/lib/db";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";

function getString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function signInAction(formData: FormData) {
  const parsedInput = signInSchema.safeParse({
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  });

  if (!parsedInput.success) {
    redirect("/login?error=Введите email и пароль");
  }

  const { email, password } = parsedInput.data;
  const user = await db.user.findUnique({
    where: { email },
  });

  if (!user) {
    redirect("/login?error=Неверный email или пароль");
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash);

  if (!isValidPassword) {
    redirect("/login?error=Неверный email или пароль");
  }

  await createSession(user.id);

  redirect("/dashboard");
}

export async function signUpAction(formData: FormData) {
  const parsedInput = signUpSchema.safeParse({
    email: getString(formData, "email"),
    password: getString(formData, "password"),
    role: getString(formData, "role"),
    fullNameOrCompany: getString(formData, "full_name_or_company"),
    edrpou: getString(formData, "edrpou"),
    contact: getString(formData, "contact"),
    acceptedTerms: formData.get("accepted_terms") === "on",
    acceptedPrivacy: formData.get("accepted_privacy") === "on",
  });

  if (!parsedInput.success) {
    redirect("/register?error=Необхідно прийняти умови сервісу та політику конфіденційності");
  }

  const {
    email,
    password,
    role,
    fullNameOrCompany,
    edrpou,
    contact,
  } = parsedInput.data;

  const existingUser = await db.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    redirect("/register?error=Пользователь с таким email уже существует");
  }

  const passwordHash = await hashPassword(password);
  const now = new Date();
  const user = await db.user.create({
    data: {
      email,
      passwordHash,
      profile: {
        create: {
          role,
          fullNameOrCompany,
          edrpou: edrpou || null,
          contact,
          verificationStatus: "pending",
          acceptedTermsAt: now,
          acceptedPrivacyAt: now,
        },
      },
    },
  });

  await createSession(user.id);

  redirect(`/onboarding?email=${encodeURIComponent(email)}`);
}
