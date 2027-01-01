import type { Locale } from "@/i18n/config";
import type { MissionRound } from "@/game-engine/types";

type DemandDecision = Pick<MissionRound, "situation" | "choices">;

export const demandDecisions = {
  "en": {
    "builder": {
      "situation": "At a school fair, five visitors put a token by the star bookmark and three by the moon bookmark. Which design will you show first?",
      "choices": [
        {
          "key": "show-star",
          "label": "Show the star first",
          "consequence": "Five visitors picked the star and three picked the moon. Start with a small star display and count actual sales."
        },
        {
          "key": "show-moon",
          "label": "Show the moon first",
          "consequence": "Three visitors picked the moon. Try a small moon display and count sales before making more."
        }
      ]
    },
    "strategist": {
      "situation": "Nine of ten friends said they would buy. At two market entrances, twelve of thirty visitors said they would buy. Which evidence will you use to plan your first batch?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Plan stock using the friends’ survey",
          "consequence": "Friends may share your tastes. This estimate may leave you with unsold stock. Before buying more supplies, count paid orders at both entrances."
        },
        {
          "key": "paid-preorders",
          "label": "Take a few paid pre-orders at both entrances",
          "consequence": "You spend less up front and compare paid orders across two groups. Even this small test might miss people who visit on other days."
        }
      ]
    }
  },
  "ro": {
    "builder": {
      "situation": "La târgul școlii, cinci vizitatori au pus un jeton lângă semnul de carte cu stea, iar trei lângă cel cu lună. Ce model vei expune primul?",
      "choices": [
        {
          "key": "show-star",
          "label": "Expune mai întâi modelul cu stea",
          "consequence": "Cinci vizitatori au ales steaua și trei au ales luna. Expune câteva semne de carte cu stea și numără vânzările reale."
        },
        {
          "key": "show-moon",
          "label": "Expune mai întâi modelul cu lună",
          "consequence": "Trei vizitatori au ales luna. Expune câteva semne de carte cu lună și numără vânzările înainte să produci mai multe."
        }
      ]
    },
    "strategist": {
      "situation": "Nouă din zece prieteni spun că ar cumpăra. La două intrări în piață, doisprezece din treizeci de vizitatori spun că ar cumpăra. Ce date folosești pentru primul lot?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Planifică stocul pe baza sondajului în rândul prietenilor",
          "consequence": "Prietenii pot avea gusturi asemănătoare. Riști să rămâi cu stoc nevândut. Înainte să cumperi alte materiale, numără comenzile plătite la ambele intrări."
        },
        {
          "key": "paid-preorders",
          "label": "Primește câteva precomenzi plătite la ambele intrări",
          "consequence": "Cheltuiești mai puțin la început și compari comenzile plătite din două grupuri. Testul poate să nu includă oamenii care vin în alte zile."
        }
      ]
    }
  },
  "es": {
    "builder": {
      "situation": "En la feria escolar, cinco visitantes pusieron una ficha junto al marcapáginas de estrella y tres junto al de luna. ¿Qué diseño mostrarás primero?",
      "choices": [
        {
          "key": "show-star",
          "label": "Muestra primero la estrella",
          "consequence": "Cinco eligieron la estrella y tres la luna. Expón unas pocas estrellas y cuenta las ventas reales."
        },
        {
          "key": "show-moon",
          "label": "Muestra primero la luna",
          "consequence": "Tres eligieron la luna. Expón unas pocas lunas y cuenta las ventas antes de fabricar más."
        }
      ]
    },
    "strategist": {
      "situation": "Nueve de diez amigos dicen que comprarían. En dos entradas del mercado, doce de treinta visitantes dicen que comprarían. ¿Qué datos usarás para planear el primer lote?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Planifica con la encuesta a tus amigos",
          "consequence": "Tus amigos pueden tener gustos parecidos. Podría sobrarte mercancía. Antes de comprar más materiales, cuenta los pedidos pagados en ambas entradas."
        },
        {
          "key": "paid-preorders",
          "label": "Recoge algunos pedidos anticipados pagados en ambas entradas",
          "consequence": "Gastas menos al principio y comparas pedidos pagados de dos grupos. La prueba puede dejar fuera a quienes vienen otros días."
        }
      ]
    }
  },
  "fr": {
    "builder": {
      "situation": "À la kermesse, cinq visiteurs ont placé un jeton près du marque-page étoile et trois près du marque-page lune. Quel modèle montreras-tu en premier ?",
      "choices": [
        {
          "key": "show-star",
          "label": "Montre d’abord l’étoile",
          "consequence": "Cinq ont choisi l’étoile et trois la lune. Expose quelques étoiles et compte les ventes réelles."
        },
        {
          "key": "show-moon",
          "label": "Montre d’abord la lune",
          "consequence": "Trois ont choisi la lune. Expose quelques lunes et compte les ventes avant d’en fabriquer d’autres."
        }
      ]
    },
    "strategist": {
      "situation": "Neuf amis sur dix disent qu’ils achèteraient. À deux entrées du marché, douze visiteurs sur trente disent qu’ils achèteraient. Sur quoi te baseras-tu pour prévoir le premier lot ?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Prévois le stock d’après le sondage auprès de tes amis",
          "consequence": "Tes amis peuvent avoir des goûts similaires. Tu risques de garder des invendus. Avant d’acheter d’autres fournitures, compte les commandes payées aux deux entrées."
        },
        {
          "key": "paid-preorders",
          "label": "Prends quelques précommandes payées aux deux entrées",
          "consequence": "Tu dépenses moins au départ et compares les commandes payées de deux groupes. Ce test peut laisser de côté les visiteurs des autres jours."
        }
      ]
    }
  },
  "de": {
    "builder": {
      "situation": "Beim Schulfest legten fünf Besucher eine Marke zum Stern-Lesezeichen und drei zum Mond-Lesezeichen. Welches Motiv zeigst du zuerst?",
      "choices": [
        {
          "key": "show-star",
          "label": "Zeige zuerst den Stern",
          "consequence": "Fünf wählten den Stern und drei den Mond. Lege ein paar Sterne aus und zähle die tatsächlichen Verkäufe."
        },
        {
          "key": "show-moon",
          "label": "Zeige zuerst den Mond",
          "consequence": "Drei wählten den Mond. Lege ein paar Monde aus und zähle die Verkäufe, bevor du mehr herstellst."
        }
      ]
    },
    "strategist": {
      "situation": "Neun von zehn Freunden würden kaufen. An zwei Markteingängen sagten zwölf von dreißig Besuchern, dass sie kaufen würden. Worauf stützt du die Planung deiner ersten Menge?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Plane den Vorrat nach der Umfrage unter Freunden",
          "consequence": "Deine Freunde haben vielleicht ähnliche Vorlieben. Du könntest auf Ware sitzen bleiben. Zähle bezahlte Bestellungen an beiden Eingängen, bevor du mehr Material kaufst."
        },
        {
          "key": "paid-preorders",
          "label": "Sammle einige bezahlte Vorbestellungen an beiden Eingängen",
          "consequence": "Du gibst anfangs weniger aus und vergleichst bezahlte Bestellungen aus zwei Gruppen. Der Test erfasst vielleicht keine Besucher, die an anderen Tagen kommen."
        }
      ]
    }
  },
  "it": {
    "builder": {
      "situation": "Alla festa della scuola, cinque visitatori hanno messo un gettone accanto al segnalibro con la stella e tre accanto a quello con la luna. Quale mostrerai per primo?",
      "choices": [
        {
          "key": "show-star",
          "label": "Mostra prima la stella",
          "consequence": "Cinque hanno scelto la stella e tre la luna. Esponi poche stelle e conta le vendite reali."
        },
        {
          "key": "show-moon",
          "label": "Mostra prima la luna",
          "consequence": "Tre hanno scelto la luna. Esponi poche lune e conta le vendite prima di produrne altre."
        }
      ]
    },
    "strategist": {
      "situation": "Nove amici su dieci dicono che comprerebbero. A due ingressi del mercato, dodici visitatori su trenta dicono che comprerebbero. Quali dati userai per pianificare il primo lotto?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Pianifica le scorte con il sondaggio tra amici",
          "consequence": "I tuoi amici potrebbero avere gusti simili. Rischi di ritrovarti con merce invenduta. Prima di comprare altri materiali, conta gli ordini pagati ai due ingressi."
        },
        {
          "key": "paid-preorders",
          "label": "Raccogli qualche preordine pagato ai due ingressi",
          "consequence": "Spendi meno all’inizio e confronti gli ordini pagati di due gruppi. Il test potrebbe escludere chi viene in altri giorni."
        }
      ]
    }
  },
  "pt": {
    "builder": {
      "situation": "Na feira da escola, cinco visitantes puseram uma ficha junto ao marcador com estrela e três junto ao marcador com lua. Qual vais mostrar primeiro?",
      "choices": [
        {
          "key": "show-star",
          "label": "Mostra primeiro a estrela",
          "consequence": "Cinco escolheram a estrela e três a lua. Expõe algumas estrelas e conta as vendas reais."
        },
        {
          "key": "show-moon",
          "label": "Mostra primeiro a lua",
          "consequence": "Três escolheram a lua. Expõe algumas luas e conta as vendas antes de fazeres mais."
        }
      ]
    },
    "strategist": {
      "situation": "Nove em dez amigos dizem que comprariam. Em duas entradas do mercado, doze em trinta visitantes dizem que comprariam. Que dados vais usar para planear o primeiro lote?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Planeia o stock com o inquérito aos amigos",
          "consequence": "Os teus amigos podem ter gostos parecidos. Podes ficar com stock por vender. Antes de comprares mais materiais, conta as encomendas pagas nas duas entradas."
        },
        {
          "key": "paid-preorders",
          "label": "Recolhe algumas pré-encomendas pagas nas duas entradas",
          "consequence": "Gastas menos no início e comparas encomendas pagas de dois grupos. O teste pode deixar de fora quem vem noutros dias."
        }
      ]
    }
  },
  "nl": {
    "builder": {
      "situation": "Op de schoolmarkt legden vijf bezoekers een fiche bij de boekenlegger met een ster en drie bij die met een maan. Welk ontwerp laat je eerst zien?",
      "choices": [
        {
          "key": "show-star",
          "label": "Laat eerst de ster zien",
          "consequence": "Vijf kozen de ster en drie de maan. Leg een paar sterren neer en tel hoeveel je echt verkoopt."
        },
        {
          "key": "show-moon",
          "label": "Laat eerst de maan zien",
          "consequence": "Drie kozen de maan. Leg een paar manen neer en tel de verkopen voordat je er meer maakt."
        }
      ]
    },
    "strategist": {
      "situation": "Negen van de tien vrienden zeggen dat ze zouden kopen. Bij twee ingangen van de markt zeggen twaalf van de dertig bezoekers dat ze zouden kopen. Welke gegevens gebruik je voor je eerste voorraad?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Plan je voorraad met de enquête onder vrienden",
          "consequence": "Je vrienden kunnen dezelfde smaak hebben. Misschien houd je producten over. Tel betaalde bestellingen bij beide ingangen voordat je meer materiaal koopt."
        },
        {
          "key": "paid-preorders",
          "label": "Verzamel een paar betaalde voorbestellingen bij beide ingangen",
          "consequence": "Je geeft vooraf minder uit en vergelijkt betaalde bestellingen van twee groepen. De test kan mensen missen die op andere dagen komen."
        }
      ]
    }
  },
  "pl": {
    "builder": {
      "situation": "Na szkolnym kiermaszu pięć osób położyło żeton przy zakładce z gwiazdą, a trzy przy zakładce z księżycem. Który wzór pokażesz najpierw?",
      "choices": [
        {
          "key": "show-star",
          "label": "Pokaż najpierw gwiazdę",
          "consequence": "Pięć osób wybrało gwiazdę, a trzy księżyc. Pokaż kilka zakładek z gwiazdą i policz, ile się sprzeda."
        },
        {
          "key": "show-moon",
          "label": "Pokaż najpierw księżyc",
          "consequence": "Trzy osoby wybrały księżyc. Pokaż kilka zakładek z księżycem i policz sprzedaż, zanim zrobisz następne."
        }
      ]
    },
    "strategist": {
      "situation": "Dziewięciu na dziesięciu znajomych deklaruje zakup. Przy dwóch wejściach na targ zakup deklaruje dwanaście z trzydziestu osób. Z których danych skorzystasz, planując pierwszą partię?",
      "choices": [
        {
          "key": "friends-survey",
          "label": "Zaplanuj zapas według ankiety wśród znajomych",
          "consequence": "Znajomi mogą mieć podobne gusta. Część towaru może zostać niesprzedana. Zanim kupisz więcej materiałów, policz opłacone zamówienia przy obu wejściach."
        },
        {
          "key": "paid-preorders",
          "label": "Zbierz kilka opłaconych zamówień przy obu wejściach",
          "consequence": "Na początku wydajesz mniej i porównujesz opłacone zamówienia z dwóch grup. Test może pominąć osoby, które przychodzą w inne dni."
        }
      ]
    }
  }
} satisfies Record<Locale, Record<"builder" | "strategist", DemandDecision>>;

