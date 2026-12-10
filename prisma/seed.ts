import {
  PrismaClient,
  Role,
  ConsentType,
  OrderChannel,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  StampReason,
  PointsReason,
  RewardType,
  RewardStatus,
  CouponType,
  CampaignChannel,
  CampaignStatus,
  NotificationStatus,
  ReferralStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date();

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261210);
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const round2 = (n: number) => Math.round(n * 100) / 100;
const rid = (len = 8) => crypto.randomBytes(len).toString("hex");
const future = (days: number) => new Date(NOW.getTime() + days * DAY);
const past = (days: number, hour = 12) => {
  const d = new Date(NOW.getTime() - days * DAY);
  d.setHours(hour, randInt(0, 59), 0, 0);
  return d;
};

const CATEGORIES = [
  {
    slug: "shawarma",
    nameEn: "Shawarma & Wraps",
    nameFr: "Chawarma & Wraps",
    nameAr: "شاورما ورابات",
    image: "/brand/shawarma.png",
    sortOrder: 1,
  },
  {
    slug: "bakery",
    nameEn: "Fresh Bakery",
    nameFr: "Boulangerie Fraîche",
    nameAr: "مخبوزات طازجة",
    image: "/brand/bakery.png",
    sortOrder: 2,
  },
  {
    slug: "cakes",
    nameEn: "Cakes & Cupcakes",
    nameFr: "Gâteaux & Cupcakes",
    nameAr: "كيك وكب كيك",
    image: "/brand/cakes.png",
    sortOrder: 3,
  },
  {
    slug: "pastries",
    nameEn: "Pastries & Croissants",
    nameFr: "Pâtisseries & Croissants",
    nameAr: "معجنات وكرواسان",
    image: "/brand/pastries.png",
    sortOrder: 4,
  },
  {
    slug: "pizza",
    nameEn: "Pizza & Savory",
    nameFr: "Pizza & Salés",
    nameAr: "بيتزا ومعجنات مالحة",
    image: "/brand/pizza.png",
    sortOrder: 5,
  },
  {
    slug: "drinks",
    nameEn: "Coffee & Drinks",
    nameFr: "Café & Boissons",
    nameAr: "قهوة ومشروبات",
    image: "/brand/drinks.png",
    sortOrder: 6,
  },
];

