# Borgiv Marketplace Handoff

## Purpose

Этот файл нужен как единая точка входа для другого агента. В нем собраны:

- продуктовая логика проекта;
- текущая backend-архитектура;
- текущая frontend-структура;
- ключевые куски кода;
- API-контракты;
- модель данных;
- что уже работает;
- что сознательно отключено;
- что делать дальше.

## Product Logic

Проект: маркетплейс продажи долговых обязательств.

Роли:

- `creditor`:
  - создает аккаунт;
  - публикует долг;
  - добавляет документы;
  - рассматривает предложения;
  - принимает или отклоняет предложения;
  - закрывает сделку;
  - видит `gross / fee / net`.
- `buyer`:
  - создает аккаунт;
  - смотрит каталог;
  - фильтрует долги;
  - подает запрос на доступ к `Data Room`;
  - отправляет предложение.
- `admin`:
  - имеет полный backend access;
  - может читать и управлять сущностями как системный пользователь.

Текущие business rules:

- `KYC` пока отключен как рабочий сценарий.
- платежи пока отключены.
- платформа не принимает деньги.
- платформа не делает эквайринг.
- платформа не завершает оплату.
- комиссия платформы `10%` удерживается из суммы сделки.
- продавец получает `90%`.

Пример:

- `sale_price = 700000`
- `platform_fee_amount = 70000`
- `seller_net_amount = 630000`

## MVP Scope That Works In Code

Уже реализовано в backend:

- регистрация аккаунта;
- вход по email/password;
- cookie session;
- профиль пользователя;
- создание карточек долгов;
- обновление карточек долгов;
- публичный список долгов;
- фильтры по каталогу;
- предложения покупателя;
- принятие и отклонение предложений;
- закрытие accepted proposal;
- начисление `billing_entries`;
- `Data Room` metadata;
- запросы доступа к документам;
- проверка доступа к документам;
- audit logging;
- тестовые данные через `Prisma seed`.

Не реализовано или не доведено до production-ready:

- реальный `KYC/KYB`;
- реальные платежи;
- генерация договора цессии;
- полноценная admin moderation панель в backend;
- email notifications через `Resend`;
- настоящий file storage adapter для production вместо metadata-first `fileUrl` подхода.

## Runtime Architecture

Текущая архитектура:

- `Next.js App Router`
- `TypeScript`
- `Prisma`
- `PostgreSQL`
- `Railway Postgres` как целевой runtime для БД
- cookies-based session auth

Принцип:

- backend больше не зависит от `Supabase`;
- auth свой;
- данные лежат в PostgreSQL через `Prisma`;
- frontend вызывает `app/api/*` routes.

## Environment Variables

Нужны:

- `DATABASE_URL`
- `SESSION_SECRET`
- `SENSITIVE_DATA_ENCRYPTION_KEY`

Опционально:

- `RESEND_API_KEY`

Файл-пример:

- `.env.local.example`

## Database Model

Основная схема находится в:

- `prisma/schema.prisma`

Главные модели:

- `User`
- `Session`
- `Profile`
- `Debt`
- `DebtSensitiveData`
- `DataRoomDocument`
- `AccessRequest`
- `ProposalRequest`
- `BillingEntry`
- `AuditLog`
- `Complaint`

Ключевая идея:

- `User` хранит auth;
- `Profile` хранит роль и бизнес-поля;
- `Session` хранит server-side сессии;
- `Debt` хранит карточку долга;
- `DebtSensitiveData` хранит шифрованные поля должника;
- `ProposalRequest` хранит офферы;
- `BillingEntry` хранит начисленную success fee запись;
- `DataRoomDocument` хранит документ и его доступ;
- `AccessRequest` хранит запрос покупателя на документы;
- `AuditLog` фиксирует важные действия.

Ключевой фрагмент схемы:

```prisma
model Debt {
  id                String      @id @default(cuid())
  creditorId        String      @map("creditor_id")
  title             String
  description       String
  totalDebtAmount   Decimal     @db.Decimal(14, 2) @map("total_debt_amount")
  salePrice         Decimal     @db.Decimal(14, 2) @map("sale_price")
  platformFeeAmount Decimal     @db.Decimal(14, 2) @map("platform_fee_amount")
  sellerNetAmount   Decimal     @db.Decimal(14, 2) @map("seller_net_amount")
  currency          String      @default("UAH")
  category          String
  status            DebtStatus  @default(draft)
  country           String      @default("Ukraine")
  sensitiveData     DebtSensitiveData?
  documents         DataRoomDocument[]
  accessRequests    AccessRequest[]
  proposals         ProposalRequest[]
  billingEntries    BillingEntry[]
}
```

## Auth Logic

Auth реализован как `credentials auth`:

- signup создает `User`;
- вместе с ним создает `Profile`;
- пароль хешируется через `bcryptjs`;
- после signup/login создается запись в `Session`;
- в cookie пишется `borgiv_session`;
- `getCurrentSession()` и `getCurrentProfile()` читают текущего пользователя через cookie и БД.

