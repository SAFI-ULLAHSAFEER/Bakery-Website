export type FallbackCategory = {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  sortOrder: number;
  isActive: boolean;
};

export type NutritionInfo = {
  calories: number; // kcal
  protein: number;  // g
  fiber: number;    // g
};

export type FallbackProduct = {
  id: string;
  slug: string;
  sku: string;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  descEn: string;
  descFr: string;
  descAr: string;
  price: number;
  image: string;
  isFeatured: boolean;
  isAvailable: boolean;
  sortOrder: number;
  categoryId: string;
  allergens: string[];
  nutrition?: NutritionInfo;
  category: FallbackCategory;
};

export const FALLBACK_CATEGORIES: FallbackCategory[] = [
  {
    id: "cat-wraps",
    slug: "wraps",
    nameEn: "Wraps & Plates",
    nameFr: "Wraps & Assiettes",
    nameAr: "راب وأطباق",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "cat-bread-tea",
    slug: "bread-tea",
    nameEn: "Bread & Tea",
    nameFr: "Pain & Thé",
    nameAr: "خبز وشاي",
    sortOrder: 2,
    isActive: true,
  },
];

const wrapsCategory = FALLBACK_CATEGORIES[0];
const breadTeaCategory = FALLBACK_CATEGORIES[1];

export const FALLBACK_PRODUCTS: FallbackProduct[] = [
  {
    id: "prod-chicken-shawarma",
    slug: "chicken-shawarma",
    sku: "LAAM-01",
    nameEn: "Chicken Shawarma",
    nameFr: "Shawarma Poulet",
    nameAr: "شاورما دجاج",
    descEn: "Slow-roasted spiced chicken, garlic sauce, pickles and crisp lettuce wrapped in warm bread.",
    descFr: "Poulet épicé rôti lentement, sauce à l'ail, cornichons et laitue croquante dans un pain chaud.",
    descAr: "دجاج متبل مشوي على مهل مع صلصة الثوم والمخللات والخس المقرمش داخل خبز دافئ.",
    price: 200,
    image: "/brand/products/chicken-shawarma.webp",
    isFeatured: true,
    isAvailable: true,
    sortOrder: 1,
    categoryId: wrapsCategory.id,
    allergens: ["Gluten"],
    nutrition: { calories: 520, protein: 32, fiber: 4 },
    category: wrapsCategory,
  },
  {
    id: "prod-mixed-shawarma",
    slug: "mixed-shawarma",
    sku: "LAAM-02",
    nameEn: "Mixed Shawarma",
    nameFr: "Shawarma Mixte",
    nameAr: "شاورما مشكل",
    descEn: "Tender chicken and spiced beef carved off the spit with tahini, garlic cream and pickles.",
    descFr: "Poulet tendre et bœuf épicé tranchés à la broche avec tahini, crème d'ail et cornichons.",
    descAr: "دجاج طري ولحم متبل مع الطحينة وكريم الثوم والمخللات في لفة واحدة.",
    price: 250,
    image: "/brand/products/mixed-shawarma.webp",
    isFeatured: true,
    isAvailable: true,
    sortOrder: 2,
    categoryId: wrapsCategory.id,
    allergens: ["Gluten", "Sesame"],
    nutrition: { calories: 610, protein: 38, fiber: 4 },
    category: wrapsCategory,
  },
  {
    id: "prod-falafel-wrap",
    slug: "falafel-wrap",
    sku: "LAAM-03",
    nameEn: "Falafel Wrap",
    nameFr: "Wrap Falafel",
    nameAr: "راب فلافل",
    descEn: "Crispy herb falafel balls with creamy hummus, tomatoes, mint and lemon-tahini drizzle.",
    descFr: "Boulettes de falafel croustillantes aux herbes avec houmous crémeux, tomates et tahini au citron.",
    descAr: "فلافل مقرمشة بالأعشاب مع الحمص الكريمي والطماطم والنعناع وصلصة الطحينة بالليمون.",
    price: 130,
    image: "/brand/products/falafel-wrap.webp",
    isFeatured: true,
    isAvailable: true,
    sortOrder: 3,
    categoryId: wrapsCategory.id,
    allergens: ["Gluten", "Sesame"],
    nutrition: { calories: 420, protein: 16, fiber: 8 },
    category: wrapsCategory,
  },
  {
    id: "prod-shawarma-platter",
    slug: "shawarma-platter",
    sku: "LAAM-04",
    nameEn: "Shawarma Platter",
    nameFr: "Assiette Shawarma",
    nameAr: "صحن شاورما",
    descEn: "Generous plate of roasted shawarma served with fries, garlic sauce, salad and warm khubz.",
    descFr: "Assiette généreuse de shawarma rôti avec frites, sauce à l'ail, salade et khubz chaud.",
    descAr: "طبق سخي من الشاورما المشوية مع البطاطس المقلية وصلصة الثوم والسلطة وخبز ساخن.",
    price: 350,
    image: "/brand/products/shawarma-platter.webp",
    isFeatured: true,
    isAvailable: true,
    sortOrder: 4,
    categoryId: wrapsCategory.id,
    allergens: ["Gluten"],
    nutrition: { calories: 780, protein: 48, fiber: 6 },
    category: wrapsCategory,
  },
  {
    id: "prod-khubz-yemeni",
    slug: "khubz-yemeni",
    sku: "LAAM-05",
    nameEn: "Yemeni Khubz",
    nameFr: "Khubz Yéménite",
    nameAr: "خبز يمني",
    descEn: "Golden stone-oven flatbread baked fresh each morning with toasted sesame seeds.",
    descFr: "Pain plat doré cuit au four en pierre chaque matin, parsemé de graines de sésame.",
    descAr: "خبز يمني ذهبي مخبوز طازجاً كل صباح على الحجر مع السمسم المحمص.",
    price: 45,
    image: "/brand/products/khubz-yemeni.webp",
    isFeatured: true,
    isAvailable: true,
    sortOrder: 5,
    categoryId: breadTeaCategory.id,
    allergens: ["Gluten", "Sesame"],
    nutrition: { calories: 180, protein: 6, fiber: 2 },
    category: breadTeaCategory,
  },
  {
    id: "prod-karak-tea",
    slug: "karak-tea",
    sku: "LAAM-06",
    nameEn: "Karak Tea",
    nameFr: "Thé Karak",
    nameAr: "شاي كرك",
    descEn: "Slow-simmered spiced black tea with fragrant cardamom and silky evaporated milk.",
    descFr: "Thé noir épicé mijoté lentement à la cardamome parfumée et au lait concentré.",
    descAr: "شاي أسود مطهو على نار هادئة مع الهيل العطري والحليب المبخر.",
    price: 50,
    image: "/brand/products/karak-tea.webp",
    isFeatured: true,
    isAvailable: true,
    sortOrder: 6,
    categoryId: breadTeaCategory.id,
    allergens: ["Dairy"],
    nutrition: { calories: 90, protein: 3, fiber: 0 },
    category: breadTeaCategory,
  },
];

