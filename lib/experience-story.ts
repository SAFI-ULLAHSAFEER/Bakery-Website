import type { Locale } from "@/lib/i18n";

export type SceneId =
  | "intro"
  | "shop"
  | "guest"
  | "left"
  | "never"
  | "same"
  | "fix"
  | "qr"
  | "scan"
  | "details"
  | "text"
  | "review"
  | "week"
  | "birthday"
  | "later"
  | "returned"
  | "friend"
  | "another"
  | "monday"
  | "broadcast"
  | "orders"
  | "system"
  | "stamp"
  | "stamps"
  | "fullcard"
  | "free";

type OwnerSceneId = Exclude<SceneId, "intro" | "stamp" | "stamps" | "fullcard" | "free">;
type CustomerSceneId =
  | "intro"
  | "guest"
  | "qr"
  | "details"
  | "text"
  | "stamp"
  | "stamps"
  | "birthday"
  | "friend"
  | "fullcard"
  | "free"
  | "system";

export type CaptionWord = { text: string; accent: boolean };
export type StoryCaption = { at: number; words: CaptionWord[] };
export type StoryScene = { id: SceneId; duration: number; label: string; captions: StoryCaption[] };

export type ExperienceFeatureIcon =
  | "qr"
  | "gift"
  | "message"
  | "star"
  | "cake"
  | "points"
  | "users"
  | "chart"
  | "broadcast";

export type ExperienceFeature = { icon: ExperienceFeatureIcon; title: string; text: string };

export type ExperienceCopy = {
  nav: string;
  eyebrow: string;
  title: string;
  intro: string;
  stepWord: string;
  ofWord: string;
  playLabel: string;
  pauseLabel: string;
  replayLabel: string;
  progressLabel: string;
  endKicker: string;
  endTitle: string;
  endText: string;
  endPrimary: string;
  endSecondary: string;
  endTertiary: string;
  featuresKicker: string;
  featuresTitle: string;
  features: ExperienceFeature[];
  systemKicker: string;
  systemTitle: string;
  systemText: string;
  qrTitle: string;
  qrText: string;
  qrCta: string;
  backHome: string;
  teaserKicker: string;
  teaserTitle: string;
  teaserText: string;
  teaserCta: string;
  teaserNote: string;
};

export type ExperienceValues = {
  welcome: number;
  birthday: number;
  points: number;
  stamps: number;
  referral: number;
  validity: number;
  code: string;
};

export const DEFAULT_EXPERIENCE_VALUES: ExperienceValues = {
  welcome: 10,
  birthday: 15,
  points: 10,
  stamps: 10,
  referral: 100,
  validity: 7,
  code: "WELCOME10",
};

export const SCENE_ORDER: OwnerSceneId[] = [
  "shop",
  "guest",
  "left",
  "never",
  "same",
  "fix",
  "qr",
  "scan",
  "details",
  "text",
  "review",
  "week",
  "birthday",
  "later",
  "returned",
  "friend",
  "another",
  "monday",
  "broadcast",
  "orders",
  "system",
];

export const SCENE_DURATIONS: Record<OwnerSceneId, number> = {
  shop: 3.3,
  guest: 3.3,
  left: 3.5,
  never: 3.4,
  same: 3.6,
  fix: 3.6,
  qr: 3.6,
  scan: 3.9,
  details: 4.3,
  text: 4.5,
  review: 4.2,
  week: 4.0,
  birthday: 3.9,
  later: 4.2,
  returned: 4.2,
  friend: 3.9,
  another: 3.7,
  monday: 4.0,
  broadcast: 4.6,
  orders: 3.8,
  system: 5.2,
};

type SceneCopy = { label: string; captions: [number, string][] };

const SCENES_EN: Record<OwnerSceneId, SceneCopy> = {
  shop: { label: "The doors open", captions: [[0, "you opened a *shawarma shop*"]] },
  guest: { label: "First guest", captions: [[0, "your first *guest*"]] },
  left: { label: "Ate and left", captions: [[0, "ate, paid, *left*"]] },
  never: { label: "Never heard from again", captions: [[0, "never heard from *again*"]] },
  same: { label: "The same thing", captions: [[0, "the *same* thing"], [1.9, "then the *new*"]] },
  fix: { label: "One QR code", captions: [[0, "a *year* later"], [1.9, "problem *fixed*"]] },
  qr: { label: "A QR code", captions: [[0, "Emily *walked in*"], [1.8, "a *QR code*"]] },
  scan: { label: "A simple offer", captions: [[0, "a *simple* offer"], [1.7, "so she *scanned*"]] },
  details: { label: "Her details are in", captions: [[0, "her details *are in*"], [2.4, "welcome to the *club*"]] },
  text: { label: "An instant text", captions: [[0, "an *instant* text"], [2.2, "valid *{validity} days*"]] },
  review: { label: "How was it?", captions: [[0, "How was your *experience*?"], [2.2, "a *Google review*"]] },
  week: { label: "A week before", captions: [[0, "a week *before*"], [2.0, "a *special offer*"]] },
  birthday: { label: "Birthday treat", captions: [[0, "free birthday *dessert*"], [2.0, "she won't *forget*"]] },
  later: { label: "Days later", captions: [[0, "{validity} days *later*"], [1.8, "another *message*"]] },
  returned: { label: "She returned", captions: [[0, "she *returned*"], [1.6, "loyalty *points up*"]] },
  friend: { label: "A treat for a friend", captions: [[0, "a special *discount*"], [1.8, "for a *friend*"]] },
  another: { label: "Another customer", captions: [[0, "the *same* process"], [1.8, "another *customer*"]] },
  monday: { label: "A slow Monday", captions: [[0, "a slow *Monday*"], [1.9, "boost *sales*"]] },
  broadcast: { label: "One message", captions: [[0, "write *one message*"], [1.9, "place your *order*"]] },
  orders: { label: "Orders coming in", captions: [[0, "to everyone on your *list*"], [1.6, "orders *coming in*"]] },
  system: { label: "An entire system", captions: [[0, "an entire *system*"], [1.7, "from a *single scan*"]] },
};

