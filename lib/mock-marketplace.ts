export type DebtStatus = "active" | "negotiation" | "closed";

export type AccessLevel = "public" | "by_request";

export type DebtLot = {
  id: string;
  title: string;
  slug: string;
  country: string;
  category: string;
  tag: string;
  status: DebtStatus;
  totalDebtAmount: number;
  discountPrice: number;
  maturityDate: string;
  debtorMask: string;
  accessLevel: AccessLevel;
  documentsCount: number;
  requestsCount: number;
  proposalsCount: number;
  stage: string;
  summary: string;
  teaser: string;
  notes: string[];
};

export type ProposalStatus = "pending" | "accepted" | "rejected";

export type ProposalThread = {
  id: string;
  debtId: string;
  buyer: string;
  offeredAmount: number;
  status: ProposalStatus;
  createdAt: string;
  comment: string;
};

export type AdminQueueItem = {
  id: string;
  type: "user_verification" | "listing_review" | "access_request" | "complaint";
  title: string;
  status: "new" | "in_review" | "resolved";
  age: string;
};

export const debtLots: DebtLot[] = [
  {
    id: "debt-kyiv-retail",
    slug: "kyiv-retail-portfolio",
    title: "Роздрібний портфель, Київський регіон",
    country: "Україна",
    category: "Споживчі кредити",
    tag: "Retail",
    status: "active",
    totalDebtAmount: 1000000,
    discountPrice: 700000,
    maturityDate: "2026-09-30",
    debtorMask: "Дані боржника приховані до погодження",
    accessLevel: "by_request",
    documentsCount: 18,
    requestsCount: 5,
    proposalsCount: 3,
    stage: "Публічний лот",
    summary:
      "Портфель споживчої заборгованості з підтвердженою документацією та готовим Data Room для верифікованих покупців.",
    teaser:
      "Портфель споживчої заборгованості з коротким due diligence циклом і готовими документами для перевірки.",
    notes: [
      "Чутливі дані боржника приховані в публічній зоні.",
      "Повний пакет документів відкривається після погодження кредитором.",
      "Оплата проходить напряму між сторонами поза платформою.",
    ],
  },
  {
    id: "debt-odesa-b2b",
    slug: "odesa-b2b-claim",
    title: "B2B-вимога до логістичної компанії",
    country: "Україна",
    category: "Комерційна вимога",
    tag: "B2B",
    status: "negotiation",
    totalDebtAmount: 2450000,
    discountPrice: 1680000,
    maturityDate: "2026-12-15",
    debtorMask: "Дані компанії видно після підтвердження NDA",
    accessLevel: "by_request",
    documentsCount: 11,
    requestsCount: 2,
    proposalsCount: 4,
    stage: "Переговори",
    summary:
      "Комерційна заборгованість із судовим рішенням та історією комунікації. По лоту вже тривають паралельні обговорення.",
    teaser:
      "Комерційний борг із судовим рішенням, який уже привернув кілька пропозицій від покупців.",
    notes: [
      "Є судове рішення та переписка з боржником.",
      "Угоду можна закрити за short-list сценарієм.",
      "Прямий розрахунок відбувається між сторонами.",
    ],
  },
  {
    id: "debt-lviv-collateral",
    slug: "lviv-collateral-case",
    title: "Забезпечене зобов'язання, Львів",
    country: "Україна",
    category: "Забезпечений борг",
    tag: "Secured",
    status: "closed",
    totalDebtAmount: 3200000,
    discountPrice: 2300000,
    maturityDate: "2026-06-01",
    debtorMask: "Лот закрито",
    accessLevel: "public",
    documentsCount: 9,
    requestsCount: 0,
    proposalsCount: 1,
    stage: "Закрито",
    summary:
      "Закритий кейс, який можна використовувати як референс для інтерфейсу завершеної угоди та білінгу.",
    teaser:
      "Архівний кейс із забезпеченням, що підходить як референс по структурі лота та завершенню угоди.",
    notes: [
      "Лот закрито та переведено в архів.",
      "Success fee врахована лише як запис у білінгу.",
      "Платформа не проводила платіж між сторонами.",
    ],
  },
];

export const proposalThreads: ProposalThread[] = [
  {
    id: "prop-001",
    debtId: "debt-kyiv-retail",
    buyer: "ФінКолект Капітал",
    offeredAmount: 680000,
    status: "pending",
    createdAt: "2 години тому",
    comment: "Готовы начать due diligence сразу после открытия полного Data Room.",
  },
  {
    id: "prop-002",
    debtId: "debt-odesa-b2b",
    buyer: "Дельта Рекавері",
    offeredAmount: 1620000,
    status: "accepted",
    createdAt: "Вчора",
    comment: "Принимаем структуру сделки при условии прямого расчета между сторонами.",
  },
  {
    id: "prop-003",
    debtId: "debt-odesa-b2b",
    buyer: "Блек Сі Інвестментс",
    offeredAmount: 1540000,
    status: "rejected",
    createdAt: "3 дні тому",
    comment: "Нужна дополнительная скидка, иначе не подтверждаем предложение.",
  },
];

export const adminQueue: AdminQueueItem[] = [
  {
    id: "adm-001",
    type: "user_verification",
    title: "Проверить KYC пакеты новых покупателей",
    status: "new",
    age: "12 хв",
  },
  {
    id: "adm-002",
    type: "listing_review",
    title: "Промодерировать новый лот с судебными документами",
    status: "in_review",
    age: "46 хв",
  },
  {
    id: "adm-003",
    type: "access_request",
    title: "Подтвердить доступ к Data Room по secured debt",
    status: "new",
    age: "1 год",
  },
  {
    id: "adm-004",
    type: "complaint",
    title: "Проверить жалобу на неполный пакет документов",
    status: "resolved",
    age: "4 год",
  },
];

export function getDebtLotById(idOrSlug: string) {
  return debtLots.find((lot) => lot.id === idOrSlug || lot.slug === idOrSlug);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getSellerEconomics(grossSaleAmount: number) {
  const platformFeeAmount = Math.round(grossSaleAmount * 0.1);
  const sellerNetAmount = grossSaleAmount - platformFeeAmount;

  return {
    grossSaleAmount,
    platformFeeAmount,
    sellerNetAmount,
  };
}

export function getDiscountPercent(totalDebtAmount: number, discountPrice: number) {
  if (!totalDebtAmount) {
    return 0;
  }

  return Math.round((1 - discountPrice / totalDebtAmount) * 100);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function getStatusLabel(status: DebtStatus | ProposalStatus) {
  switch (status) {
    case "active":
      return "Активний";
    case "negotiation":
      return "Переговори";
    case "closed":
      return "Закритий";
    case "pending":
      return "Очікує";
    case "accepted":
      return "Прийнято";
    case "rejected":
      return "Відхилено";
    default:
      return status;
  }
}