export function getFallbackCategoriesWithProducts() {
  return FALLBACK_CATEGORIES.map((category) => ({
    ...category,
    products: FALLBACK_PRODUCTS.filter((product) => product.categoryId === category.id),
  }));
}

export function getFallbackProductBySlug(slug: string): FallbackProduct | null {
  return FALLBACK_PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export type FallbackCoupon = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minSpend: number;
  maxUses: number | null;
  validTo: Date;
  isActive: boolean;
};

export type FallbackRewardRule = {
  id: string;
  key: string;
  name: string;
  type: "STAMP_CARD" | "POINTS_REDEEM" | "WELCOME" | "BIRTHDAY" | "REFERRAL" | "OCCASION" | "PROMO";
  validityDays: number;
  isActive: boolean;
};

export function getFallbackCoupons(): FallbackCoupon[] {
  const inSixMonths = new Date();
  inSixMonths.setMonth(inSixMonths.getMonth() + 6);
  const inOneYear = new Date();
  inOneYear.setFullYear(inOneYear.getFullYear() + 1);

  return [
    {
      id: "cpn-laam10",
      code: "LAAM10",
      type: "PERCENT",
      value: 10,
      minSpend: 300,
      maxUses: 200,
      validTo: inOneYear,
      isActive: true,
    },
    {
      id: "cpn-family15",
      code: "FAMILY15",
      type: "PERCENT",
      value: 15,
      minSpend: 650,
      maxUses: 100,
      validTo: inSixMonths,
      isActive: true,
    },
    {
      id: "cpn-wrap50",
      code: "WRAP50",
      type: "FIXED",
      value: 50,
      minSpend: 400,
      maxUses: null,
      validTo: inSixMonths,
      isActive: true,
    },
  ];
}

export const FALLBACK_REWARD_RULES: FallbackRewardRule[] = [
  {
    id: "rule-welcome",
    key: "WELCOME_10",
    name: "Welcome 10% Off",
    type: "WELCOME",
    validityDays: 30,
    isActive: true,
  },
  {
    id: "rule-stamp",
    key: "STAMP_10",
    name: "Free Wrap after 10 Stamps",
    type: "STAMP_CARD",
    validityDays: 90,
    isActive: true,
  },
  {
    id: "rule-birthday",
    key: "BIRTHDAY_15",
    name: "Birthday 15% Treat",
    type: "BIRTHDAY",
    validityDays: 14,
    isActive: true,
  },
];