const SCENES_FR: Record<OwnerSceneId, SceneCopy> = {
  shop: { label: "Les portes s'ouvrent", captions: [[0, "vous ouvrez votre *shawarma*"]] },
  guest: { label: "Premier client", captions: [[0, "votre premier *client*"]] },
  left: { label: "Mangé et parti", captions: [[0, "mangé, payé, *parti*"]] },
  never: { label: "Plus jamais de nouvelles", captions: [[0, "plus jamais de *nouvelles*"]] },
  same: { label: "Toujours pareil", captions: [[0, "toujours la *même* chose"], [1.9, "puis le *nouveau*"]] },
  fix: { label: "Un QR code", captions: [[0, "un an *plus tard*"], [1.9, "problème *résolu*"]] },
  qr: { label: "Un QR code", captions: [[0, "Emily *entre*"], [1.8, "un *QR code*"]] },
  scan: { label: "Une offre simple", captions: [[0, "une offre *simple*"], [1.7, "elle a *scanné*"]] },
  details: { label: "Ses infos sont là", captions: [[0, "ses infos *sont là*"], [2.4, "bienvenue au *club*"]] },
  text: { label: "Un texto instantané", captions: [[0, "un texto *instantané*"], [2.2, "valable *{validity} jours*"]] },
  review: { label: "C'était comment ?", captions: [[0, "comment était *l'expérience* ?"], [2.2, "un *avis Google*"]] },
  week: { label: "Une semaine avant", captions: [[0, "une semaine *avant*"], [2.0, "une *offre spéciale*"]] },
  birthday: { label: "Cadeau d'anniversaire", captions: [[0, "dessert d'anniversaire *offert*"], [2.0, "elle n'oubliera *pas*"]] },
  later: { label: "Jours plus tard", captions: [[0, "{validity} jours *plus tard*"], [1.8, "un autre *message*"]] },
  returned: { label: "Elle est revenue", captions: [[0, "elle est *revenue*"], [1.6, "les points *grimpent*"]] },
  friend: { label: "Pour un ami", captions: [[0, "une réduction *spéciale*"], [1.8, "pour un *ami*"]] },
  another: { label: "Un autre client", captions: [[0, "le *même* parcours"], [1.8, "un autre *client*"]] },
  monday: { label: "Un lundi calme", captions: [[0, "un lundi *tranquille*"], [1.9, "boostez les *ventes*"]] },
  broadcast: { label: "Un seul message", captions: [[0, "écrivez *un message*"], [1.9, "passez *commande*"]] },
  orders: { label: "Les commandes arrivent", captions: [[0, "à toute votre *liste*"], [1.6, "les commandes *arrivent*"]] },
  system: { label: "Tout un système", captions: [[0, "tout un *système*"], [1.7, "d'un seul *scan*"]] },
};

const SCENES_AR: Record<OwnerSceneId, SceneCopy> = {
  shop: { label: "الأبواب تُفتح", captions: [[0, "فتحت *مطعم شاورما*"]] },
  guest: { label: "أول زبون", captions: [[0, "أول *زبون*"]] },
  left: { label: "أكل ودفع ورحل", captions: [[0, "أكل، دفع، *ورحل*"]] },
  never: { label: "ولم نسمع عنه شيئاً", captions: [[0, "ولم نسمع عنه *شيئاً*"]] },
  same: { label: "نفس الشيء", captions: [[0, "نفس *الشيء*"], [1.9, "ثم *جديد*"]] },
  fix: { label: "رمز QR واحد", captions: [[0, "بعد *عام*"], [1.9, "انتهت *المشكلة*"]] },
  qr: { label: "رمز QR", captions: [[0, "إميلي *دخلت*"], [1.8, "*رمز QR*"]] },
  scan: { label: "عرض بسيط", captions: [[0, "عرض *بسيط*"], [1.7, "فـ *مسحت*"]] },
  details: { label: "بياناتها وصلت", captions: [[0, "بياناتها *وصلت*"], [2.4, "أهلاً بك في *النادي*"]] },
  text: { label: "رسالة فورية", captions: [[0, "رسالة *فورية*"], [2.2, "صالحة *{validity} أيام*"]] },
  review: { label: "كيف كانت التجربة؟", captions: [[0, "كيف كانت *تجربتك*؟"], [2.2, "*تقييم Google*"]] },
  week: { label: "قبل أسبوع", captions: [[0, "قبل *أسبوع*"], [2.0, "*عرض خاص*"]] },
  birthday: { label: "هدية عيد الميلاد", captions: [[0, "حلوى عيد ميلاد *مجانية*"], [2.0, "لن *تنساها*"]] },
  later: { label: "بعد أيام", captions: [[0, "بعد {validity} *أيام*"], [1.8, "رسالة *أخرى*"]] },
  returned: { label: "لقد عادت", captions: [[0, "لقد *عادت*"], [1.6, "نقاط الولاء *ترتفع*"]] },
  friend: { label: "هدية لصديق", captions: [[0, "خصم *خاص*"], [1.8, "لـ *صديق*"]] },
  another: { label: "زبون آخر", captions: [[0, "نفس *الطريقة*"], [1.8, "زبون *آخر*"]] },
  monday: { label: "اثنين هادئ", captions: [[0, "اثنين *هادئ*"], [1.9, "ارفع *المبيعات*"]] },
  broadcast: { label: "رسالة واحدة", captions: [[0, "اكتب *رسالة واحدة*"], [1.9, "اطلب *الآن*"]] },
  orders: { label: "الطلبات تتوالى", captions: [[0, "لكل *قائمتك*"], [1.6, "الطلبات *تتوالى*"]] },
  system: { label: "منظومة كاملة", captions: [[0, "منظومة *كاملة*"], [1.7, "من *مسحة واحدة*"]] },
};

