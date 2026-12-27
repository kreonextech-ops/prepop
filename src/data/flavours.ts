export interface NutritionRow {
  label: string;
  amount: string;
  dailyValue?: string;
  isIndent?: boolean;
  isBold?: boolean;
}

export interface FlavourPack {
  variantId: number;
  label: string;
  price: number;
}

export interface Flavour {
  slug: string;
  name: string;
  shortName: string;
  badgeText: string;
  tagline: string;
  description: string;
  weight: string;
  launchPrice: number;
  variantId: number;
  packs: FlavourPack[];
  themeColor: string;
  accentColor: string;
  softBg: string;
  textOnTheme: string;
  image: string;
  frontImage?: string;
  backImage?: string;
  highlights: string[];
  protein: string;
  fibre: string;
  calories: string;
  profile: {
    crunch: number;
    spice: number;
    tangy: number;
    creamy: number;
  };
  ingredients: string;
  allergen: string;
  servingSize: string;
  nutrition: NutritionRow[];
  quizTags: string[];
}

export const FLAVOURS: Flavour[] = [
  {
    slug: "peri-peri",
    name: "Peri Peri",
    shortName: "Peri Peri",
    badgeText: "Bold & Fiery",
    tagline: "Fiery, Tangy & Irresistibly Crunchy",
    description:
      "Sun-ripened red chillies, aromatic dried garlic, and authentic African peri-peri zest slow-tossed over jumbo handpicked foxnuts.",
    weight: "55g",
    launchPrice: 149,
    variantId: 10000101,
    packs: [
      { variantId: 10000101, label: "1 Pouch", price: 149 },
      { variantId: 10000102, label: "Pack of 4", price: 596 },
      { variantId: 10000103, label: "Pack of 8", price: 1192 },
    ],
    themeColor: "#D73B3A",
    accentColor: "#FAC537",
    softBg: "#FFE8E5",
    textOnTheme: "#FFF8EE",
    image: "/packets/peri-peri.png",
    frontImage: "/packaging/peri-peri-front.jpg",
    backImage: "/packaging/peri-peri-back.jpg",
    highlights: ["Slow-Roasted, Never Fried", "10g Protein / 100g", "Zero Trans Fat"],
    protein: "10g",
    fibre: "3g",
    calories: "512 kcal",
    profile: { crunch: 5, spice: 4, tangy: 5, creamy: 0 },
    ingredients:
      "Foxnut (Makhana), Edible Vegetable Oil (Rice Bran Oil, Olive Oil), Peri Peri Seasoning (Iodized Salt, Sugar, Black Salt, Acidity Regulators, Red Chilli, Turmeric, Black Pepper, Cumin, Dried Garlic & Onion Powder).",
    allergen: "May contain nuts.",
    servingSize: "20g",
    nutrition: [
      { label: "Energy", amount: "512 kcal", dailyValue: "4.8%", isBold: true },
      { label: "Protein", amount: "10g", dailyValue: "-", isBold: true },
      { label: "Carbohydrates", amount: "70g", dailyValue: "-", isBold: true },
      { label: "Total Sugar", amount: "5g", dailyValue: "-", isIndent: true },
      { label: "Dietary Fibre", amount: "3g", dailyValue: "-", isIndent: true },
      { label: "Total Fat", amount: "20g", dailyValue: "6.6%", isBold: true },
      { label: "Trans Fat", amount: "0g", dailyValue: "-", isBold: true },
      { label: "Sodium", amount: "600mg", dailyValue: "6.0%", isBold: true },
    ],
    quizTags: ["spicy", "bold", "party", "late-night"],
  },
  {
    slug: "cheddar-cheese",
    name: "Cheddar Cheese",
    shortName: "Cheddar",
    badgeText: "Crowd Favourite",
    tagline: "Rich, Melty & Velvety Golden Crunch",
    description:
      "A velvety cloud of slow-aged golden cheddar dust melted over fluffy, crunchy lotus pops. Indulgently cheesy without the greasy guilt.",
    weight: "55g",
    launchPrice: 149,
    variantId: 10000201,
    packs: [
      { variantId: 10000201, label: "1 Pouch", price: 149 },
      { variantId: 10000202, label: "Pack of 4", price: 596 },
      { variantId: 10000203, label: "Pack of 8", price: 1192 },
    ],
    themeColor: "#FAC537",
    accentColor: "#F79E1B",
    softBg: "#FFF4CC",
    textOnTheme: "#522C28",
    image: "/packets/cheddar-cheese.png",
    frontImage: "/packaging/cheddar-cheese-front.jpg",
    backImage: "/packaging/cheddar-cheese-back.jpg",
    highlights: ["Real Cheddar Powder", "11.8g Fibre / 100g", "Zero Palm Oil"],
    protein: "7.8g",
    fibre: "11.8g",
    calories: "505 kcal",
    profile: { crunch: 5, spice: 0, tangy: 2, creamy: 5 },
    ingredients:
      "Foxnut (Makhana), Edible Vegetable Oil (Rice Bran Oil, Olive Oil), Cheddar Cheese Seasoning (Sugar, Iodized Salt, Black Salt, Cheese Powder, Milk Solids, Maltodextrin).",
    allergen: "Contains milk. May contain nuts.",
    servingSize: "20g",
    nutrition: [
      { label: "Energy", amount: "505 kcal", dailyValue: "4.8%", isBold: true },
      { label: "Protein", amount: "7.8g", dailyValue: "-", isBold: true },
      { label: "Carbohydrates", amount: "63g", dailyValue: "-", isBold: true },
      { label: "Total Sugar", amount: "3.2g", dailyValue: "-", isIndent: true },
      { label: "Dietary Fibre", amount: "11.8g", dailyValue: "-", isIndent: true },
      { label: "Total Fat", amount: "18.5g", dailyValue: "5.5%", isBold: true },
      { label: "Trans Fat", amount: "0g", dailyValue: "-", isBold: true },
      { label: "Sodium", amount: "290mg", dailyValue: "2.9%", isBold: true },
    ],
    quizTags: ["cheesy", "netflix", "mild", "comfort"],
  },
  {
    slug: "pink-salt",
    name: "Himalayan Pink Salt",
    shortName: "Pink Salt",
    badgeText: "Clean Classic",
    tagline: "Crisp, Mineral-Rich & Effortlessly Savoury",
    description:
      "Handpicked foxnuts slow-roasted in rice bran & olive oil and dusted with pure Himalayan pink rock salt for an everyday crunch.",
    weight: "55g",
    launchPrice: 149,
    variantId: 10000701,
    packs: [
      { variantId: 10000701, label: "1 Pouch", price: 149 },
      { variantId: 10000702, label: "Pack of 4", price: 596 },
      { variantId: 10000703, label: "Pack of 8", price: 1192 },
    ],
    themeColor: "#E1366C",
    accentColor: "#FAC537",
    softBg: "#FFE4EE",
    textOnTheme: "#FFF8EE",
    image: "/packets/himalayan-salt.png",
    frontImage: "/packaging/pink-salt-front.jpg",
    backImage: "/packaging/pink-salt-back.jpg",
    highlights: ["Pure Pink Rock Salt", "0g Added Sugar", "Gluten-Free"],
    protein: "7.8g",
    fibre: "11.2g",
    calories: "510 kcal",
    profile: { crunch: 5, spice: 0, tangy: 1, creamy: 0 },
    ingredients:
      "Foxnut (Makhana), Edible Vegetable Oil (Rice Bran Oil, Olive Oil), Himalayan Pink Rock Salt.",
    allergen: "May contain nuts.",
    servingSize: "25g",
    nutrition: [
      { label: "Energy", amount: "510 kcal", dailyValue: "6.4%", isBold: true },
      { label: "Protein", amount: "7.8g", dailyValue: "-", isBold: true },
      { label: "Carbohydrates", amount: "68g", dailyValue: "-", isBold: true },
      { label: "Added Sugar", amount: "0.0g", dailyValue: "0.0%", isIndent: true },
      { label: "Dietary Fibre", amount: "11.2g", dailyValue: "-", isIndent: true },
      { label: "Total Fat", amount: "22.5g", dailyValue: "8.4%", isBold: true },
      { label: "Trans Fat", amount: "0.0g", dailyValue: "-", isBold: true },
      { label: "Sodium", amount: "315mg", dailyValue: "3.9%", isBold: true },
    ],
    quizTags: ["classic", "desk", "mild", "clean"],
  },
  {
    slug: "cream-and-onion",
    name: "Cream & Onion",
    shortName: "Cream & Onion",
    badgeText: "Smooth & Tangy",
    tagline: "Smooth, Tangy & Irresistibly Creamy",
    description:
      "A velvety swirl of sour cream, sweet white onion powder, and garden parsley gently dusted over slow-roasted lotus pops.",
    weight: "55g",
    launchPrice: 149,
    variantId: 10000801,
    packs: [
      { variantId: 10000801, label: "1 Pouch", price: 149 },
      { variantId: 10000802, label: "Pack of 4", price: 596 },
      { variantId: 10000803, label: "Pack of 8", price: 1192 },
    ],
    themeColor: "#8B1E3F",
    accentColor: "#84CC16",
    softBg: "#F9E2EA",
    textOnTheme: "#FFF8EE",
    image: "/packets/cream-n-onion.png",
    frontImage: "/packaging/cream-and-onion-front.jpg",
    backImage: "/packaging/cream-and-onion-back.jpg",
    highlights: ["14.2g Fibre / 100g", "Real Cream & Parsley", "Zero Trans Fat"],
    protein: "8.6g",
    fibre: "14.2g",
    calories: "440 kcal",
    profile: { crunch: 5, spice: 1, tangy: 4, creamy: 4 },
    ingredients:
      "Foxnut (Makhana), Edible Vegetable Oil (Rice Bran Oil, Olive Oil), Sour Cream & Onion Seasoning (Sugar, Iodized Salt, White Onion Powder, Cheese Powder, Milk Powder, Cream Powder, Parsley Leaves).",
    allergen: "Contains milk. May contain nuts.",
    servingSize: "20g",
    nutrition: [
      { label: "Energy", amount: "440 kcal", dailyValue: "4.8%", isBold: true },
      { label: "Protein", amount: "8.6g", dailyValue: "-", isBold: true },
      { label: "Dietary Fibre", amount: "14.2g", dailyValue: "-", isIndent: true },
      { label: "Carbohydrates", amount: "59.4g", dailyValue: "-", isBold: true },
      { label: "Total Fat", amount: "15.1g", dailyValue: "5.5%", isBold: true },
      { label: "Trans Fat", amount: "0.0g", dailyValue: "-", isBold: true },
      { label: "Cholesterol", amount: "0.0g", dailyValue: "-", isBold: true },
      { label: "Sodium", amount: "567mg", dailyValue: "2.9%", isBold: true },
    ],
    quizTags: ["tangy", "netflix", "creamy", "comfort"],
  },
  {
    slug: "raw-makhana",
    name: "Raw Makhana",
    shortName: "Raw Makhana",
    badgeText: "100% Pure",
    tagline: "100% Pure, Unseasoned & Handpicked",
    description:
      "Jumbo 5-sutta raw foxnuts with zero added oil, zero salt, and zero flavourings. Clean, fasting-friendly, and ready to roast your way.",
    weight: "120g",
    launchPrice: 449,
    variantId: 10000301,
    packs: [
      { variantId: 10000301, label: "1 Pouch", price: 449 },
      { variantId: 10000302, label: "Pack of 2", price: 898 },
      { variantId: 10000303, label: "Pack of 3", price: 1347 },
    ],
    themeColor: "#3CA837",
    accentColor: "#93BF56",
    softBg: "#E3F6E2",
    textOnTheme: "#FFF8EE",
    image: "/packets/raw-makhana-pouch.png",
    highlights: ["Zero Oil & Zero Salt", "14.5g Fibre / 100g", "Vrat / Fasting Friendly"],
    protein: "9.7g",
    fibre: "14.5g",
    calories: "350 kcal",
    profile: { crunch: 5, spice: 0, tangy: 0, creamy: 0 },
    ingredients:
      "Foxnut (Makhana) — 100% Handpicked Lotus Seeds (5-Sutta Grade). Zero added oil, zero salt, zero preservatives.",
    allergen: "Gluten-free. May contain nuts.",
    servingSize: "25g",
    nutrition: [
      { label: "Energy", amount: "350 kcal", dailyValue: "3.5%", isBold: true },
      { label: "Protein", amount: "9.7g", dailyValue: "-", isBold: true },
      { label: "Carbohydrates", amount: "77g", dailyValue: "-", isBold: true },
      { label: "Total Sugar", amount: "0.5g", dailyValue: "-", isIndent: true },
      { label: "Dietary Fibre", amount: "14.5g", dailyValue: "-", isIndent: true },
      { label: "Total Fat", amount: "0.8g", dailyValue: "0.3%", isBold: true },
      { label: "Trans Fat", amount: "0g", dailyValue: "-", isBold: true },
      { label: "Sodium", amount: "120mg", dailyValue: "1.2%", isBold: true },
    ],
    quizTags: ["pure", "gym", "clean", "mild"],
  },
];

export const MARQUEE_ITEMS = [
  "PERI PERI",
  "CHEDDAR CHEESE",
  "HIMALAYAN PINK SALT",
  "CREAM & ONION",
  "RAW MAKHANA",
  "5-SUTTA GRADE",
  "SLOW-ROASTED · NEVER FRIED",
  "ZERO JUNK · JUST CRUNCH",
];
