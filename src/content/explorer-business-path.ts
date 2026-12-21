import type { Locale } from "@/i18n/config";
import type { BusinessCategoryId } from "@/lib/entrepreneur-quest/businesses";

export interface ExplorerBusinessShop {
  id: BusinessCategoryId;
  icon: string;
  productIcons: readonly [string, string];
  name: string;
}

interface ExplorerBusinessPathCopy {
  instruction: string;
  ready: string;
  shops: readonly ExplorerBusinessShop[];
}

const shopVisuals: Record<BusinessCategoryId, Pick<ExplorerBusinessShop, "icon" | "productIcons">> = {
  lemonade: { icon: "🍋", productIcons: ["🥤", "🫐🥤"] },
  bakery: { icon: "🧁", productIcons: ["🧁", "🎂"] },
  flowers: { icon: "💐", productIcons: ["🌷", "💐"] },
  bracelets: { icon: "📿", productIcons: ["🔵🟡", "🟣🟢"] },
  produce: { icon: "🥕", productIcons: ["🍎", "🥕"] },
};

function shops(names: Record<BusinessCategoryId, string>): readonly ExplorerBusinessShop[] {
  return (Object.keys(shopVisuals) as BusinessCategoryId[]).map((id) => ({ id, name: names[id], ...shopVisuals[id] }));
}

export const explorerBusinessPath: Record<Locale, ExplorerBusinessPathCopy> = {
  en: { instruction: "Choose a shop", ready: "Ready", shops: shops({ lemonade: "Lemonade", bakery: "Bakery", flowers: "Flowers", bracelets: "Bracelets", produce: "Fruit & veg" }) },
  ro: { instruction: "Alege un magazin", ready: "Gata", shops: shops({ lemonade: "Limonadă", bakery: "Cofetărie", flowers: "Flori", bracelets: "Brățări", produce: "Fructe și legume" }) },
  es: { instruction: "Elige una tienda", ready: "Lista", shops: shops({ lemonade: "Limonada", bakery: "Pastelería", flowers: "Flores", bracelets: "Pulseras", produce: "Fruta y verdura" }) },
  fr: { instruction: "Choisis une boutique", ready: "Prête", shops: shops({ lemonade: "Limonade", bakery: "Pâtisserie", flowers: "Fleurs", bracelets: "Bracelets", produce: "Fruits et légumes" }) },
  de: { instruction: "Wähle einen Laden", ready: "Bereit", shops: shops({ lemonade: "Limonade", bakery: "Bäckerei", flowers: "Blumen", bracelets: "Armbänder", produce: "Obst und Gemüse" }) },
  it: { instruction: "Scegli un negozio", ready: "Pronto", shops: shops({ lemonade: "Limonata", bakery: "Pasticceria", flowers: "Fiori", bracelets: "Braccialetti", produce: "Frutta e verdura" }) },
  pt: { instruction: "Escolhe uma loja", ready: "Pronta", shops: shops({ lemonade: "Limonada", bakery: "Pastelaria", flowers: "Flores", bracelets: "Pulseiras", produce: "Fruta e legumes" }) },
  nl: { instruction: "Kies een winkel", ready: "Klaar", shops: shops({ lemonade: "Limonade", bakery: "Bakkerij", flowers: "Bloemen", bracelets: "Armbanden", produce: "Groente en fruit" }) },
  pl: { instruction: "Wybierz sklep", ready: "Gotowy", shops: shops({ lemonade: "Lemoniada", bakery: "Cukiernia", flowers: "Kwiaty", bracelets: "Bransoletki", produce: "Owoce i warzywa" }) },
};