/* ── Customer story: enter → scan → join → treat → stamps → friends → free wrap ── */
export const CUSTOMER_SCENE_ORDER: CustomerSceneId[] = [
  "intro",
  "guest",
  "qr",
  "details",
  "text",
  "stamp",
  "stamps",
  "birthday",
  "friend",
  "fullcard",
  "free",
  "system",
];

const CUSTOMER_DURATIONS: Record<CustomerSceneId, number> = {
  intro: 7.0,
  guest: 3.4,
  qr: 3.9,
  details: 4.4,
  text: 4.6,
  stamp: 4.4,
  stamps: 4.0,
  birthday: 4.0,
  friend: 4.2,
  fullcard: 5.0,
  free: 4.8,
  system: 4.3,
};

const CUSTOMER_SCENES_EN: Record<CustomerSceneId, SceneCopy> = {
  intro: { label: "Welcome to LAAM", captions: [[0, "fresh wraps & falafel, *rolled daily*"], [3.6, "order online, earn stamps — *get rewarded*"]] },
  guest: { label: "Walk in", captions: [[0, "you walk in *hungry*"], [1.9, "leave *happy & rewarded*"]] },
  qr: { label: "The table QR", captions: [[0, "see the QR on *your table*"], [1.9, "one scan — *no app needed*"]] },
  details: { label: "Join in seconds", captions: [[0, "name, number, *birthday*"], [2.3, "10 seconds — *you're in*"]] },
  text: { label: "Welcome treat", captions: [[0, "your welcome treat, *instantly*"], [2.2, "{welcome}% off *your first order*"]] },
  stamp: { label: "Stamp earned", captions: [[0, "every order earns *a stamp*"], [2.0, "one wrap, *one stamp*"]] },
  stamps: { label: "Stamps add up", captions: [[0, "quick lunch? *stamp*"], [1.7, "weekend feast? *stamp*"]] },
  birthday: { label: "Birthday treat", captions: [[0, "birthday month? *we remember*"], [2.0, "a treat *on us*"]] },
  friend: { label: "Bring a friend", captions: [[0, "bring a friend *along*"], [1.9, "you *both* get rewarded"]] },
  fullcard: { label: "Card full", captions: [[0, "{stamps} stamps — *card full*"], [2.3, "your next wrap *is on us*"]] },
  free: { label: "Free wrap", captions: [[0, "free wrap, *on us*"], [2.1, "that's the *LAAM Club*"]] },
  system: { label: "One scan starts it all", captions: [[0, "one scan *starts it all*"], [1.9, "see you at *LAAM*"]] },
};

const CUSTOMER_SCENES_FR: Record<CustomerSceneId, SceneCopy> = {
  intro: { label: "Bienvenue chez LAAM", captions: [[0, "des wraps frais, *roulés chaque jour*"], [3.6, "commandez en ligne, gagnez des tampons — *soyez récompensé*"]] },
  guest: { label: "Bienvenue", captions: [[0, "tu entres avec *la faim*"], [1.9, "tu repars *heureux et récompensé*"]] },
  qr: { label: "Le QR de la table", captions: [[0, "le QR est sur *ta table*"], [1.9, "un scan — *sans application*"]] },
  details: { label: "Inscription en 10 secondes", captions: [[0, "nom, numéro, *anniversaire*"], [2.3, "10 secondes — *c'est fait*"]] },
  text: { label: "Cadeau de bienvenue", captions: [[0, "ton cadeau de bienvenue, *instantané*"], [2.2, "{welcome} % sur *ta première commande*"]] },
  stamp: { label: "Tampon gagné", captions: [[0, "chaque commande = *un tampon*"], [2.0, "un wrap, *un tampon*"]] },
  stamps: { label: "Les tampons s'accumulent", captions: [[0, "un wrap le midi ? *tampon*"], [1.7, "un festin le week-end ? *tampon*"]] },
  birthday: { label: "Cadeau d'anniversaire", captions: [[0, "mois d'anniversaire ? *on y pense*"], [2.0, "une surprise *offerte*"]] },
  friend: { label: "Amène un ami", captions: [[0, "amène un *ami*"], [1.9, "vous êtes *tous les deux* récompensés"]] },
  fullcard: { label: "Carte pleine", captions: [[0, "{stamps} tampons — *carte pleine*"], [2.3, "ton prochain wrap *est pour nous*"]] },
  free: { label: "Wrap offert", captions: [[0, "un wrap offert, *c'est nous*"], [2.1, "c'est ça, le *LAAM Club*"]] },
  system: { label: "Un scan lance tout", captions: [[0, "un scan *lance tout*"], [1.9, "à très vite chez *LAAM*"]] },
};