const PRODUCTS = [
  { cat: "shawarma", slug: "chicken-shawarma", sku: "SHW-CHK", en: "Chicken Shawarma", fr: "Chawarma Poulet", ar: "شاورما دجاج", descEn: "Marinated chicken, garlic sauce, pickles and fresh khubz, rolled to order.", descFr: "Poulet mariné, sauce à l'ail, cornichons et khubz frais, roulé à la commande.", descAr: "دجاج متبل، صوص الثوم، مخلل وخبز طازج، يُلف عند الطلب.", price: 200, featured: true },
  { cat: "shawarma", slug: "mixed-shawarma", sku: "SHW-MIX", en: "Mixed Shawarma", fr: "Chawarma Mixte", ar: "شاورما مشكلة", descEn: "Chicken and beef shawarma with tahini and crispy onions.", descFr: "Chawarma poulet et bœuf, tahini et oignons croustillants.", descAr: "شاورما دجاج ولحم مع طحينة وبصل مقرمش.", price: 250 },
  { cat: "shawarma", slug: "shawarma-platter", sku: "SHW-PLT", en: "Shawarma Platter", fr: "Assiette Chawarma", ar: "طبق شاورما", descEn: "Generous shawarma portion with bread, salad, fries and sauces.", descFr: "Portion généreuse de chawarma avec pain, salade, frites et sauces.", descAr: "حصة وفيرة من الشاورما مع خبز وسلطة وبطاطس وصلصات.", price: 350, featured: true },
  { cat: "shawarma", slug: "falafel-wrap", sku: "FAL-WRP", en: "Falafel Wrap", fr: "Wrap Falafel", ar: "راب فلافل", descEn: "Crispy falafel, hummus, tahini, tomato and parsley in warm bread.", descFr: "Falafel croustillant, houmous, tahini, tomate et persil dans un pain chaud.", descAr: "فلافل مقرمشة، حمص، طحينة، طماطم وبقدونس في خبز دافئ.", price: 130, featured: true },
  { cat: "shawarma", slug: "falafel-platter", sku: "FAL-PLT", en: "Falafel Platter", fr: "Assiette Falafel", ar: "طبق فلافل", descEn: "Six falafel, hummus, salad and fresh bread.", descFr: "Six falafels, houmous, salade et pain frais.", descAr: "ست فلافل مع حمص وسلطة وخبز طازج.", price: 220 },
  { cat: "bakery", slug: "classic-bread", sku: "BRD-CLS", en: "Classic Bakery Bread", fr: "Pain Classique", ar: "خبز كلاسيكي", descEn: "Soft daily bread baked fresh every morning.", descFr: "Pain moelleux cuit frais chaque matin.", descAr: "خبز طري يُخبز طازجًا كل صباح.", price: 25, featured: true },
  { cat: "bakery", slug: "baguette", sku: "BRD-BAG", en: "French Baguette", fr: "Baguette Française", ar: "خبز باغيت فرنسي", descEn: "Crisp crust, airy crumb — baked twice a day.", descFr: "Croûte croustillante, mie aérée — cuit deux fois par jour.", descAr: "قشرة مقرمشة ولبّ خفيف — يُخبز مرتين يوميًا.", price: 35 },
  { cat: "bakery", slug: "burger-buns", sku: "BRD-BUN", en: "Burger Buns (4 pcs)", fr: "Pains Burger (4 pcs)", ar: "خبز برجر (٤ حبات)", descEn: "Soft sesame buns, perfect for homemade burgers.", descFr: "Pains moelleux au sésame, parfaits pour vos burgers.", descAr: "خبز طري بالسمسم مثالي للبرجر المنزلي.", price: 40 },
  { cat: "bakery", slug: "khubz-yemeni", sku: "BRD-KHZ", en: "Khubz Yemeni Bread", fr: "Pain Khubz Yéménite", ar: "خبز يمني", descEn: "Traditional Yemeni flatbread, baked in our stone oven.", descFr: "Pain plat yéménite traditionnel, cuit dans notre four en pierre.", descAr: "خبز يمني تقليدي يُخبز في فرننا الحجري.", price: 45, featured: true },
  { cat: "cakes", slug: "chocolate-fudge-slice", sku: "CKE-CHF", en: "Chocolate Fudge Slice", fr: "Part de Fondant Chocolat", ar: "قطعة كيك شوكولاتة", descEn: "Rich chocolate sponge with silky fudge frosting.", descFr: "Génoise chocolat riche avec glaçage fondant soyeux.", descAr: "كيكة شوكولاتة غنية بكريمة فدج ناعمة.", price: 120, featured: true },
  { cat: "cakes", slug: "whole-chocolate-cake", sku: "CKE-WCH", en: "Whole Chocolate Cake (8\")", fr: "Gâteau Chocolat Entier (20cm)", ar: "كيكة شوكولاتة كاملة", descEn: "Eight-inch celebration cake, serves 8–10.", descFr: "Gâteau de 20 cm, pour 8 à 10 personnes.", descAr: "كيكة احتفال قطر ٢٠ سم تكفي ٨–١٠ أشخاص.", price: 750 },
  { cat: "cakes", slug: "vanilla-cupcake", sku: "CKE-VAN", en: "Vanilla Cupcake", fr: "Cupcake Vanille", ar: "كب كيك فانيليا", descEn: "Vanilla sponge with Swiss buttercream swirl.", descFr: "Génoise vanille avec crème au beurre suisse.", descAr: "كب كيك فانيليا مع كريمة زبدة سويسرية.", price: 60 },
  { cat: "cakes", slug: "red-velvet-cupcake", sku: "CKE-RVC", en: "Red Velvet Cupcake", fr: "Cupcake Red Velvet", ar: "كب كيك ريد فيلفيت", descEn: "Classic red velvet with cream cheese frosting.", descFr: "Red velvet classique avec glaçage au fromage frais.", descAr: "ريد فيلفيت كلاسيكي مع كريمة الجبن.", price: 70 },
  { cat: "pastries", slug: "butter-croissant", sku: "PAS-CRO", en: "Butter Croissant", fr: "Croissant au Beurre", ar: "كرواسان زبدة", descEn: "Flaky, golden layers baked with French butter.", descFr: "Feuilletage doré au beurre français.", descAr: "طبقات ذهبية هشة مخبوزة بالزبدة الفرنسية.", price: 75, featured: true },
  { cat: "pastries", slug: "danish-pastry", sku: "PAS-DAN", en: "Danish Pastry", fr: "Danoise", ar: "معجنات دنماركية", descEn: "Fruit-topped Danish with vanilla custard.", descFr: "Danoise aux fruits avec crème vanille.", descAr: "معجنات دنماركية بالفواكه وكريمة الفانيليا.", price: 90 },
  { cat: "pastries", slug: "cinnamon-roll", sku: "PAS-CIN", en: "Cinnamon Roll", fr: "Roulé à la Cannelle", ar: "لفافة قرفة", descEn: "Soft swirled roll with cinnamon sugar glaze.", descFr: "Roulé moelleux avec glaçage à la cannelle.", descAr: "لفافة طرية بحلوى القرفة والجليز.", price: 80 },
  { cat: "pastries", slug: "glazed-donut", sku: "PAS-DNT", en: "Glazed Donut", fr: "Beignet Glacé", ar: "دونات مزجج", descEn: "Pillowy donut with a classic sweet glaze.", descFr: "Beignet moelleux avec glaçage sucré classique.", descAr: "دونات ناعم بجليز سكر كلاسيكي.", price: 65 },
  { cat: "pizza", slug: "chicken-pizza", sku: "PIZ-CHK", en: "Chicken Pizza (Small)", fr: "Pizza Poulet (Petite)", ar: "بيتزا دجاج (صغيرة)", descEn: "Chicken, mozzarella, peppers and our house sauce.", descFr: "Poulet, mozzarella, poivrons et notre sauce maison.", descAr: "دجاج وموزاريلا وفلفل وصلصتنا الخاصة.", price: 350 },
  { cat: "pizza", slug: "veg-pizza", sku: "PIZ-VEG", en: "Veg Pizza (Small)", fr: "Pizza Végétarienne (Petite)", ar: "بيتزا خضار (صغيرة)", descEn: "Seasonal vegetables, olives, mozzarella and herbs.", descFr: "Légumes de saison, olives, mozzarella et herbes.", descAr: "خضار موسمية وزيتون وموزاريلا وأعشاب.", price: 300 },
  { cat: "drinks", slug: "arabic-coffee", sku: "DRK-CF", en: "Arabic Coffee", fr: "Café Arabe", ar: "قهوة عربية", descEn: "Cardamom-spiced coffee served the traditional way.", descFr: "Café parfumé à la cardamome servi à la traditionnelle.", descAr: "قهوة بالهيل تُقدم بالطريقة التقليدية.", price: 60 },
  { cat: "drinks", slug: "karak-tea", sku: "DRK-KRK", en: "Karak Tea", fr: "Thé Karak", ar: "شاي كرك", descEn: "Strong milk tea with cardamom and saffron.", descFr: "Thé au lait fort à la cardamome et safran.", descAr: "شاي بالحليب قوي مع الهيل والزعفران.", price: 50, featured: true },
  { cat: "drinks", slug: "fresh-juice", sku: "DRK-JUI", en: "Fresh Juice", fr: "Jus Frais", ar: "عصير طازج", descEn: "Daily fresh-pressed fruit juice.", descFr: "Jus de fruits pressé frais chaque jour.", descAr: "عصير فواكه طازج يوميًا.", price: 90 },
];