export const demandEvidenceLabels = {
  en: { builder: ["Star bookmarks","Moon bookmarks"], strategist: ["Friends","Market visitors"] },
  ro: { builder: ["Semne de carte cu stea","Semne de carte cu lună"], strategist: ["Prieteni","Vizitatori ai pieței"] },
  es: { builder: ["Marcapáginas de estrella","Marcapáginas de luna"], strategist: ["Amigos","Visitantes del mercado"] },
  fr: { builder: ["Marque-pages étoile","Marque-pages lune"], strategist: ["Amis","Visiteurs du marché"] },
  de: { builder: ["Stern-Lesezeichen","Mond-Lesezeichen"], strategist: ["Freunde","Marktbesucher"] },
  it: { builder: ["Segnalibri con la stella","Segnalibri con la luna"], strategist: ["Amici","Visitatori del mercato"] },
  pt: { builder: ["Marcadores com estrela","Marcadores com lua"], strategist: ["Amigos","Visitantes do mercado"] },
  nl: { builder: ["Boekenleggers met een ster","Boekenleggers met een maan"], strategist: ["Vrienden","Marktbezoekers"] },
  pl: { builder: ["Zakładki z gwiazdą","Zakładki z księżycem"], strategist: ["Znajomi","Odwiedzający targ"] },
} satisfies Record<Locale, Record<"builder" | "strategist", [string, string]>>;