const CUSTOMER_SCENES_AR: Record<CustomerSceneId, SceneCopy> = {
  intro: { label: "مرحباً بكم في LAAM", captions: [[0, "شاورما وفلافل — *تُلفّ طازجة كل يوم*"], [3.6, "اطلب أونلاين واجمع الأختام — *واحصل على مكافآتك*"]] },
  guest: { label: "أهلاً بك", captions: [[0, "تدخل *جائعاً*"], [1.9, "وتخرج *سعيداً ومعك مكافأة*"]] },
  qr: { label: "رمز الطاولة", captions: [[0, "رمز QR على *طاولتك*"], [1.9, "مسحة واحدة — *بدون تطبيق*"]] },
  details: { label: "سجّل في ثوانٍ", captions: [[0, "الاسم، الرقم، *عيد الميلاد*"], [2.3, "10 ثوانٍ — *وأنت معنا*"]] },
  text: { label: "هدية الترحيب", captions: [[0, "هدية ترحيبك *فوراً*"], [2.2, "خصم {welcome}% على *أول طلب*"]] },
  stamp: { label: "ختم جديد", captions: [[0, "كل طلب يمنحك *ختمة*"], [2.0, "شاورما واحدة، *ختمة واحدة*"]] },
  stamps: { label: "الأختام تتراكم", captions: [[0, "غداء سريع؟ *ختمة*"], [1.7, "عشاء العائلة؟ *ختمة*"]] },
  birthday: { label: "هدية عيد الميلاد", captions: [[0, "شهر عيد ميلادك؟ *نتذكر*"], [2.0, "هدية *منّا*"]] },
  friend: { label: "ادعُ صديقاً", captions: [[0, "ادعُ صديقك *معك*"], [1.9, "*كلاكما* يُكافأ"]] },
  fullcard: { label: "البطاقة كاملة", captions: [[0, "{stamps} أختام — *البطاقة كاملة*"], [2.3, "شاورماك القادمة *علينا*"]] },
  free: { label: "شاورما مجانية", captions: [[0, "شاورما مجانية *علينا*"], [2.1, "هذا هو *نادي LAAM*"]] },
  system: { label: "مسحة واحدة تبدأ كل شيء", captions: [[0, "مسحة واحدة *تبدأ كل شيء*"], [1.9, "نراك في *LAAM*"]] },
};