const FIRST = ["Aisha", "Mohamed", "Fatima", "Yusuf", "Sara", "Ali", "Zainab", "Omar", "Maryam", "Bilal", "Nadia", "Hassan", "Leila", "Ibrahim", "Amina", "Karim", "Rania", "Samir", "Hafsa", "Tariq", "Jamila", "Adam", "Khadija", "Rachid", "Sofia", "Mehdi", "Noor", "Anas"];
const LAST = ["Ismail", "Jaffar", "Peerbux", "Ramsamy", "Currimjee", "Appadoo", "Bissoondoyal", "Mohamed", "Hossenbux", "Ramgoolam", "Jeetoo", "Naidoo", "Ramsahye", "Lutchman", "Bhewa"];

async function clean() {
  await prisma.reportSnapshot.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.redemption.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.rewardRule.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.stampLedger.deleteMany();
  await prisma.pointsLedger.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.menuCategory.deleteMany();
  await prisma.address.deleteMany();
  await prisma.customerQr.deleteMany();
  await prisma.customerConsent.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.staffUserBranch.deleteMany();
  await prisma.staffUser.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.setting.deleteMany();
}

async function main() {
  console.log("Cleaning database…");
  await clean();

  console.log("Branches…");
  const main = await prisma.branch.create({
    data: {
      code: "PL01",
      name: "Bab-AlYemen — Port Louis",
      address: "Plaine Verte, Port Louis, Mauritius",
      phone: "+230 5812 3456",
      timezone: "Indian/Mauritius",
      hours: {
        mon: "10:00–22:00", tue: "10:00–22:00", wed: "10:00–22:00",
        thu: "10:00–22:00", fri: "14:00–22:00", sat: "10:00–22:00", sun: "10:00–22:00",
      },
      isActive: true,
    },
  });
  await prisma.branch.create({
    data: {
      code: "CP02",
      name: "Bab-AlYemen — Curepipe (Opening 2027)",
      address: "Royal Road, Curepipe, Mauritius",
      phone: "+230 5812 3456",
      timezone: "Indian/Mauritius",
      hours: { mon: "10:00–22:00", tue: "10:00–22:00", wed: "10:00–22:00", thu: "10:00–22:00", fri: "14:00–22:00", sat: "10:00–22:00", sun: "10:00–22:00" },
      isActive: false,
    },
  });

  console.log("Staff & settings…");
  const hash = await bcrypt.hash("Owner#2026", 10);
  const owner = await prisma.staffUser.create({
    data: {
      email: "owner@babalyemen.mu",
      phone: "+230 5812 3456",
      name: "Loai Ismail Jaffar",
      passwordHash: hash,
      role: Role.OWNER,
      permissions: ["all"],
      branches: { create: [{ branchId: main.id }] },
    },
  });
  const staff = await prisma.staffUser.create({
    data: {
      email: "staff@babalyemen.mu",
      phone: "+230 5812 3457",
      name: "Aisha Currimjee",
      passwordHash: await bcrypt.hash("Staff#2026", 10),
      role: Role.STAFF,
      permissions: ["pos", "orders", "customers", "rewards.redeem"],
      branches: { create: [{ branchId: main.id }] },
    },
  });

  const loyaltySettings = {
    pointsPerVisit: 10,
    stampsRequired: 10,
    rewardValidityDays: 90,
    welcomeDiscountPct: 10,
    birthdayDiscountPct: 15,
    referralPoints: 100,
    pointsExpiryDays: 365,
    freeRewardSku: "BRD-CLS",
    freeRewardName: "Classic Bakery Bread",
  };
  await prisma.setting.createMany({
    data: [
      { key: "loyalty", value: loyaltySettings },
      { key: "business", value: { name: "Shawarma Bab-AlYemen", city: "Port Louis", country: "Mauritius", currency: "MUR", phone: "+230 5812 3456", email: "loaijaffar@yahoo.com" } },
    ],
  });

  const rules = {
    welcome: await prisma.rewardRule.create({ data: { key: "WELCOME_10", name: "Welcome 10% Discount", type: RewardType.WELCOME, config: { discountPct: 10 }, validityDays: 90 } }),
    stamps: await prisma.rewardRule.create({ data: { key: "STAMP_10", name: "10 Stamps — Free Bread", type: RewardType.STAMP_CARD, config: { stampsRequired: 10, freeProductSku: "BRD-CLS" }, validityDays: 90 } }),
    birthday: await prisma.rewardRule.create({ data: { key: "BIRTHDAY_15", name: "Birthday 15% Treat", type: RewardType.BIRTHDAY, config: { discountPct: 15 }, validityDays: 30 } }),
    referral: await prisma.rewardRule.create({ data: { key: "REFERRAL_100", name: "Referral — 100 Points", type: RewardType.REFERRAL, config: { points: 100 }, validityDays: 90 } }),
    eid: await prisma.rewardRule.create({ data: { key: "EID_20", name: "Eid Special 20% Off", type: RewardType.OCCASION, config: { discountPct: 20 }, validityDays: 30 } }),
  };

  console.log("Menu…");
  const catMap = new Map<string, string>();
  for (const c of CATEGORIES) {
    const created = await prisma.menuCategory.create({
      data: { slug: c.slug, nameEn: c.nameEn, nameFr: c.nameFr, nameAr: c.nameAr, sortOrder: c.sortOrder },
    });
    catMap.set(c.slug, created.id);
  }
  const products = [];
  for (const [i, p] of PRODUCTS.entries()) {
    const cat = CATEGORIES.find((c) => c.slug === p.cat)!;
    products.push(
      await prisma.product.create({
        data: {
          categoryId: catMap.get(p.cat)!,
          sku: p.sku,
          slug: p.slug,
          nameEn: p.en,
          nameFr: p.fr,
          nameAr: p.ar,
          descEn: p.descEn,
          descFr: p.descFr,
          descAr: p.descAr,
          price: p.price,
          image: cat.image,
          isFeatured: Boolean(p.featured),
          sortOrder: i,
          allergens: p.cat === "bakery" || p.cat === "pastries" ? ["gluten", "milk"] : p.cat === "drinks" ? ["milk"] : ["gluten"],
        },
      })
    );
  }
  console.log("Customers…");
  const customerHash = await bcrypt.hash("Demo#2026", 10);
  const mobiles = new Set<string>();
  while (mobiles.size < 26) mobiles.add(`+23057${String(100000 + Math.floor(rand() * 899999))}`);
  const mobileList = [...mobiles];

  const customers = [];
  for (let i = 0; i < 26; i++) {
    const first = FIRST[i % FIRST.length];
    const last = LAST[i % LAST.length];
    const mobile = i === 0 ? "+23057123456" : mobileList[i];
    const birthMonth = i % 12;
    const birthDate = new Date(1990 + (i % 15), i < 3 ? NOW.getMonth() : birthMonth, (i % 27) + 1);
    const c = await prisma.customer.create({
      data: {
        publicId: `c_${rid(6)}`,
        mobile,
        name: i === 0 ? "Aisha Noor" : `${first} ${last}`,
        email: i === 0 ? "demo@customer.mu" : `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.mu`,
        passwordHash: customerHash,
        homeBranchId: main.id,
        locale: ["en", "fr", "ar"][i % 3],
        birthDate,
        referralCode: `SBA-${rid(4).toUpperCase()}`,
        createdAt: past(randInt(10, 180)),
        qr: { create: { secret: rid(24) } },
        consents: {
          create: [
            { type: ConsentType.TERMS, granted: true },
            { type: ConsentType.DATA_PROCESSING, granted: true },
            { type: ConsentType.MARKETING_WHATSAPP, granted: true },
            { type: ConsentType.MARKETING_EMAIL, granted: i % 4 !== 0 },
            { type: ConsentType.MARKETING_SMS, granted: i % 3 === 0 },
          ],
        },
        addresses: i < 6 ? { create: { line1: `${10 + i} Royal Street`, city: "Port Louis", phone: mobile } } : undefined,
      },
    });
    customers.push(c);
  }
  const demo = customers[0];
  await prisma.customer.update({ where: { id: demo.id }, data: { birthDate: new Date(1994, NOW.getMonth(), NOW.getDate()) } });

  console.log("Orders & ledgers…");
  let orderSeq = 1;
  const lastOrderByCustomer = new Map<string, { at: Date; orderId: string }>();

  for (const [ci, customer] of customers.entries()) {
    const visitCount = ci === 0 ? 17 : randInt(1, 14);
    let stamps = 0;
    let points = 0;
    let spend = 0;
    let lastAt: Date | null = null;

    for (let v = 0; v < visitCount; v++) {
      const at = past(randInt(0, 89), randInt(10, 21));
      const channel = v % 7 === 6 ? OrderChannel.DELIVERY : v % 5 === 4 ? OrderChannel.PICKUP : OrderChannel.POS;
      const chosen = new Set<number>();
      const itemCount = randInt(1, 3);
      const items: { productId: string; nameSnapshot: string; unitPrice: number; quantity: number; lineTotal: number }[] = [];
      while (items.length < itemCount) {
        const idx = Math.floor(rand() * products.length);
        if (chosen.has(idx)) continue;
        chosen.add(idx);
        const p = products[idx];
        const qty = randInt(1, 2);
        items.push({ productId: p.id, nameSnapshot: p.nameEn, unitPrice: Number(p.price), quantity: qty, lineTotal: round2(Number(p.price) * qty) });
      }
      const subtotal = round2(items.reduce((s, i) => s + i.lineTotal, 0));
      const deliveryFee = channel === OrderChannel.DELIVERY ? 50 : 0;
      const total = round2(subtotal + deliveryFee);
      const orderNo = `PL01-${String(orderSeq++).padStart(6, "0")}`;
      const order = await prisma.order.create({
        data: {
          orderNo,
          branchId: main.id,
          customerId: customer.id,
          staffId: channel === OrderChannel.POS ? (v % 3 === 0 ? owner.id : staff.id) : null,
          channel,
          status: OrderStatus.PAID,
          subtotal,
          deliveryFee,
          total,
          paidAt: at,
          createdAt: at,
          items: { create: items },
          payments: {
            create: {
              provider: channel === OrderChannel.POS ? pick([PaymentProvider.CASH, PaymentProvider.CARD_TERMINAL, PaymentProvider.JUICE]) : PaymentProvider.JUICE,
              mode: "SANDBOX",
              status: PaymentStatus.PAID,
              amount: total,
              paidAt: at,
              providerRef: `SBX-${rid(5).toUpperCase()}`,
              rawPayload: { sandbox: true },
            },
          },
        },
      });

      stamps += 1;
      points += loyaltySettings.pointsPerVisit;
      spend += total;
      lastAt = at;
      await prisma.stampLedger.create({
        data: { customerId: customer.id, orderId: order.id, delta: 1, balanceAfter: stamps, reason: StampReason.PURCHASE, staffId: channel === OrderChannel.POS ? staff.id : null, createdAt: at },
      });
      await prisma.pointsLedger.create({
        data: { customerId: customer.id, orderId: order.id, delta: loyaltySettings.pointsPerVisit, balanceAfter: points, reason: PointsReason.PURCHASE, expiresAt: new Date(at.getTime() + 365 * DAY), createdAt: at },
      });

      if (stamps >= loyaltySettings.stampsRequired) {
        stamps -= loyaltySettings.stampsRequired;
        await prisma.stampLedger.create({
          data: { customerId: customer.id, orderId: order.id, delta: -loyaltySettings.stampsRequired, balanceAfter: stamps, reason: StampReason.STAMP_REDEEM, note: "Auto stamp reward", createdAt: at },
        });
        const redeemNow = rand() > 0.3;
        await prisma.reward.create({
          data: {
            customerId: customer.id,
            ruleId: rules.stamps.id,
            code: `SBA-R-${rid(3).toUpperCase()}`,
            status: redeemNow ? RewardStatus.REDEEMED : RewardStatus.AVAILABLE,
            sourceOrderId: order.id,
            periodKey: order.id,
            issuedAt: at,
            expiresAt: new Date(at.getTime() + 90 * DAY),
            redeemedAt: redeemNow ? new Date(at.getTime() + 3 * DAY) : null,
            redemption: redeemNow
              ? {
                  create: {
                    orderId: order.id,
                    branchId: main.id,
                    customerId: customer.id,
                    staffId: staff.id,
                    discountAmount: 25,
                    createdAt: new Date(at.getTime() + 3 * DAY),
                  },
                }
              : undefined,
          },
        });
      }
      lastOrderByCustomer.set(customer.id, { at, orderId: order.id });
    }

    let finalPoints = points;
    if (ci === 0) {
      finalPoints = 320;
      const delta = finalPoints - points;
      if (delta !== 0) {
        await prisma.pointsLedger.create({
          data: { customerId: customer.id, delta, balanceAfter: finalPoints, reason: PointsReason.ADJUSTMENT, staffId: owner.id, note: "Loyalty migration balance" },
        });
      }
      await prisma.reward.create({
        data: {
          customerId: customer.id,
          ruleId: rules.welcome.id,
          code: `SBA-W-${rid(3).toUpperCase()}`,
          status: RewardStatus.AVAILABLE,
          issuedAt: past(5),
          expiresAt: future(85),
        },
      });
    }

    await prisma.customer.update({
      where: { id: customer.id },
      data: {
        stampsBalance: ci === 0 ? 7 : stamps,
        pointsBalance: finalPoints,
        totalVisits: visitCount,
        totalSpend: round2(spend),
        lastVisitAt: lastAt,
      },
    });
  }

  // One welcome reward for every customer
  for (const [i, c] of customers.entries()) {
    if (i === 0) continue;
    await prisma.reward.create({
      data: {
        customerId: c.id,
        ruleId: rules.welcome.id,
        code: `SBA-W-${rid(4).toUpperCase()}`,
        status: i % 4 === 0 ? RewardStatus.EXPIRED : RewardStatus.AVAILABLE,
        issuedAt: past(randInt(10, 100)),
        expiresAt: i % 4 === 0 ? past(5) : future(randInt(5, 80)),
      },
    });
  }

  // Referrals
  console.log("Referrals & coupons…");
  for (let i = 1; i <= 5; i++) {
    await prisma.referral.create({
      data: {
        referrerId: customers[0].id,
        refereeId: customers[i].id,
        code: customers[0].referralCode,
        status: ReferralStatus.COMPLETED,
        completedAt: past(randInt(2, 60)),
        createdAt: past(randInt(61, 90)),
      },
    });
    const referee = customers[i];
    const p = await prisma.customer.findUnique({ where: { id: referee.id } });
    if (p) {
      await prisma.pointsLedger.create({
        data: { customerId: referee.id, delta: 100, balanceAfter: p.pointsBalance + 100, reason: PointsReason.REFERRAL, note: "Referral bonus", createdAt: past(randInt(2, 60)) },
      });
      await prisma.customer.update({ where: { id: referee.id }, data: { pointsBalance: { increment: 100 } } });
    }
  }
  await prisma.pointsLedger.create({ data: { customerId: demo.id, delta: 300, balanceAfter: 620, reason: PointsReason.REFERRAL, note: "5 referral bonuses" } });
  await prisma.customer.update({ where: { id: demo.id }, data: { pointsBalance: 620 } });

  const couponData = [
    { code: "WELCOME10", type: CouponType.PERCENT, value: 10, minSpend: 150, maxUses: 500, validTo: future(120) },
    { code: "SHAWARMA50", type: CouponType.FIXED, value: 50, minSpend: 300, maxUses: 200, validTo: future(45) },
    { code: "WEEKEND15", type: CouponType.PERCENT, value: 15, minSpend: 500, maxUses: 300, validTo: future(30) },
  ];
  for (const c of couponData) await prisma.coupon.create({ data: c });

  console.log("Campaigns & notifications…");
  const campaign1 = await prisma.campaign.create({
    data: {
      name: "Friday Feast — WhatsApp Blast",
      channel: CampaignChannel.WHATSAPP,
      templateKey: "weekly_promo",
      message: "This Friday at Bab-AlYemen: free khubz with every platter! Open 2pm–10pm. Show this message at the counter.",
      audience: "ALL",
      status: CampaignStatus.SENT,
      sentAt: past(3),
      sentCount: 184,
      createdById: owner.id,
    },
  });
  await prisma.campaign.create({
    data: {
      name: "Birthday Treats — Monthly",
      channel: CampaignChannel.EMAIL,
      templateKey: "birthday",
      message: "Happy birthday {{name}}! Enjoy 15% off your next visit this month.",
      audience: "BIRTHDAY_MONTH",
      status: CampaignStatus.SENT,
      sentAt: past(12),
      sentCount: 23,
      createdById: owner.id,
    },
  });
  await prisma.campaign.create({
    data: {
      name: "We Miss You — Win-back",
      channel: CampaignChannel.SMS,
      templateKey: "inactive_winback",
      message: "{{name}}, it's been a while! 100 bonus points when you visit this week. — Bab-AlYemen",
      audience: "INACTIVE_60D",
      status: CampaignStatus.DRAFT,
      createdById: owner.id,
    },
  });

  for (const [i, c] of customers.slice(0, 18).entries()) {
    await prisma.notification.create({
      data: {
        customerId: c.id,
        recipient: c.mobile,
        channel: CampaignChannel.WHATSAPP,
        event: i % 3 === 0 ? "loyalty.reward_earned" : "campaign.weekly_promo",
        payload: { campaign: campaign1.name, message: campaign1.message },
        status: i % 7 === 0 ? NotificationStatus.QUEUED : NotificationStatus.SENT,
        mode: "SANDBOX",
        providerRef: `MSG-${rid(4).toUpperCase()}`,
        createdAt: past(randInt(0, 10)),
      },
    });
  }

  console.log("Reports & audit…");
  for (let m = 3; m >= 1; m--) {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() - m + 1, 1);
    const period = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    await prisma.reportSnapshot.create({
      data: {
        period,
        branchId: main.id,
        data: {
          revenue: randInt(180000, 260000),
          orders: randInt(750, 1100),
          newCustomers: randInt(40, 90),
          returningCustomers: randInt(110, 190),
          repeatRate: round2(45 + rand() * 20),
          rewardsIssued: randInt(80, 160),
          rewardsRedeemed: randInt(45, 100),
          pointsLiability: randInt(25000, 40000),
        },
      },
    });
  }

  const actions = [
    ["staff.adjust_points", "Customer", customers[1].id],
    ["reward.rule_update", "RewardRule", rules.stamps.id],
    ["coupon.create", "Coupon", "SHAWARMA50"],
    ["campaign.send", "Campaign", campaign1.id],
    ["auth.staff_login", "StaffUser", owner.id],
  ];
  for (const [action, entity, entityId] of actions) {
    await prisma.auditLog.create({
      data: { actorType: "STAFF", actorId: owner.id, action, entity, entityId, data: { seeded: true }, createdAt: past(randInt(0, 30)) },
    });
  }

  const counts = await Promise.all([
    prisma.customer.count(),
    prisma.order.count(),
    prisma.reward.count(),
    prisma.product.count(),
  ]);
  console.log(`Seed complete: ${counts[0]} customers, ${counts[1]} orders, ${counts[2]} rewards, ${counts[3]} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