Ключевой код signup/login:

```ts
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
```

```ts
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

  const passwordHash = await hashPassword(parsedInput.data.password);

  const user = await db.user.create({
    data: {
      email: parsedInput.data.email,
      passwordHash,
      profile: {
        create: {
          role: parsedInput.data.role,
          fullNameOrCompany: parsedInput.data.fullNameOrCompany,
          edrpou: parsedInput.data.edrpou || null,
          contact: parsedInput.data.contact,
          verificationStatus: "pending",
          acceptedTermsAt: new Date(),
          acceptedPrivacyAt: new Date(),
        },
      },
    },
  });

  await createSession(user.id);
  redirect(`/onboarding?email=${encodeURIComponent(parsedInput.data.email)}`);
}
```

Session logic:

```ts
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
```

## Debt Logic

Debt logic lives in:

- `lib/debts/service.ts`

Что делает:

- список публичных долгов;
- список долгов текущего кредитора;
- создание долга;
- обновление долга;
- шифрование sensitive данных;
- расчет seller economics;
- аудит create/update;
- фильтры по каталогу.

Фильтры каталога:

- `minSalePrice`
- `maxSalePrice`
- `country`
- `category`
- `status`

Ключевой код фильтрации:

```ts
export async function listPublicDebts(filters: DebtListFilters = {}) {
  const debts = await db.debt.findMany({
    where: {
      status: filters.status ?? "active",
      country: filters.country,
      category: filters.category,
      salePrice: {
        gte: filters.minSalePrice,
        lte: filters.maxSalePrice,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return debts.map(serializeDebt);
}
```

Ключевой код расчета fee при создании:

```ts
const economics = calculateSuccessFee(payload.salePrice);
const debt = await db.debt.create({
  data: {
    creditorId: profile.id,
    title: payload.title,
    description: payload.description,
    totalDebtAmount: payload.totalDebtAmount,
    salePrice: payload.salePrice,
    platformFeeAmount: economics.platformFeeAmount,
    sellerNetAmount: economics.sellerNetAmount,
    currency: payload.currency,
    category: payload.category,
    status: payload.status,
    country: payload.country,
  },
});
```

## Sensitive Debtor Data Logic

Sensitive fields:

- debtor name
- debtor contacts
- debtor address

Они не лежат в открытом виде. Используется:

- `lib/crypto/encryption.ts`

Подход:

- AES-256-GCM;
- ключ берется из `SENSITIVE_DATA_ENCRYPTION_KEY`;
- в таблице хранится encrypted payload.

## Proposal Logic

Proposal logic lives in:

- `lib/proposals/service.ts`

Поддерживаются сценарии:

- buyer создает proposal;
- creditor/admin принимает proposal;
- creditor/admin отклоняет proposal;
- после `accepted` долг переходит в `negotiation`;
- после закрытия создается `billingEntry`;
- долг переводится в `closed`.

Ключевой код создания:

```ts
const economics = calculateSuccessFee(payload.offeredAmount);
const proposal = await db.proposalRequest.create({
  data: {
    debtId: payload.debtId,
    buyerId: profile.id,
    offeredAmount: payload.offeredAmount,
    platformFeeAmount: economics.platformFeeAmount,
    sellerNetAmount: economics.sellerNetAmount,
    comment: payload.comment ?? null,
    status: "pending",
  },
});
```

Ключевой код закрытия сделки:

```ts
const economics = calculateSuccessFee(Number(proposal.offeredAmount));
const billingEntry = await db.billingEntry.create({
  data: {
    debtId: debt.id,
    proposalId,
    creditorId: debt.creditorId,
    grossSaleAmount: economics.grossSaleAmount,
    platformFeeAmount: economics.platformFeeAmount,
    sellerNetAmount: economics.sellerNetAmount,
    status: "accrued",
  },
});

await db.debt.update({
  where: { id: debt.id },
  data: { status: "closed" },
});
```

## Data Room Logic

`Data Room` пока сделан как metadata-first backend:

- у документа есть запись в БД;
- у документа есть `filePath`;
- у документа может быть `fileUrl`;
- доступ определяется бизнес-правилами в backend;
- для приватных документов buyer должен иметь approved `AccessRequest`.

Logic lives in:

- `lib/data-room/service.ts`

Сценарии:

- creditor создает запись документа;
- buyer создает request на доступ;
- creditor approve/reject request;
- buyer или creditor получает доступ к документу;
- все это пишется в audit.

Проверка доступа к документу:

```ts
const debt = await getDebt(document.debtId);
const isOwner = profile.role === "admin" || debt.creditor_id === profile.id;
const isPublic = document.accessLevel === "public";
const approvedAccess = await db.accessRequest.findFirst({
  where: {
    debtId: debt.id,
    buyerId: profile.id,
    status: "approved",
  },
});

if (!isOwner && !isPublic && !approvedAccess) {
  throw new Error("У вас немає доступу до цього документа.");
}
```

Важно:

- сейчас backend не загружает бинарные файлы сам;
- он хранит и выдает metadata и `fileUrl`;
- в production это можно довести через Railway-compatible object storage или S3.

## Audit Logic

Audit lives in:

- `lib/audit/log.ts`

Он пишет события в `audit_logs`.

Используется для:

- `debt.create`
- `debt.update`
- `proposal.create`
- `proposal.accepted`
- `proposal.rejected`
- `deal.closed`
- `document.create`
- `document.view`
- `document.download`
- `access_request.create`
- `access_request.approved`
- `access_request.rejected`

## API Routes

Текущие рабочие backend routes:

- `POST /api/debts`
- `GET /api/debts`
- `PATCH /api/debts/[debtId]`
- `GET /api/debts/[debtId]`
- `POST /api/proposals`
- `PATCH /api/proposals/[proposalId]`
- `POST /api/proposals/[proposalId]/close`
- `GET /api/debts/[debtId]/documents`
- `POST /api/debts/[debtId]/documents`
- `GET /api/debts/[debtId]/access-requests`
- `POST /api/debts/[debtId]/access-requests`
- `PATCH /api/access-requests/[accessRequestId]`
- `GET /api/documents/[documentId]/access`
- `GET /api/health/registration`

Пример route для каталога долгов:

```ts
export async function GET(request: Request) {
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
}
```

## Frontend Logic

Фронтенд пока является shell-слоем и маркетинговой оболочкой.

Главные frontend файлы:

- `app/page.tsx`
- `app/(auth)/login/page.tsx`
- `app/(auth)/register/page.tsx`
- `app/(auth)/onboarding/page.tsx`
- `app/(app)/layout.tsx`
- `app/(app)/dashboard/page.tsx`
- `app/(app)/dashboard/debts/page.tsx`
- `app/(app)/dashboard/proposals/page.tsx`
- `app/(app)/dashboard/admin/page.tsx`

Что уже есть на фронте:

- landing page;
- legal pages;
- auth формы;
- shell dashboard;
- seller economics block;
- premium minimal styling;
- базовая навигация.

Что фронт пока не делает полноценно:

- не подключает все API route в полноценные real-time бизнес-экраны;
- нет полноценных форм создания долга через API;
- нет готового каталога с fetch и state management;
- нет production UI для `Data Room` upload/access management.

Но структура готова для отдельного frontend-агента.

Ключевая идея интерфейса:

- `one action = one screen`;
- seller-facing UI всегда показывает:
  - `цена продажи`
  - `комиссия 10%`
  - `к выплате продавцу`

Landing page уже отражает эту логику:

```tsx
<div className="flex items-center justify-between text-sm">
  <span className="text-white/70">Цена продажи</span>
  <span className="text-lg font-semibold">700 000 UAH</span>
</div>
<div className="flex items-center justify-between text-sm">
  <span className="text-white/70">Комиссия платформы 10%</span>
  <span className="text-lg font-semibold text-[#7dd3fc]">70 000 UAH</span>
</div>
<div className="flex items-center justify-between">
  <span className="text-sm text-white/70">К выплате продавцу</span>
  <span className="text-2xl font-semibold">630 000 UAH</span>
</div>
```

## Seed Data

Seed lives in:

- `prisma/seed.ts`

После запуска:

- `creditor@example.com / Test12345`
- `buyer@example.com / Test12345`
- `admin@example.com / Admin12345`

Seed также создает:

- demo debts;
- demo documents;
- approved access request;
- demo proposal;
- demo audit logs.

## Commands

Нужные команды:

```bash
npm run key:generate
npm run env:check
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run dev
npm run lint
npm run build
```

## What Another Agent Should Do Next

Приоритет 1:

- подключить реальный `DATABASE_URL` от Railway;
- выполнить:
  - `npm run prisma:generate`
  - `npm run prisma:push`
  - `npm run prisma:seed`
- проверить signup/login end-to-end.

Приоритет 2:

- фронтенд-агент должен подключить страницы к текущим API routes:
  - каталог долгов;
  - фильтры;
  - создание долга;
  - proposal flow;
  - Data Room screens.

Приоритет 3:

- доделать production storage strategy:
  - либо `fileUrl` от внешнего storage;
  - либо S3-compatible bucket.

Приоритет 4:

- добавить:
  - document generation;
  - complaints/admin logic;
  - email notifications.

## Known Constraints

- `KYC` отключен намеренно.
- платежи отключены намеренно.
- success fee только учитывается, а не списывается.
- `Data Room` сейчас опирается на `fileUrl` metadata, а не на полностью готовый binary upload pipeline.
- signup реально заработает только после подключения живой PostgreSQL.

## Short Summary

Если коротко:

- backend уже переписан под `Railway Postgres + Prisma`;
- auth свой, без внешнего auth-провайдера;
- core сущности и API уже есть;
- фильтры, предложения, биллинг и Data Room backend уже реализованы;
- frontend пока в состоянии shell + маркетинговых и auth-экранов;
- проект готов для следующего агента, который либо подключит реальную Railway БД, либо продолжит фронтенд и интеграцию.