const COPY: Record<Locale, ExperienceCopy> = {
  en: {
    nav: "Experience",
    eyebrow: "The LAAM Club · in motion",
    title: "From a single *scan*",
    intro:
      "A 90-second story of how one QR code on the table turns a first-time guest into a regular — without you lifting a finger.",
    stepWord: "Step",
    ofWord: "of",
    playLabel: "Play story",
    pauseLabel: "Pause story",
    replayLabel: "Replay story",
    progressLabel: "Story progress",
    endKicker: "That's the system",
    endTitle: "One scan. Every visit. *Coming back.*",
    endText: "Join the LAAM Club at the counter or online — your welcome treat is waiting.",
    endPrimary: "Join the club",
    endSecondary: "See the offers",
    endTertiary: "Loyalty club",
    featuresKicker: "What happens at LAAM",
    featuresTitle: "Every beat in the story, live on this site",
    features: [
      { icon: "qr", title: "Scan the table QR", text: "One scan opens your LAAM Club card — no app to download." },
      { icon: "gift", title: "Welcome treat", text: "{welcome}% off your first wrap with code {code}, applied at checkout." },
      { icon: "message", title: "Instant code", text: "Your welcome code lands in your inbox the moment you join — valid {validity} days." },
      { icon: "star", title: "How was it?", text: "After your meal, a quick rating — and a shortcut to leave us a Google review." },
      { icon: "cake", title: "Birthday treat", text: "{birthday}% off during your birthday month — nobody should forget dessert." },
      { icon: "points", title: "Points on every visit", text: "{points} points per visit, {stamps} stamps fill the card. Rewards unlock automatically." },
      { icon: "users", title: "Share the love", text: "Refer a friend with your code — you both earn {referral} bonus points." },
      { icon: "chart", title: "See it working", text: "Every scan, order and reward tracked in one live dashboard." },
      { icon: "broadcast", title: "One message to everyone", text: "Send a lunch-time deal to your whole list from the admin panel." },
    ],
    systemKicker: "An entire system",
    systemTitle: "From a single scan — to a customer who keeps coming back.",
    systemText:
      "QR & stamps, welcome offers, coupons, birthday treats, reviews, referrals, campaigns and a live dashboard — all connected in one LAAM platform.",
    qrTitle: "Point your camera here",
    qrText: "Scan to open the LAAM Club — or tap the button below.",
    qrCta: "Open the loyalty page",
    backHome: "Back to home",
    teaserKicker: "The LAAM Club · in motion",
    teaserTitle: "From a single *scan*",
    teaserText:
      "Watch a 90-second animated story: how one QR code on the table turns a first guest into a regular.",
    teaserCta: "Play the story",
    teaserNote: "90 sec · no sound needed",
  },
  fr: {
    nav: "Expérience",
    eyebrow: "Le LAAM Club · en mouvement",
    title: "D'un seul *scan*",
    intro:
      "90 secondes pour voir comment un simple QR code sur la table transforme un premier client en habitué — sans que vous leviez le petit doigt.",
    stepWord: "Étape",
    ofWord: "sur",
    playLabel: "Lire l'histoire",
    pauseLabel: "Mettre en pause",
    replayLabel: "Rejouer l'histoire",
    progressLabel: "Progression de l'histoire",
    endKicker: "Voilà le système",
    endTitle: "Un scan. À chaque visite. *De retour.*",
    endText: "Rejoignez le LAAM Club au comptoir ou en ligne — votre cadeau de bienvenue vous attend.",
    endPrimary: "Rejoindre le club",
    endSecondary: "Voir les offres",
    endTertiary: "Club fidélité",
    featuresKicker: "Ce qui se passe chez LAAM",
    featuresTitle: "Chaque étape de l'histoire, en vrai sur ce site",
    features: [
      { icon: "qr", title: "Scannez le QR de la table", text: "Un scan ouvre votre carte LAAM Club — aucune application à installer." },
      { icon: "gift", title: "Cadeau de bienvenue", text: "{welcome} % sur votre premier wrap avec le code {code}, appliqué au paiement." },
      { icon: "message", title: "Code instantané", text: "Votre code arrive dans votre boîte mail dès l'inscription — valable {validity} jours." },
      { icon: "star", title: "C'était comment ?", text: "Après le repas, une note rapide — et un raccourci vers votre avis Google." },
      { icon: "cake", title: "Cadeau d'anniversaire", text: "{birthday} % pendant le mois de votre anniversaire — personne n'oublie le dessert." },
      { icon: "points", title: "Des points à chaque visite", text: "{points} points par visite, {stamps} tampons et la carte est pleine. Les récompenses se débloquent seules." },
      { icon: "users", title: "Partagez avec un ami", text: "Parrainez un ami avec votre code — vous gagnez tous les deux {referral} points bonus." },
      { icon: "chart", title: "Voyez l'effet", text: "Chaque scan, commande et récompense suivis dans un seul tableau de bord." },
      { icon: "broadcast", title: "Un message pour tous", text: "Envoyez une offre du midi à toute votre liste depuis l'admin." },
    ],
    systemKicker: "Tout un système",
    systemTitle: "D'un seul scan — à un client qui revient sans cesse.",
    systemText:
      "QR & tampons, offres de bienvenue, coupons, anniversaires, avis, parrainage, campagnes et tableau de bord — reliés dans une seule plateforme LAAM.",
    qrTitle: "Pointez votre caméra ici",
    qrText: "Scannez pour ouvrir le LAAM Club — ou touchez le bouton ci-dessous.",
    qrCta: "Ouvrir la page fidélité",
    backHome: "Retour à l'accueil",
    teaserKicker: "Le LAAM Club · en mouvement",
    teaserTitle: "D'un seul *scan*",
    teaserText:
      "Regardez une histoire animée de 90 secondes : comment un QR code sur la table transforme un premier client en habitué.",
    teaserCta: "Lire l'histoire",
    teaserNote: "90 s · sans son",
  },
  ar: {
    nav: "التجربة",
    eyebrow: "نادي LAAM · في حركة",
    title: "من *مسحة واحدة*",
    intro:
      "قصة في 90 ثانية: كيف يحوّل رمز QR واحد على الطاولة أول زائر إلى زبون دائم — دون أن ترفع إصبعاً.",
    stepWord: "الخطوة",
    ofWord: "من",
    playLabel: "تشغيل القصة",
    pauseLabel: "إيقاف القصة",
    replayLabel: "إعادة القصة",
    progressLabel: "تقدّم القصة",
    endKicker: "هذه هي المنظومة",
    endTitle: "مسحة واحدة. كل زيارة. *يعود دائماً.*",
    endText: "انضم إلى نادي LAAM عند الكاونتر أو عبر الإنترنت — هدية الترحيب بانتظارك.",
    endPrimary: "انضم إلى النادي",
    endSecondary: "شاهد العروض",
    endTertiary: "نادي الولاء",
    featuresKicker: "ماذا يحدث في LAAM",
    featuresTitle: "كل خطوة في القصة، حيّة على هذا الموقع",
    features: [
      { icon: "qr", title: "امسح رمز الطاولة", text: "مسحة واحدة تفتح بطاقة نادي LAAM — بدون تحميل أي تطبيق." },
      { icon: "gift", title: "هدية الترحيب", text: "خصم {welcome}% على أول شاورما بكود {code}، يُطبَّق عند الدفع." },
      { icon: "message", title: "كود فوري", text: "يصل كود الترحيب إلى بريدك فور انضمامك — صالح لمدة {validity} أيام." },
      { icon: "star", title: "كيف كانت التجربة؟", text: "بعد الوجبة، تقييم سريع — واختصار لترك تقييم على Google." },
      { icon: "cake", title: "هدية عيد الميلاد", text: "خصم {birthday}% في شهر عيد ميلادك — لا أحد ينسى الحلوى." },
      { icon: "points", title: "نقاط مع كل زيارة", text: "{points} نقاط لكل زيارة، و{stamps} أختام تكمل البطاقة. المكافآت تُفتح تلقائياً." },
      { icon: "users", title: "شارك مع صديق", text: "ادعُ صديقاً بكودك — وتربحان {referral} نقطة إضافية." },
      { icon: "chart", title: "شاهد النتيجة", text: "كل مسحة وطلب ومكافأة في لوحة واحدة مباشرة." },
      { icon: "broadcast", title: "رسالة واحدة للجميع", text: "أرسل عرض الغداء لكل قائمتك من لوحة الإدارة." },
    ],
    systemKicker: "منظومة كاملة",
    systemTitle: "من مسحة واحدة — إلى زبون يعود دائماً.",
    systemText:
      "رمز QR والأختام، عروض الترحيب، الكوبونات، أعياد الميلاد، التقييمات، الإحالات، الحملات ولوحة المتابعة — كلها في منصة LAAM واحدة.",
    qrTitle: "وجّه الكاميرا هنا",
    qrText: "امسح الرمز لفتح نادي LAAM — أو اضغط الزر أدناه.",
    qrCta: "افتح صفحة الولاء",
    backHome: "العودة للرئيسية",
    teaserKicker: "نادي LAAM · في حركة",
    teaserTitle: "من *مسحة واحدة*",
    teaserText: "شاهد قصة متحركة في 90 ثانية: كيف يحوّل رمز QR واحد على الطاولة أول زائر إلى زبون دائم.",
    teaserCta: "شغّل القصة",
    teaserNote: "90 ثانية · بدون صوت",
  },
};

