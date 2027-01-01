"use client";

import {Suspense, useMemo, useState, type ReactNode} from "react";
import {useSearchParams} from "next/navigation";
import {explorerBusinessCategory} from "@/lib/entrepreneur-quest/business-resume";
import {useLocale, useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {useLocalProgress} from "@/lib/local-progress/use-local-progress";
import {useExplorerBusinesses} from "@/lib/entrepreneur-quest/use-explorer-businesses";
import {availableReinvestmentMinorUnits, BUSINESS_CATEGORIES, type BusinessCategoryId} from "@/lib/entrepreneur-quest/businesses";
import {formatCurrency} from "@/lib/currency/format";
import {explorerSpeechLang} from "@/lib/explorer/speech-lang";
import {EXPLORER_BUSINESS_SCENARIOS, OPENING_HOURS} from "@/content/explorer-business-scenarios";

type Copy = {
  title:string;
  choose:string;
  create:string;
  colour:string;
  product:string;
  design:string;
  counter:string;
  price:string;
  practice:string;
  hours:string;
  change:string;
  materials:string;
  customer:string;
  buy:string;
  sell:string;
  retry:string;
  ready:string;
  stuckHint:string;
  tryFree:string;
  reinvest:string;
  reinvested:string;
  shops:string[];
  products:string[];
};

const COPY: Record<string, Copy> = {
  en:{title:"My five shops",choose:"Choose a shop",create:"Open shop",colour:"Choose a colour",product:"Make a product",design:"Choose a design",counter:"Arrange the shop",price:"Set the price",practice:"Practice first",hours:"Choose opening time",change:"Give change",materials:"Prepare materials",customer:"Serve a customer",buy:"Buy materials",sell:"Make a sale",retry:"Try again",ready:"Shop ready",stuckHint:"Not enough coins yet. Try it for free, or come back later.",tryFree:"Try it for free",reinvest:"Grow the shop",reinvested:"Grown",shops:["Lemonade stand","Cake shop","Flower shop","Bracelet shop","Fruit and veg shop"],products:["Lemonade","Cupcake","Flower bunch","Bracelet","Fruit basket"]},
  ro:{title:"Cele cinci magazine",choose:"Alege un magazin",create:"Deschide magazinul",colour:"Alege o culoare",product:"Creează un produs",design:"Alege un model",counter:"Aranjează magazinul",price:"Alege prețul",practice:"Exersează întâi",hours:"Alege ora de deschidere",change:"Dă restul",materials:"Pregătește materialele",customer:"Servește un client",buy:"Cumpără materiale",sell:"Fă o vânzare",retry:"Încearcă din nou",ready:"Magazin pregătit",stuckHint:"Nu ai încă suficiente monede. Exersează gratuit sau revino mai târziu.",tryFree:"Exersează gratuit",reinvest:"Dezvoltă magazinul",reinvested:"Dezvoltat",shops:["Stand de limonadă","Cofetărie","Florărie","Magazin de brățări","Magazin de fructe și legume"],products:["Limonadă","Brioșă","Buchet de flori","Brățară","Coș cu fructe"]},
  es:{title:"Mis cinco tiendas",choose:"Elige una tienda",create:"Abrir tienda",colour:"Elige un color",product:"Crea un producto",design:"Elige un diseño",counter:"Organiza la tienda",price:"Pon el precio",practice:"Practica primero",hours:"Elige la hora de apertura",change:"Da el cambio",materials:"Prepara materiales",customer:"Atiende a un cliente",buy:"Compra materiales",sell:"Haz una venta",retry:"Inténtalo de nuevo",ready:"Tienda lista",stuckHint:"Aún no tienes suficientes monedas. Practica gratis o vuelve más tarde.",tryFree:"Practica gratis",reinvest:"Haz crecer la tienda",reinvested:"Crecido",shops:["Puesto de limonada","Pastelería","Floristería","Tienda de pulseras","Frutería"],products:["Limonada","Magdalena","Ramo de flores","Pulsera","Cesta de fruta"]},
  fr:{title:"Mes cinq boutiques",choose:"Choisis une boutique",create:"Ouvrir la boutique",colour:"Choisis une couleur",product:"Crée un produit",design:"Choisis un modèle",counter:"Organise la boutique",price:"Fixe le prix",practice:"Entraîne-toi d’abord",hours:"Choisis l’heure d’ouverture",change:"Rends la monnaie",materials:"Prépare le matériel",customer:"Sers un client",buy:"Achète le matériel",sell:"Fais une vente",retry:"Réessaie",ready:"Boutique prête",stuckHint:"Pas encore assez de pièces. Entraîne-toi gratuitement ou reviens plus tard.",tryFree:"Entraîne-toi gratuitement",reinvest:"Fais grandir la boutique",reinvested:"Agrandi",shops:["Stand de limonade","Pâtisserie","Fleuriste","Boutique de bracelets","Magasin de fruits et légumes"],products:["Limonade","Petit gâteau","Bouquet","Bracelet","Panier de fruits"]},
  de:{title:"Meine fünf Läden",choose:"Wähle einen Laden",create:"Laden öffnen",colour:"Wähle eine Farbe",product:"Stelle ein Produkt her",design:"Wähle ein Design",counter:"Richte den Laden ein",price:"Lege den Preis fest",practice:"Erst üben",hours:"Wähle die Öffnungszeit",change:"Gib Wechselgeld",materials:"Material vorbereiten",customer:"Kunden bedienen",buy:"Material kaufen",sell:"Verkaufen",retry:"Noch einmal",ready:"Laden bereit",stuckHint:"Noch nicht genug Münzen. Übe kostenlos oder komm später wieder.",tryFree:"Kostenlos üben",reinvest:"Lass den Laden wachsen",reinvested:"Gewachsen",shops:["Limonadenstand","Konditorei","Blumenladen","Armbandladen","Obst- und Gemüseladen"],products:["Limonade","Küchlein","Blumenstrauß","Armband","Obstkorb"]},
  it:{title:"I miei cinque negozi",choose:"Scegli un negozio",create:"Apri il negozio",colour:"Scegli un colore",product:"Crea un prodotto",design:"Scegli un modello",counter:"Sistema il negozio",price:"Scegli il prezzo",practice:"Prima fai pratica",hours:"Scegli l’orario di apertura",change:"Dai il resto",materials:"Prepara i materiali",customer:"Servi un cliente",buy:"Compra materiali",sell:"Fai una vendita",retry:"Riprova",ready:"Negozio pronto",stuckHint:"Non hai ancora abbastanza monete. Fai pratica gratis o torna più tardi.",tryFree:"Fai pratica gratis",reinvest:"Fai crescere il negozio",reinvested:"Cresciuto",shops:["Chiosco di limonata","Pasticceria","Negozio di fiori","Negozio di braccialetti","Negozio di frutta e verdura"],products:["Limonata","Dolcetto","Mazzo di fiori","Braccialetto","Cesto di frutta"]},
  pt:{title:"As minhas cinco lojas",choose:"Escolhe uma loja",create:"Abrir loja",colour:"Escolhe uma cor",product:"Cria um produto",design:"Escolhe um modelo",counter:"Organiza a loja",price:"Define o preço",practice:"Pratica primeiro",hours:"Escolhe a hora de abertura",change:"Dá o troco",materials:"Prepara os materiais",customer:"Atende um cliente",buy:"Compra materiais",sell:"Faz uma venda",retry:"Tenta de novo",ready:"Loja pronta",stuckHint:"Ainda não tens moedas suficientes. Pratica grátis ou volta mais tarde.",tryFree:"Pratica grátis",reinvest:"Faz crescer a loja",reinvested:"Crescido",shops:["Banca de limonada","Pastelaria","Florista","Loja de pulseiras","Loja de frutas e legumes"],products:["Limonada","Bolinho","Ramo de flores","Pulseira","Cesto de fruta"]},
  nl:{title:"Mijn vijf winkels",choose:"Kies een winkel",create:"Open winkel",colour:"Kies een kleur",product:"Maak een product",design:"Kies een ontwerp",counter:"Richt de winkel in",price:"Kies de prijs",practice:"Oefen eerst",hours:"Kies de openingstijd",change:"Geef wisselgeld",materials:"Leg materialen klaar",customer:"Help een klant",buy:"Koop materialen",sell:"Verkoop iets",retry:"Probeer opnieuw",ready:"Winkel klaar",stuckHint:"Nog niet genoeg muntjes. Oefen gratis of kom later terug.",tryFree:"Gratis oefenen",reinvest:"Laat de winkel groeien",reinvested:"Gegroeid",shops:["Limonadekraam","Taartenwinkel","Bloemenwinkel","Armbandjeswinkel","Groente- en fruitwinkel"],products:["Limonade","Cakeje","Boeket","Armbandje","Fruitmand"]},
  pl:{title:"Moje pięć sklepów",choose:"Wybierz sklep",create:"Otwórz sklep",colour:"Wybierz kolor",product:"Zrób produkt",design:"Wybierz wzór",counter:"Ustaw sklep",price:"Ustal cenę",practice:"Najpierw poćwicz",hours:"Wybierz godzinę otwarcia",change:"Wydaj resztę",materials:"Przygotuj materiały",customer:"Obsłuż klienta",buy:"Kup materiały",sell:"Sprzedaj",retry:"Spróbuj ponownie",ready:"Sklep gotowy",stuckHint:"Jeszcze za mało monet. Poćwicz za darmo albo wróć później.",tryFree:"Poćwicz za darmo",reinvest:"Rozwijaj sklep",reinvested:"Rozwinięty",shops:["Stoisko z lemoniadą","Cukiernia","Kwiaciarnia","Sklep z bransoletkami","Warzywniak"],products:["Lemoniada","Babeczka","Bukiet","Bransoletka","Kosz owoców"]},
};

const SHOP_ICONS = ["🍋","🧁","🌻","📿","🍎"];
const PROFIT_COPY: Record<string, {available: string; keep: string; kept: string}> = {
  en: {available: "Profit left", keep: "Keep the coins", kept: "Coins kept"},
  ro: {available: "Profit rămas", keep: "Păstrează monedele", kept: "Monede păstrate"},
  es: {available: "Ganancia restante", keep: "Guarda las monedas", kept: "Monedas guardadas"},
  fr: {available: "Bénéfice restant", keep: "Garde les pièces", kept: "Pièces gardées"},
  de: {available: "Übriger Gewinn", keep: "Münzen behalten", kept: "Münzen behalten"},
  it: {available: "Guadagno rimasto", keep: "Tieni le monete", kept: "Monete tenute"},
  pt: {available: "Lucro que resta", keep: "Guarda as moedas", kept: "Moedas guardadas"},
  nl: {available: "Winst over", keep: "Bewaar de muntjes", kept: "Muntjes bewaard"},
  pl: {available: "Pozostały zysk", keep: "Zatrzymaj monety", kept: "Monety zachowane"},
};
const PRODUCT_ICONS = ["🥤","🧁","💐","📿","🧺"];
const PRODUCE_COPY: Record<string, readonly [string, string, string, string, string]> = {
  en: ["Two customers bought a basket each. One basket is left. Choose the next delivery.", "Order two baskets", "Order three baskets", "One basket would be left again", "Two baskets for two customers"],
  ro: ["Doi clienți au luat câte un coș. A rămas un coș. Alege următoarea comandă.", "Comandă două coșuri", "Comandă trei coșuri", "Ar rămâne din nou un coș", "Două coșuri pentru doi clienți"],
  es: ["Dos clientes compraron una cesta cada uno. Queda una. Elige el próximo pedido.", "Pide dos cestas", "Pide tres cestas", "Volvería a sobrar una cesta", "Dos cestas para dos clientes"],
  fr: ["Deux clients ont acheté un panier chacun. Il en reste un. Choisis la prochaine livraison.", "Commande deux paniers", "Commande trois paniers", "Il resterait encore un panier", "Deux paniers pour deux clients"],
  de: ["Zwei Kunden haben je einen Korb gekauft. Ein Korb ist übrig. Wähle die nächste Lieferung.", "Bestelle zwei Körbe", "Bestelle drei Körbe", "Ein Korb würde wieder übrig bleiben", "Zwei Körbe für zwei Kunden"],
  it: ["Due clienti hanno comprato un cestino ciascuno. Ne resta uno. Scegli il prossimo ordine.", "Ordina due cestini", "Ordina tre cestini", "Avanzerebbe ancora un cestino", "Due cestini per due clienti"],
  pt: ["Dois clientes compraram um cesto cada. Sobrou um. Escolhe a próxima encomenda.", "Encomenda dois cestos", "Encomenda três cestos", "Voltaria a sobrar um cesto", "Dois cestos para dois clientes"],
  nl: ["Twee klanten kochten elk een mand. Er bleef één mand over. Kies de volgende levering.", "Bestel twee manden", "Bestel drie manden", "Er zou weer één mand overblijven", "Twee manden voor twee klanten"],
  pl: ["Dwoje klientów kupiło po koszyku. Został jeden. Wybierz następną dostawę.", "Zamów dwa koszyki", "Zamów trzy koszyki", "Znów zostałby jeden koszyk", "Dwa koszyki dla dwojga klientów"],
};
const BRACELET_COPY: Record<string, readonly [string, string, string, string, string, string, string]> = {
  en: ["Match the sample: circle, diamond, circle", "Circle", "Diamond", "Star", "Compare the middle bead", "Try the diamond", "The bracelet matches"],
  ro: ["Potrivește modelul: cerc, romb, cerc", "Cerc", "Romb", "Stea", "Compară mărgeaua din mijloc", "Încearcă rombul", "Brățara se potrivește"],
  es: ["Copia el modelo: círculo, rombo, círculo", "Círculo", "Rombo", "Estrella", "Compara la cuenta del centro", "Prueba con el rombo", "La pulsera coincide"],
  fr: ["Suis le modèle : cercle, losange, cercle", "Cercle", "Losange", "Étoile", "Compare la perle du milieu", "Essaie le losange", "Le bracelet correspond"],
  de: ["Passe es an das Muster an: Kreis, Raute, Kreis", "Kreis", "Raute", "Stern", "Vergleiche die mittlere Perle", "Versuche die Raute", "Das Armband passt"],
  it: ["Copia il modello: cerchio, rombo, cerchio", "Cerchio", "Rombo", "Stella", "Confronta la perlina centrale", "Prova il rombo", "Il braccialetto corrisponde"],
  pt: ["Segue o modelo: círculo, losango, círculo", "Círculo", "Losango", "Estrela", "Compara a conta do meio", "Experimenta o losango", "A pulseira ficou igual"],
  nl: ["Volg het voorbeeld: cirkel, ruit, cirkel", "Cirkel", "Ruit", "Ster", "Vergelijk de middelste kraal", "Probeer de ruit", "Het armbandje klopt"],
  pl: ["Dopasuj wzór: koło, romb, koło", "Koło", "Romb", "Gwiazdka", "Porównaj środkowy koralik", "Wypróbuj romb", "Bransoletka pasuje"],
};
const FLOWER_COPY: Record<string, readonly [string, string, string, string, string, string, string]> = {
  en: ["The red rose is sold out", "Ask the customer to wait", "Offer a tulip", "Give the tulip", "The customer will wait", "The customer agrees to a tulip", "Tulip delivered"],
  ro: ["Trandafirul roșu s-a vândut", "Roagă clientul să aștepte", "Oferă o lalea", "Dă laleaua", "Clientul așteaptă", "Clientul acceptă laleaua", "Ai dat laleaua"],
  es: ["No quedan rosas rojas", "Pide al cliente que espere", "Ofrece un tulipán", "Entrega el tulipán", "El cliente espera", "El cliente acepta el tulipán", "Tulipán entregado"],
  fr: ["Il n’y a plus de roses rouges", "Demande au client de patienter", "Propose une tulipe", "Donne la tulipe", "Le client attend", "Le client accepte la tulipe", "Tulipe remise"],
  de: ["Die roten Rosen sind ausverkauft", "Bitte den Kunden zu warten", "Biete eine Tulpe an", "Gib dem Kunden die Tulpe", "Der Kunde wartet", "Der Kunde nimmt die Tulpe an", "Tulpe überreicht"],
  it: ["Le rose rosse sono finite", "Chiedi al cliente di aspettare", "Proponi un tulipano", "Consegna il tulipano", "Il cliente aspetta", "Il cliente accetta il tulipano", "Tulipano consegnato"],
  pt: ["Já não há rosas vermelhas", "Pede ao cliente que espere", "Propõe uma tulipa", "Entrega a tulipa", "O cliente espera", "O cliente aceita a tulipa", "Tulipa entregue"],
  nl: ["De rode rozen zijn uitverkocht", "Vraag de klant te wachten", "Bied een tulp aan", "Geef de tulp", "De klant wacht", "De klant wil de tulp", "Tulp gegeven"],
  pl: ["Brakuje czerwonych róż", "Poproś klienta, by poczekał", "Zaproponuj tulipana", "Podaj tulipana", "Klient czeka", "Klient zgadza się na tulipana", "Tulipan podany"],
};
const BAKERY_COPY: Record<string, {order: string; cherry: string; berry: string; retry: string; served: string}> = {
  en: {order:"Now the customer wants a strawberry cupcake", cherry:"Cherry", berry:"Strawberry", retry:"They asked for strawberry. Try again.", served:"Strawberry cupcake served"},
  ro: {order:"Acum clientul vrea o brioșă cu căpșună", cherry:"Cireașă", berry:"Căpșună", retry:"Clientul a cerut căpșună. Mai încearcă.", served:"Ai servit brioșa cu căpșună"},
  es: {order:"Ahora el cliente quiere una magdalena con fresa", cherry:"Cereza", berry:"Fresa", retry:"Pidió fresa. Inténtalo otra vez.", served:"Magdalena con fresa servida"},
  fr: {order:"Le client veut maintenant un gâteau à la fraise", cherry:"Cerise", berry:"Fraise", retry:"Il a demandé une fraise. Réessaie.", served:"Gâteau à la fraise servi"},
  de: {order:"Der Kunde möchte jetzt ein Küchlein mit Erdbeere", cherry:"Kirsche", berry:"Erdbeere", retry:"Gewünscht war Erdbeere. Versuch es noch mal.", served:"Küchlein mit Erdbeere serviert"},
  it: {order:"Ora il cliente vuole un dolcetto con la fragola", cherry:"Ciliegia", berry:"Fragola", retry:"Ha chiesto una fragola. Riprova.", served:"Dolcetto con fragola servito"},
  pt: {order:"Agora o cliente quer um bolinho com morango", cherry:"Cereja", berry:"Morango", retry:"Pediu morango. Tenta de novo.", served:"Bolinho com morango servido"},
  nl: {order:"De klant wil nu een cakeje met aardbei", cherry:"Kers", berry:"Aardbei", retry:"De klant vroeg om aardbei. Probeer opnieuw.", served:"Cakeje met aardbei geserveerd"},
  pl: {order:"Klient chce teraz babeczkę z truskawką", cherry:"Wiśnia", berry:"Truskawka", retry:"Klient prosił o truskawkę. Spróbuj ponownie.", served:"Babeczka z truskawką podana"},
};
const QUEUE_COPY: Record<string, {two: string; one: string; wait: string; waiting: string; served: string}> = {
  en: {two:"Two customers", one:"One customer left", wait:"Ask to wait", waiting:"The customer will wait", served:"Both customers served"},
  ro: {two:"Doi clienți", one:"A mai rămas un client", wait:"Roagă clientul să aștepte", waiting:"Clientul așteaptă", served:"Ambii clienți au fost serviți"},
  es: {two:"Dos clientes", one:"Queda un cliente", wait:"Pide que espere", waiting:"El cliente espera", served:"Dos clientes atendidos"},
  fr: {two:"Deux clients", one:"Il reste un client", wait:"Demande de patienter", waiting:"Le client attend", served:"Deux clients servis"},
  de: {two:"Zwei Kunden", one:"Noch ein Kunde", wait:"Bitte um Geduld", waiting:"Der Kunde wartet", served:"Beide Kunden bedient"},
  it: {two:"Due clienti", one:"Resta un cliente", wait:"Chiedi di aspettare", waiting:"Il cliente aspetta", served:"Due clienti serviti"},
  pt: {two:"Dois clientes", one:"Falta um cliente", wait:"Pede para esperar", waiting:"O cliente espera", served:"Dois clientes atendidos"},
  nl: {two:"Twee klanten", one:"Nog één klant", wait:"Vraag om te wachten", waiting:"De klant wacht", served:"Beide klanten geholpen"},
  pl: {two:"Dwoje klientów", one:"Został jeden klient", wait:"Poproś o chwilę", waiting:"Klient czeka", served:"Dwoje klientów obsłużonych"},
};
const COLORWAYS = [
  {id:"sunshine",colour:"#f4c542"},
  {id:"ocean",colour:"#2aa7a1"},
  {id:"berry",colour:"#d95b82"},
];
const DESIGNS = ["dots","stars","stripes"];
const DESIGN_ICONS = ["⚪","⭐","〰️"];
const COUNTERS = ["wood","bright"];
const COUNTER_ICONS = ["🪵","✨"];

export default function ExplorerBusinessesPage() {
  return <Suspense fallback={null}><ExplorerBusinesses /></Suspense>;
}

function ExplorerBusinesses() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations();
  const copy: Copy = COPY[locale] ?? COPY.en!;
  const profitCopy = PROFIT_COPY[locale] ?? PROFIT_COPY.en!;
  const queueCopy = QUEUE_COPY[locale] ?? QUEUE_COPY.en!;
  const bakeryCopy = BAKERY_COPY[locale] ?? BAKERY_COPY.en!;
  const [produceOrder, produceTwo, produceThree, produceLeftover, produceMatched] = PRODUCE_COPY[locale] ?? PRODUCE_COPY.en!;
  const [braceletOrder, circle, diamond, star, beadHint, beadRetry, braceletDone] = BRACELET_COPY[locale] ?? BRACELET_COPY.en!;
  const [flowerOrder, flowerWait, flowerOffer, flowerDeliver, flowerWaiting, flowerAccepted, flowerDelivered] = FLOWER_COPY[locale] ?? FLOWER_COPY.en!;
  const {state:progress,isLoaded:progressLoaded} = useLocalProgress();
  const businesses = useExplorerBusinesses();
  const [selected,setSelected] = useState<BusinessCategoryId>(() => explorerBusinessCategory(searchParams.get("shop")) ?? "lemonade");
  const [practiceStep,setPracticeStep] = useState(0);
  const [status,setStatus] = useState("");
  const [showFreePractice,setShowFreePractice] = useState(false);
  const [bakeryRetry,setBakeryRetry] = useState(false);
  const [beadStep,setBeadStep] = useState<"compare" | "replace" | "retry" | null>(null);

  const categoryIndex = BUSINESS_CATEGORIES.findIndex(category => category.id === selected);
  const shopName = copy.shops[categoryIndex] ?? copy.shops[0] ?? "";
  const productName = copy.products[categoryIndex] ?? copy.products[0] ?? "";
  const shopIcon = SHOP_ICONS[categoryIndex] ?? "🏪";
  const productIcon = PRODUCT_ICONS[categoryIndex] ?? "🧺";
  const scenario = EXPLORER_BUSINESS_SCENARIOS[selected];
  const business = businesses.state.businesses[selected];
  const flowerChoice = business?.visual.shopConfiguration.flowerChoice;
  const braceletRepaired = business?.visual.shopConfiguration.braceletRepair === "matched";
  const produceChoice = business?.visual.shopConfiguration.deliveryPractice;
  const money = (amount: number) => formatCurrency(amount, progress.currencyCode, locale);
  const profitLeft = business ? availableReinvestmentMinorUnits(business) : 0;
  const canGrow = profitLeft >= scenario.materialCostMinorUnits
    && progress.walletBalanceMinorUnits >= scenario.materialCostMinorUnits;
  const product = business?.products[0];
  const correctChange = product ? 500-product.priceMinorUnits : 0;
  const isReady = Boolean(business?.visual.colorwayId && business?.visual.shopConfiguration.counter && product?.designId
    && business.visual.shopConfiguration.practice===scenario.id
    && business.visual.shopConfiguration.customer===scenario.customer
    && business.visual.shopConfiguration.hours===scenario.openingHour
    && business.visual.shopConfiguration.change===String(correctChange));
  const completedCount = useMemo(() => BUSINESS_CATEGORIES.filter(category => {
    const item = businesses.state.businesses[category.id];
    const itemProduct=item?.products[0];
    const itemScenario=EXPLORER_BUSINESS_SCENARIOS[category.id];
    return Boolean(item?.visual.colorwayId && item.visual.shopConfiguration.counter && itemProduct?.designId
      && item.visual.shopConfiguration.practice===itemScenario.id
      && item.visual.shopConfiguration.customer===itemScenario.customer
      && item.visual.shopConfiguration.hours===itemScenario.openingHour
      && item.visual.shopConfiguration.change===String(500-itemProduct.priceMinorUnits));
  }).length,[businesses.state.businesses]);

  if (!progressLoaded || !businesses.isLoaded) return <div className="grid min-h-screen place-items-center bg-fog">{t("common.loading")}</div>;
  if (progress.ageBand !== "explorer") return <main className="grid min-h-screen place-items-center bg-fog p-sm"><Link data-explorer-blocked-back href="/entrepreneur-quest" className="rounded-xl border-2 border-teal p-sm text-teal-text">← {t("entrepreneurQuest.hubTitle")}</Link></main>;

  const stuck = product ? businesses.isBusinessStuck(selected) : false;

  function openShop(categoryId:BusinessCategoryId,index:number) {
    setSelected(categoryId);
    setPracticeStep(0);
    setStatus("");
    setShowFreePractice(false);
    setBakeryRetry(false);
    setBeadStep(null);
    if (!businesses.state.businesses[categoryId]) businesses.createBusiness(categoryId,copy.shops[index] ?? copy.shops[0] ?? "");
  }

  function addStarterProduct() {
    businesses.addProduct(selected,{name:productName,materialCostMinorUnits:scenario.materialCostMinorUnits,priceMinorUnits:scenario.defaultPriceMinorUnits});
  }

  function choosePractice(symbol:string) {
    if (symbol!==scenario.practiceOrder[practiceStep]) {
      setPracticeStep(0);
      setStatus("↻");
      return;
    }
    const next=practiceStep+1;
    setPracticeStep(next);
    setStatus("✓");
    if (next===scenario.practiceOrder.length) {
      businesses.setShopConfiguration(selected,"practice",scenario.id);
    }
  }

  function chooseHour(hour:string) {
    if (hour!==scenario.openingHour) {
      setStatus("↻");
      return;
    }
    businesses.setShopConfiguration(selected,"hours",hour);
    setStatus("✓");
  }

  function chooseChange(amount:number) {
    if (amount!==correctChange) {
      setStatus("↻");
      return;
    }
    businesses.setShopConfiguration(selected,"change",String(amount));
    setStatus("✓");
  }

  function buy() {
    if (!product) return;
    const result = businesses.buyMaterials(selected,product.id,1,crypto.randomUUID());
    setStatus(result.success ? "✓" : "↻");
  }

  function sell() {
    if (!product) return;
    const result = businesses.sellProduct(selected,product.id,1,crypto.randomUUID());
    setStatus(result.success ? "✓" : "↻");
  }

  function reinvestProfit() {
    if (!scenario) return;
    const result = businesses.reinvestInBusiness(selected,scenario.materialCostMinorUnits);
    setStatus(result.success ? "✓" : "↻");
  }

  return <div className="min-h-screen w-full max-w-full overflow-x-clip bg-fog px-xs py-md">
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-[760px] pb-lg">
      <div className="flex items-center justify-between gap-xs">
        <Link href="/entrepreneur-quest" aria-label={t("entrepreneurQuest.backToHub")} className="grid h-touch-min-child w-touch-min-child place-items-center rounded-full border-2 border-teal text-2xl text-teal-text">←</Link>
        <div role="status" className="rounded-full bg-gold/20 px-sm py-2xs text-lg font-bold" aria-label={`${completedCount} / 5`}>{completedCount}/5</div>
      </div>
      <h1 className="mt-sm text-center font-display text-2xl font-bold">{copy.title}</h1>
      <div className="mt-xs flex justify-center"><ReadAloudButton text={`${copy.title}. ${copy.choose}`} uiLocale={explorerSpeechLang()} /></div>

      <div className="mt-sm grid grid-cols-3 gap-2xs sm:grid-cols-5" aria-label={copy.choose}>
        {BUSINESS_CATEGORIES.map((category,index) => {
          const saved = businesses.state.businesses[category.id];
          const name = copy.shops[index] ?? "";
          return <button key={category.id} type="button" data-business-category={category.id} onClick={() => openShop(category.id,index)} aria-label={`${saved ? name : copy.create}: ${name}`} aria-pressed={selected===category.id}
            className="min-h-20 min-w-0 rounded-2xl border-4 border-teal/20 bg-white p-2xs text-center shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold aria-pressed:border-teal">
            <span aria-hidden="true" className="block text-4xl">{SHOP_ICONS[index] ?? "🏪"}</span>
            {saved && <span aria-hidden="true" className="text-success-text">✓</span>}
          </button>;
        })}
      </div>

      {!business ? <button type="button" onClick={() => openShop(selected,categoryIndex)} aria-label={`${copy.create}: ${shopName}`}
        className="mt-md min-h-24 w-full rounded-3xl border-4 border-gold bg-cream text-6xl shadow-floating"><span aria-hidden="true">{shopIcon} ➕</span></button> :
      <section data-explorer-business={selected} className="mt-md min-w-0 max-w-full overflow-hidden rounded-3xl border-4 border-gold/60 bg-cream p-sm shadow-floating" aria-label={shopName}>
        <div className="text-center">
          <div aria-hidden="true" className="text-7xl">{shopIcon}</div>
          <div className="mt-2xs flex justify-center"><ReadAloudButton text={shopName} uiLocale={explorerSpeechLang()} /></div>
        </div>

        <Step title={copy.colour} icon="🎨">
          {COLORWAYS.map(color => <button key={color.id} type="button" data-business-color={color.id} aria-label={`${copy.colour}: ${color.id}`} aria-pressed={business.visual.colorwayId===color.id} onClick={() => businesses.setBusinessColorway(selected,color.id)}
            style={{backgroundColor:color.colour}} className="h-16 w-16 rounded-full border-4 border-white shadow-resting outline outline-2 outline-ink/20 aria-pressed:outline-4 aria-pressed:outline-teal" />)}
        </Step>

        {!product ? <Step title={copy.product} icon="🧺"><button type="button" data-business-add-product onClick={addStarterProduct} aria-label={`${copy.product}: ${productName}`}
          className="min-h-24 w-full rounded-3xl border-4 border-teal bg-white text-6xl"><span aria-hidden="true">{productIcon} ➕</span></button></Step> : <>
          <Step title={copy.design} icon="🎨">
            {DESIGNS.map((design,index) => <button key={design} type="button" data-business-design={design} aria-label={`${copy.design}: ${design}`} aria-pressed={product.designId===design} onClick={() => businesses.setProductDesign(selected,product.id,design)}
              className="grid h-16 w-16 place-items-center rounded-2xl border-4 border-teal/20 bg-white text-4xl aria-pressed:border-teal"><span aria-hidden="true">{DESIGN_ICONS[index]}</span></button>)}
          </Step>
          <Step title={copy.counter} icon="🏪">
            {COUNTERS.map((counter,index) => <button key={counter} type="button" data-business-counter={counter} aria-label={`${copy.counter}: ${counter}`} aria-pressed={business.visual.shopConfiguration.counter===counter} onClick={() => businesses.setShopConfiguration(selected,"counter",counter)}
              className="grid h-16 w-20 place-items-center rounded-2xl border-4 border-teal/20 bg-white text-4xl aria-pressed:border-teal"><span aria-hidden="true">{COUNTER_ICONS[index]}</span></button>)}
          </Step>
          <Step title={copy.price} icon="🪙">
            {[200,300,400].map(price => <button key={price} type="button" data-business-price={price} aria-label={`${copy.price}: ${formatCurrency(price,progress.currencyCode,locale)}`} aria-pressed={product.priceMinorUnits===price} onClick={() => businesses.setProductPrice(selected,product.id,price)}
              className="min-h-16 min-w-0 flex-[1_1_5rem] break-words rounded-full border-4 border-gold bg-white px-1 text-base font-bold leading-tight aria-pressed:bg-gold/30">{formatCurrency(price,progress.currencyCode,locale)}</button>)}
          </Step>

          <Step title={copy.practice} icon="🧪">
            <div data-business-practice-target={scenario.id} className="w-full text-center text-5xl" aria-label={`${copy.materials}: ${scenario.target}`}><span aria-hidden="true">{scenario.target}</span></div>
            {scenario.practiceOptions.map(symbol => <button key={symbol} type="button" data-business-practice-option={symbol} aria-label={`${copy.materials}: ${symbol}`} onClick={() => choosePractice(symbol)}
              className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white text-5xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold"><span aria-hidden="true">{symbol}</span></button>)}
            <div className="w-full text-center text-2xl" aria-hidden="true">{scenario.practiceOrder.slice(0,practiceStep).join("")} {business.visual.shopConfiguration.practice===scenario.id ? "✓" : ""}</div>
            <button type="button" data-business-practice-customer aria-label={copy.customer} disabled={business.visual.shopConfiguration.practice!==scenario.id} onClick={() => {businesses.setShopConfiguration(selected,"customer",scenario.customer);setStatus("✓");}}
              className="min-h-24 w-full rounded-3xl border-4 border-teal/20 bg-white text-5xl disabled:opacity-30 aria-pressed:border-teal" aria-pressed={business.visual.shopConfiguration.customer===scenario.customer}><span aria-hidden="true">{productIcon} ➜ {scenario.customer}</span></button>
          </Step>

          {selected === "bakery" && business.visual.shopConfiguration.customer === scenario.customer && (
            <Step title={bakeryCopy.order} icon="🧑">
              <div className="w-full text-center text-3xl" aria-hidden="true">🧁🍒 → 🧑💭🍓</div>
              <button type="button" data-bakery-topping="cherry" aria-label={bakeryCopy.cherry} onClick={() => setBakeryRetry(true)}
                className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white text-5xl">
                <span aria-hidden="true">🍒</span>
              </button>
              <button type="button" data-bakery-topping="strawberry" aria-label={bakeryCopy.berry}
                onClick={() => {setBakeryRetry(false); businesses.setShopConfiguration(selected,"remake","strawberry");}}
                className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white text-5xl">
                <span aria-hidden="true">🍓</span>
              </button>
              <div role="status" data-bakery-remake={bakeryRetry ? "retry" : business.visual.shopConfiguration.remake} className="w-full text-center text-3xl">
                {bakeryRetry ? <><span aria-hidden="true">🧁🍒　↻ 🍓</span><span className="sr-only">{bakeryCopy.retry}</span></> :
                  business.visual.shopConfiguration.remake === "strawberry" &&
                    <><span aria-hidden="true">🧁🍓 → 🙂 ✓</span><span className="sr-only">{bakeryCopy.served}</span></>}
              </div>
            </Step>
          )}

          {selected === "flowers" && business.visual.shopConfiguration.customer === scenario.customer && (
            <Step title={flowerOrder} icon="🧑">
              <div className="w-full text-center text-3xl" aria-hidden="true">🧑💭🌹　🌹✕</div>
              <button type="button" data-flower-choice="wait" aria-label={flowerWait} aria-pressed={flowerChoice === "waiting"}
                onClick={() => businesses.setShopConfiguration(selected,"flowerChoice","waiting")}
                className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white text-4xl aria-pressed:border-teal">
                <span aria-hidden="true">⌛</span>
              </button>
              <button type="button" data-flower-choice="offer" aria-label={flowerOffer}
                onClick={() => businesses.setShopConfiguration(selected,"flowerChoice","accepted")}
                className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white text-4xl">
                <span aria-hidden="true">🌷?</span>
              </button>
              {flowerChoice === "accepted" && (
                <button type="button" data-flower-choice="deliver" aria-label={flowerDeliver}
                  onClick={() => businesses.setShopConfiguration(selected,"flowerChoice","delivered")}
                  className="grid h-20 min-w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white px-xs text-3xl">
                  <span aria-hidden="true">🌷 → 🧑</span>
                </button>
              )}
              <div role="status" data-flower-result={flowerChoice} className="w-full text-center text-3xl">
                {flowerChoice === "waiting" && <><span aria-hidden="true">🧑⌛</span><span className="sr-only">{flowerWaiting}</span></>}
                {flowerChoice === "accepted" && <><span aria-hidden="true">🙂👍🌷</span><span className="sr-only">{flowerAccepted}</span></>}
                {flowerChoice === "delivered" && <><span aria-hidden="true">🧑🌷✓</span><span className="sr-only">{flowerDelivered}</span></>}
              </div>
            </Step>
          )}

          {selected === "bracelets" && business.visual.shopConfiguration.customer === scenario.customer && (
            <Step title={braceletOrder} icon="📿">
              <div className="w-full text-center text-3xl" aria-hidden="true">🧑💭 🔴🔷🔴</div>
              <div className="flex w-full justify-center gap-2xs">
                {["🔴",braceletRepaired ? "🔷" : "⭐","🔴"].map((bead,index) => (
                  <button key={index} type="button" data-bracelet-bead={index}
                    aria-label={`${index+1}. ${index === 1 ? braceletRepaired ? diamond : star : circle}`}
                    disabled={braceletRepaired} aria-pressed={!braceletRepaired && index === 1 && (beadStep === "replace" || beadStep === "retry")}
                    onClick={() => setBeadStep(index === 1 ? "replace" : "compare")}
                    className="grid h-16 w-16 place-items-center rounded-2xl border-4 border-teal/20 bg-white text-3xl aria-pressed:border-teal">
                    <span aria-hidden="true">{bead}</span>
                  </button>
                ))}
              </div>
              {!braceletRepaired && (beadStep === "replace" || beadStep === "retry") && (
                <>
                  <button type="button" data-bracelet-replace="circle" aria-label={circle} onClick={() => setBeadStep("retry")}
                    className="h-16 w-16 rounded-2xl border-4 border-teal/20 bg-white text-3xl"><span aria-hidden="true">🔴</span></button>
                  <button type="button" data-bracelet-replace="diamond" aria-label={diamond}
                    onClick={() => businesses.setShopConfiguration(selected,"braceletRepair","matched")}
                    className="h-16 w-16 rounded-2xl border-4 border-teal/20 bg-white text-3xl"><span aria-hidden="true">🔷</span></button>
                </>
              )}
              <div role="status" data-bracelet-result={braceletRepaired ? "matched" : beadStep} className="w-full text-center text-2xl">
                {braceletRepaired ? <><span aria-hidden="true">📿✓</span><span className="sr-only">{braceletDone}</span></> :
                  beadStep === "compare" ? <><span aria-hidden="true">👀 ⭐</span><span className="sr-only">{beadHint}</span></> :
                  beadStep === "retry" && <><span aria-hidden="true">↻ 🔷</span><span className="sr-only">{beadRetry}</span></>}
              </div>
            </Step>
          )}

          {selected === "produce" && business.visual.shopConfiguration.customer === scenario.customer && (
            <Step title={produceOrder} icon="🧺">
              <div className="w-full text-center text-3xl" aria-hidden="true">🧑🧺　🧒🧺　＋ 🧺</div>
              <button type="button" data-produce-order="2" aria-label={produceTwo} aria-pressed={produceChoice === "2"}
                onClick={() => businesses.setShopConfiguration(selected,"deliveryPractice","2")}
                className="min-h-16 min-w-24 rounded-2xl border-4 border-teal/20 bg-white px-xs text-2xl aria-pressed:border-teal">
                <span aria-hidden="true">🧺🧺</span>
              </button>
              <button type="button" data-produce-order="3" aria-label={produceThree} aria-pressed={produceChoice === "3"}
                onClick={() => businesses.setShopConfiguration(selected,"deliveryPractice","3")}
                className="min-h-16 min-w-24 rounded-2xl border-4 border-teal/20 bg-white px-xs text-2xl aria-pressed:border-teal">
                <span aria-hidden="true">🧺🧺🧺</span>
              </button>
              <div role="status" data-produce-result={produceChoice} className="w-full text-center text-3xl">
                {produceChoice === "3" && <><span aria-hidden="true">🧑🧺　🧒🧺　＋ 🧺 ↻</span><span className="sr-only">{produceLeftover}</span></>}
                {produceChoice === "2" && <><span aria-hidden="true">🧑🧺　🧒🧺　✓</span><span className="sr-only">{produceMatched}</span></>}
              </div>
            </Step>
          )}

          <Step title={copy.hours} icon="🕒">
            {OPENING_HOURS.map(hour => <button key={hour.id} type="button" data-business-hour={hour.id} aria-label={`${copy.hours}: ${hour.id}`} aria-pressed={business.visual.shopConfiguration.hours===hour.id} onClick={() => chooseHour(hour.id)}
              className="grid h-20 w-20 place-items-center rounded-3xl border-4 border-teal/20 bg-white text-5xl aria-pressed:border-teal"><span aria-hidden="true">{hour.icon}</span></button>)}
          </Step>

          <Step title={copy.change} icon="🪙">
            <div className="w-full text-center text-4xl" aria-hidden="true">🪙5 ➜ {productIcon} + ❓</div>
            {[100,200,300].map(amount => <button key={amount} type="button" data-business-change={amount} aria-label={`${copy.change}: ${formatCurrency(amount,progress.currencyCode,locale)}`} aria-pressed={business.visual.shopConfiguration.change===String(amount)} onClick={() => chooseChange(amount)}
              className="min-h-16 min-w-0 flex-[1_1_5rem] break-words rounded-full border-4 border-gold bg-white px-1 text-base font-bold leading-tight aria-pressed:bg-gold/30">{formatCurrency(amount,progress.currencyCode,locale)}</button>)}
          </Step>

          {selected === "lemonade" && (product.stock > 0 || business.sales.length > 0) &&
            <div data-lemonade-queue={Math.max(0,2-business.sales.length)} className="mt-sm rounded-2xl bg-white p-xs text-center">
              <div role="status" className="text-3xl">
                {business.sales.length === 0 ? <><span aria-hidden="true">🧒 🧑</span><span className="sr-only">{queueCopy.two}</span></> :
                  business.sales.length === 1 ? <><span aria-hidden="true">🥤✓　🧑 {product.stock === 0 ? "⌛" : "🥤"}</span><span className="sr-only">{queueCopy.one}</span></> :
                  <><span aria-hidden="true">🥤✓　🥤✓</span><span className="sr-only">{queueCopy.served}</span></>}
              </div>
              {business.sales.length === 1 && product.stock === 0 && (
                <button type="button" data-lemonade-wait aria-label={queueCopy.wait}
                  aria-pressed={business.visual.shopConfiguration.queue === "waiting"}
                  onClick={() => businesses.setShopConfiguration(selected,"queue","waiting")}
                  className="mt-xs min-h-16 min-w-20 rounded-2xl border-4 border-teal/30 px-xs text-2xl aria-pressed:border-teal">
                  <span aria-hidden="true">🤝 ⌛</span>
                </button>
              )}
              {business.sales.length === 1 && product.stock === 0 && business.visual.shopConfiguration.queue === "waiting" &&
                <div role="status" data-lemonade-waiting className="mt-xs text-2xl">
                  <span aria-hidden="true">🙂 ⌛</span><span className="sr-only">{queueCopy.waiting}</span>
                </div>}
            </div>}

          {stuck ? (
            <div data-business-stuck className="mt-sm min-w-0 rounded-3xl border-4 border-dashed border-coral/50 bg-white p-sm text-center">
              <div aria-hidden="true" className="text-4xl">🪙❌</div>
              <p className="sr-only">{copy.stuckHint}</p>
              <div className="mt-2xs flex justify-center"><ReadAloudButton text={copy.stuckHint} uiLocale={explorerSpeechLang()} /></div>
              <button type="button" data-business-try-free aria-pressed={showFreePractice} onClick={() => setShowFreePractice(v => !v)}
                className="mt-sm min-h-16 w-full rounded-2xl border-4 border-teal/30 bg-teal/5 text-xl font-bold aria-pressed:border-teal">
                <span aria-hidden="true">🧪</span> {copy.tryFree}
              </button>
              {showFreePractice && (
                <div data-business-free-practice-numbers className="mt-xs grid grid-cols-2 gap-xs text-lg font-bold">
                  <div className="min-w-0 rounded-2xl bg-coral/10 p-xs [overflow-wrap:anywhere]" aria-label={`${copy.buy}: ${formatCurrency(businesses.previewMaterialCost(product,1),progress.currencyCode,locale)}`}><span aria-hidden="true">🪙 ➜ 🧺</span> {formatCurrency(businesses.previewMaterialCost(product,1),progress.currencyCode,locale)}</div>
                  <div className="min-w-0 rounded-2xl bg-success/10 p-xs [overflow-wrap:anywhere]" aria-label={`${copy.sell}: ${formatCurrency(businesses.previewSaleRevenue(product,1),progress.currencyCode,locale)}`}><span aria-hidden="true">🛍️ ➜ 🪙</span> {formatCurrency(businesses.previewSaleRevenue(product,1),progress.currencyCode,locale)}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-sm grid grid-cols-2 gap-xs">
              <button type="button" data-business-buy onClick={buy} aria-label={`${copy.buy}: ${money(product.materialCostMinorUnits)}`} className="min-h-20 min-w-0 rounded-3xl bg-coral/10 p-xs text-4xl">
                <span aria-hidden="true">🪙 ➜ 🧺</span>
                <span aria-hidden="true" className="block text-base font-bold [overflow-wrap:anywhere]">−{money(product.materialCostMinorUnits)}</span>
              </button>
              <button type="button" data-business-sell onClick={sell} disabled={product.stock<1} aria-label={`${copy.sell}: ${money(product.priceMinorUnits)}`} className="min-h-20 min-w-0 rounded-3xl bg-success/10 p-xs text-4xl disabled:opacity-30">
                <span aria-hidden="true">🛍️ ➜ 🪙</span>
                <span aria-hidden="true" className="block text-base font-bold [overflow-wrap:anywhere]">+{money(product.priceMinorUnits)}</span>
              </button>
            </div>
          )}
          <div className="mt-sm grid grid-cols-2 gap-xs text-center text-lg font-bold">
            <div className="min-w-0 rounded-2xl bg-white p-xs [overflow-wrap:anywhere]" aria-label={`${copy.materials}: ${product.stock}`}>🧺 {product.stock}</div>
            <div className="min-w-0 rounded-2xl bg-white p-xs [overflow-wrap:anywhere]" aria-label={copy.sell}>🛍️ {business.sales.length}</div>
          </div>
          <p aria-live="polite" className="mt-xs flex flex-wrap items-center justify-center gap-x-xs rounded-2xl bg-white p-xs text-center font-bold">
            <span data-business-revenue><span aria-hidden="true">🛍️ </span>{money(business.totalRevenueMinorUnits)}</span>
            <span>−</span>
            <span data-business-expenses><span aria-hidden="true">🧺 </span>{money(business.totalExpensesMinorUnits)}</span>
            <span>=</span>
            <span data-business-profit><span aria-hidden="true">🪙 </span>{money(businesses.computeProfitMinorUnits(business))}</span>
          </p>
          <p data-business-profit-left className="mt-xs text-center font-bold">
            {profitCopy.available} <span aria-hidden="true">🪙</span> {formatCurrency(profitLeft,progress.currencyCode,locale)}
          </p>
          <div className="mt-xs grid grid-cols-2 gap-xs">
            <button type="button" data-business-keep-profit disabled={profitLeft === 0} onClick={() => setStatus("👛")}
              aria-label={profitCopy.keep} className="min-h-16 rounded-2xl border-4 border-teal/30 bg-white px-xs text-2xl disabled:opacity-30">
              <span aria-hidden="true">🪙➜👛</span>
            </button>
            <button type="button" data-business-reinvest onClick={reinvestProfit} disabled={!canGrow}
              aria-label={`${copy.reinvest}: ${formatCurrency(scenario.materialCostMinorUnits,progress.currencyCode,locale)}`}
              className="min-h-16 rounded-2xl border-4 border-teal/30 bg-teal/5 px-xs text-2xl disabled:opacity-30">
              <span aria-hidden="true">🪙➜🌱</span>
              <span aria-hidden="true" className="block text-base">{formatCurrency(scenario.materialCostMinorUnits,progress.currencyCode,locale)}</span>
            </button>
          </div>
          {business.totalReinvestedMinorUnits>0 && <p className="mt-2xs text-center text-sm text-ink/70" aria-label={`${copy.reinvested}: ${formatCurrency(business.totalReinvestedMinorUnits,progress.currencyCode,locale)}`}>🌱 {formatCurrency(business.totalReinvestedMinorUnits,progress.currencyCode,locale)}</p>}
        </>}

        <div role="status" data-business-feedback className="mt-sm min-h-12 text-center text-4xl">
          {status === "👛" ? <><span aria-hidden="true">{status}</span><span className="sr-only">{profitCopy.kept}</span></> : status}
        </div>
        {isReady && <div data-business-ready className="rounded-3xl border-4 border-success bg-success/10 p-sm text-center" role="status"><span aria-hidden="true" className="text-5xl">🏪✅</span><span className="sr-only">{copy.ready}</span></div>}
      </section>}
    </main>
  </div>;
}

function Step({title,icon,children}:{title:string;icon:string;children:ReactNode}) {
  return <fieldset className="mt-sm min-w-0 rounded-3xl border-2 border-ink/10 bg-white/70 p-xs">
    <legend className="px-xs text-sm font-bold"><span aria-hidden="true">{icon}</span><span className="sr-only">{title}</span></legend>
    <div className="mb-xs flex justify-center"><ReadAloudButton text={title} uiLocale={explorerSpeechLang()} /></div>
    <div className="flex min-w-0 flex-wrap justify-center gap-xs">{children}</div>
  </fieldset>;
}