const CUSTOMER_COPY: Record<Locale, ExperienceCopy> = {
  en: {
    nav: "Experience",
    eyebrow: "The LAAM Club · how it works",
    title: "From a single *scan*",
    intro: "54 seconds: how the LAAM Club works — scan, eat, collect stamps, bring friends and unlock free treats.",
    stepWord: "Step",
    ofWord: "of",
    playLabel: "Play story",
    pauseLabel: "Pause story",
    replayLabel: "Replay story",
    progressLabel: "Story progress",
    endKicker: "That's the club",
    endTitle: "Scan. Eat. *Get rewarded.*",
    endText: "Join the LAAM Club at your table or online — your welcome treat is waiting.",
    endPrimary: "Join the club",
    endSecondary: "See the offers",
    endTertiary: "Loyalty club",
    featuresKicker: "Your LAAM Club perks",
    featuresTitle: "Every perk in the story — *yours* on every visit",
    features: [
      { icon: "qr", title: "Scan & join", text: "One scan on your table opens your LAAM Club card — no app to download." },
      { icon: "gift", title: "Welcome treat", text: "{welcome}% off your first wrap with code {code}, applied at checkout." },
      { icon: "message", title: "Instant code", text: "Your welcome code lands in your inbox the moment you join — valid {validity} days." },
      { icon: "cake", title: "Birthday treat", text: "{birthday}% off during your birthday month — dessert is on us." },
      { icon: "points", title: "One stamp per order", text: "Every order adds a stamp to your card — {stamps} stamps fill it." },
      { icon: "star", title: "Free wrap on a full card", text: "Collect {stamps} stamps and your next wrap is on us." },
      { icon: "users", title: "Bring a friend", text: "Share your code — your friend gets a treat and you earn {referral} bonus points." },
      { icon: "broadcast", title: "Members-only treats", text: "Surprise offers and seasonal deals just for club members, straight to your inbox." },
      { icon: "chart", title: "Watch your rewards grow", text: "Stamps, points and treats update automatically — nothing to carry or clip." },
    ],
    systemKicker: "The LAAM Club",
    systemTitle: "One scan — and every visit *pays off*.",
    systemText:
      "Scan the QR at your table, earn a stamp with every order, bring your friends along and unlock free treats — all in one LAAM Club card.",
    qrTitle: "Point your camera here",
    qrText: "Scan to open the LAAM Club — or tap the button below.",
    qrCta: "Open the loyalty page",
    backHome: "Back to home",
    teaserKicker: "The LAAM Club · in motion",
    teaserTitle: "From a single *scan*",
    teaserText: "Watch a 54-second animated story: scan, eat, earn stamps — and unlock free treats.",
    teaserCta: "Play the story",
    teaserNote: "54 sec · no sound needed",
  },
  fr: {
    nav: "Expérience",
    eyebrow: "Le LAAM Club · comment ça marche",
    title: "D'un seul *scan*",
    intro:
      "54 secondes : comment marche le LAAM Club — scanner, manger, collectionner des tampons, inviter des amis et débloquer des cadeaux.",
    stepWord: "Étape",
    ofWord: "sur",
    playLabel: "Lire l'histoire",
    pauseLabel: "Mettre en pause",
    replayLabel: "Rejouer l'histoire",
    progressLabel: "Progression de l'histoire",
    endKicker: "C'est ça, le club",
    endTitle: "Scanne. Mange. *Sois récompensé.*",
    endText: "Rejoignez le LAAM Club à votre table ou en ligne — votre cadeau de bienvenue vous attend.",
    endPrimary: "Rejoindre le club",
    endSecondary: "Voir les offres",
    endTertiary: "Club fidélité",
    featuresKicker: "Vos avantages LAAM Club",
    featuresTitle: "Chaque avantage de l'histoire — *le vôtre* à chaque visite",
    features: [
      { icon: "qr", title: "Scannez & rejoignez", text: "Un scan sur votre table ouvre votre carte LAAM Club — aucune application à installer." },
      { icon: "gift", title: "Cadeau de bienvenue", text: "{welcome} % sur votre premier wrap avec le code {code}, appliqué au paiement." },
      { icon: "message", title: "Code instantané", text: "Votre code arrive dans votre boîte mail dès l'inscription — valable {validity} jours." },
      { icon: "cake", title: "Cadeau d'anniversaire", text: "{birthday} % pendant le mois de votre anniversaire — le dessert est pour nous." },
      { icon: "points", title: "Un tampon par commande", text: "Chaque commande ajoute un tampon à votre carte — {stamps} tampons et elle est pleine." },
      { icon: "star", title: "Wrap offert, carte pleine", text: "Remplissez {stamps} tampons et votre prochain wrap est pour nous." },
      { icon: "users", title: "Amenez un ami", text: "Partagez votre code — votre ami reçoit un cadeau et vous gagnez {referral} points bonus." },
      { icon: "broadcast", title: "Offres réservées aux membres", text: "Des offres surprises et des promos saisonnières rien que pour les membres, dans votre boîte mail." },
      { icon: "chart", title: "Vos récompenses en un coup d'œil", text: "Tampons, points et cadeaux se mettent à jour tout seuls — rien à porter ni à coller." },
    ],
    systemKicker: "Le LAAM Club",
    systemTitle: "Un scan — et chaque visite *rapporte*.",
    systemText:
      "Scannez le QR à votre table, gagnez un tampon à chaque commande, invitez vos amis et débloquez des cadeaux — tout dans une seule carte LAAM Club.",
    qrTitle: "Pointez votre caméra ici",
    qrText: "Scannez pour ouvrir le LAAM Club — ou touchez le bouton ci-dessous.",
    qrCta: "Ouvrir la page fidélité",
    backHome: "Retour à l'accueil",
    teaserKicker: "Le LAAM Club · en mouvement",
    teaserTitle: "D'un seul *scan*",
    teaserText:
      "Regardez une histoire animée de 54 secondes : scannez, mangez, gagnez des tampons — et débloquez des cadeaux.",
    teaserCta: "Lire l'histoire",
    teaserNote: "54 s · sans son",
  },
  ar: {
    nav: "التجربة",
    eyebrow: "نادي LAAM · كيف يعمل",
    title: "من *مسحة واحدة*",
    intro: "54 ثانية: كيف يعمل نادي LAAM — امسح، كُل، اجمع الأختام، ادعُ أصدقاءك واحصل على مكافآت مجانية.",
    stepWord: "الخطوة",
    ofWord: "من",
    playLabel: "تشغيل القصة",
    pauseLabel: "إيقاف القصة",
    replayLabel: "إعادة القصة",
    progressLabel: "تقدّم القصة",
    endKicker: "هذا هو النادي",
    endTitle: "امسح. كُل. *واحصل على مكافآتك.*",
    endText: "انضم إلى نادي LAAM على طاولتك أو عبر الإنترنت — هدية الترحيب بانتظارك.",
    endPrimary: "انضم إلى النادي",
    endSecondary: "شاهد العروض",
    endTertiary: "نادي الولاء",
    featuresKicker: "مزاياك في نادي LAAM",
    featuresTitle: "كل ميزة في القصة — *لك* في كل زيارة",
    features: [
      { icon: "qr", title: "امسح وانضم", text: "مسحة واحدة على طاولتك تفتح بطاقة نادي LAAM — بدون تحميل أي تطبيق." },
      { icon: "gift", title: "هدية الترحيب", text: "خصم {welcome}% على أول شاورما بكود {code}، يُطبَّق عند الدفع." },
      { icon: "message", title: "كود فوري", text: "يصل كود الترحيب إلى بريدك فور انضمامك — صالح لمدة {validity} أيام." },
      { icon: "cake", title: "هدية عيد الميلاد", text: "خصم {birthday}% في شهر عيد ميلادك — الحلوى علينا." },
      { icon: "points", title: "ختمة مع كل طلب", text: "كل طلب يضيف ختمة إلى بطاقتك — {stamps} أختام تكملها." },
      { icon: "star", title: "شاورما مجانية عند اكتمال البطاقة", text: "اجمع {stamps} أختام وشاورماك القادمة علينا." },
      { icon: "users", title: "ادعُ صديقاً", text: "شارك كودك — صديقك يحصل على هدية وأنت تربح {referral} نقطة إضافية." },
      { icon: "broadcast", title: "عروض لأعضاء النادي فقط", text: "عروض مفاجئة وصفقات موسمية للأعضاء فقط، تصل إلى بريدك مباشرة." },
      { icon: "chart", title: "مكافآتك تنمو تلقائياً", text: "الأختام والنقاط والمكافآت تتحدث تلقائياً — لا شيء تحمله أو تقصّه." },
    ],
    systemKicker: "نادي LAAM",
    systemTitle: "مسحة واحدة — وكل زيارة *لها مكافأة*.",
    systemText:
      "امسح رمز QR على طاولتك، واكسب ختمة مع كل طلب، وادعُ أصدقاءك واحصل على مكافآت مجانية — كل ذلك في بطاقة نادي LAAM واحدة.",
    qrTitle: "وجّه الكاميرا هنا",
    qrText: "امسح الرمز لفتح نادي LAAM — أو اضغط الزر أدناه.",
    qrCta: "افتح صفحة الولاء",
    backHome: "العودة للرئيسية",
    teaserKicker: "نادي LAAM · في حركة",
    teaserTitle: "من *مسحة واحدة*",
    teaserText: "شاهد قصة متحركة في 54 ثانية: امسح، كُل، اجمع الأختام — واحصل على مكافآت مجانية.",
    teaserCta: "شغّل القصة",
    teaserNote: "54 ثانية · بدون صوت",
  },
};

const SCENE_COPY: Record<Locale, Record<OwnerSceneId, SceneCopy>> = {
  en: SCENES_EN,
  fr: SCENES_FR,
  ar: SCENES_AR,
};

const CUSTOMER_SCENE_COPY: Record<Locale, Record<CustomerSceneId, SceneCopy>> = {
  en: CUSTOMER_SCENES_EN,
  fr: CUSTOMER_SCENES_FR,
  ar: CUSTOMER_SCENES_AR,
};

function fillValues(template: string, values: ExperienceValues): string {
  return template
    .replaceAll("{welcome}", String(values.welcome))
    .replaceAll("{birthday}", String(values.birthday))
    .replaceAll("{points}", String(values.points))
    .replaceAll("{stamps}", String(values.stamps))
    .replaceAll("{referral}", String(values.referral))
    .replaceAll("{validity}", String(values.validity))
    .replaceAll("{code}", values.code);
}

/**
 * Turns "you opened a *shawarma shop*" into word tokens, marking the
 * words wrapped in asterisks as the italic accent phrase.
 */
export function parseCaption(source: string): CaptionWord[] {
  const words: CaptionWord[] = [];
  source.split("*").forEach((segment, index) => {
    const accent = index % 2 === 1;
    for (const text of segment.trim().split(/\s+/)) {
      if (text) words.push({ text, accent });
    }
  });
  return words;
}

/** Plain-text version of a caption (no accent markers, no placeholders). */
export function plainCaption(...tokens: (string | undefined)[]): string {
  return tokens.filter(Boolean).join(" ").replaceAll("*", "");
}

export const EXPERIENCE_NAV: Record<Locale, string> = {
  en: "Experience",
  fr: "Expérience",
  ar: "التجربة",
};

/** Absolute URL encoded into the story QR: the locale's loyalty page on the live site. */export function experienceQrTarget(locale: Locale): string {
  const explicit = (process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL ?? "").trim();
  const base =
    explicit && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(explicit)
      ? explicit.replace(/\/+$/, "")
      : "https://bakery-website-iota-rose.vercel.app";
  return `${base}/${locale}/loyalty`;
}

function fillCopy(raw: ExperienceCopy, values: ExperienceValues): ExperienceCopy {
  return {
    ...raw,
    title: fillValues(raw.title, values),
    intro: fillValues(raw.intro, values),
    endTitle: fillValues(raw.endTitle, values),
    endText: fillValues(raw.endText, values),
    systemTitle: fillValues(raw.systemTitle, values),
    systemText: fillValues(raw.systemText, values),
    teaserTitle: fillValues(raw.teaserTitle, values),
    teaserText: fillValues(raw.teaserText, values),
    features: raw.features.map((feature) => ({
      ...feature,
      title: fillValues(feature.title, values),
      text: fillValues(feature.text, values),
    })),
  };
}

function buildScenes<T extends SceneId>(
  order: T[],
  durations: Record<T, number>,
  sceneCopy: Record<T, SceneCopy>,
  values: ExperienceValues,
): StoryScene[] {
  return order.map((id) => {
    const data = sceneCopy[id];
    return {
      id,
      duration: durations[id],
      label: data.label,
      captions: data.captions.map(([at, source]) => ({
        at,
        words: parseCaption(fillValues(source, values)),
      })),
    };
  });
}

/** Customer-facing story: enter → scan → join → treat → stamps → friends → free wrap. */
export function getExperience(locale: Locale, values: ExperienceValues = DEFAULT_EXPERIENCE_VALUES) {
  const raw = CUSTOMER_COPY[locale] ?? CUSTOMER_COPY.en;
  const sceneCopy = CUSTOMER_SCENE_COPY[locale] ?? CUSTOMER_SCENE_COPY.en;
  return {
    copy: fillCopy(raw, values),
    scenes: buildScenes(CUSTOMER_SCENE_ORDER, CUSTOMER_DURATIONS, sceneCopy, values),
  };
}

/** Detailed owner reference story: the full retention system in 21 beats. */
export function getOwnerExperience(locale: Locale, values: ExperienceValues = DEFAULT_EXPERIENCE_VALUES) {
  const raw = COPY[locale] ?? COPY.en;
  const sceneCopy = SCENE_COPY[locale] ?? SCENE_COPY.en;
  return {
    copy: fillCopy(raw, values),
    scenes: buildScenes(SCENE_ORDER, SCENE_DURATIONS, sceneCopy, values),
  };
}
