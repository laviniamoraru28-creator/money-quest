import type {Locale} from "@/i18n/config";

type VisualChoice={icon:string;label:string};
type ExplorerPitchCopy={instruction:string;whyChooseUsLabel:string;nextStepLabel:string;whyChooseUs:readonly [VisualChoice,VisualChoice,VisualChoice];nextStep:readonly [VisualChoice,VisualChoice,VisualChoice]};

export const explorerPitchReflection:Record<Locale,ExplorerPitchCopy>={
 en:{instruction:"Choose a picture",whyChooseUsLabel:"Why will people choose us?",nextStepLabel:"What will we do next?",
  whyChooseUs:[{icon:"😊🤝",label:"We are friendly and kind"},{icon:"⭐📦",label:"Our product is great"},{icon:"💰👍",label:"Our price is fair"}],
  nextStep:[{icon:"📈🧃",label:"Sell to more customers"},{icon:"🎨✨",label:"Make new things"},{icon:"🤝🌟",label:"Help even more people"}]},
 ro:{instruction:"Alege o imagine",whyChooseUsLabel:"De ce ne vor alege oamenii?",nextStepLabel:"Ce vom face mai departe?",
  whyChooseUs:[{icon:"😊🤝",label:"Suntem prietenoși și de ajutor"},{icon:"⭐📦",label:"Produsul nostru este grozav"},{icon:"💰👍",label:"Prețul nostru este corect"}],
  nextStep:[{icon:"📈🧃",label:"Vindem la mai mulți clienți"},{icon:"🎨✨",label:"Facem lucruri noi"},{icon:"🤝🌟",label:"Ajutăm și mai mulți oameni"}]},
 es:{instruction:"Elige una imagen",whyChooseUsLabel:"¿Por qué nos elegirá la gente?",nextStepLabel:"¿Qué haremos después?",
  whyChooseUs:[{icon:"😊🤝",label:"Somos amables y simpáticos"},{icon:"⭐📦",label:"Nuestro producto es genial"},{icon:"💰👍",label:"Nuestro precio es justo"}],
  nextStep:[{icon:"📈🧃",label:"Vender a más clientes"},{icon:"🎨✨",label:"Crear cosas nuevas"},{icon:"🤝🌟",label:"Ayudar a más personas"}]},
 fr:{instruction:"Choisis une image",whyChooseUsLabel:"Pourquoi les gens vont-ils nous choisir ?",nextStepLabel:"Que ferons-nous ensuite ?",
  whyChooseUs:[{icon:"😊🤝",label:"Nous sommes gentils et serviables"},{icon:"⭐📦",label:"Notre produit est super"},{icon:"💰👍",label:"Notre prix est juste"}],
  nextStep:[{icon:"📈🧃",label:"Vendre à plus de clients"},{icon:"🎨✨",label:"Créer de nouvelles choses"},{icon:"🤝🌟",label:"Aider encore plus de monde"}]},
 de:{instruction:"Wähle ein Bild",whyChooseUsLabel:"Warum wählen uns die Leute?",nextStepLabel:"Was machen wir als Nächstes?",
  whyChooseUs:[{icon:"😊🤝",label:"Wir sind freundlich und hilfsbereit"},{icon:"⭐📦",label:"Unser Produkt ist toll"},{icon:"💰👍",label:"Unser Preis ist fair"}],
  nextStep:[{icon:"📈🧃",label:"An mehr Kunden verkaufen"},{icon:"🎨✨",label:"Neue Dinge erschaffen"},{icon:"🤝🌟",label:"Noch mehr Menschen helfen"}]},
 it:{instruction:"Scegli un’immagine",whyChooseUsLabel:"Perché la gente ci sceglierà?",nextStepLabel:"Cosa faremo dopo?",
  whyChooseUs:[{icon:"😊🤝",label:"Siamo gentili e disponibili"},{icon:"⭐📦",label:"Il nostro prodotto è fantastico"},{icon:"💰👍",label:"Il nostro prezzo è giusto"}],
  nextStep:[{icon:"📈🧃",label:"Vendere a più clienti"},{icon:"🎨✨",label:"Creare cose nuove"},{icon:"🤝🌟",label:"Aiutare ancora più persone"}]},
 pt:{instruction:"Escolhe uma imagem",whyChooseUsLabel:"Porque é que as pessoas nos vão escolher?",nextStepLabel:"O que faremos a seguir?",
  whyChooseUs:[{icon:"😊🤝",label:"Somos simpáticos e prestáveis"},{icon:"⭐📦",label:"O nosso produto é ótimo"},{icon:"💰👍",label:"O nosso preço é justo"}],
  nextStep:[{icon:"📈🧃",label:"Vender a mais clientes"},{icon:"🎨✨",label:"Criar coisas novas"},{icon:"🤝🌟",label:"Ajudar ainda mais pessoas"}]},
 nl:{instruction:"Kies een afbeelding",whyChooseUsLabel:"Waarom kiezen mensen voor ons?",nextStepLabel:"Wat gaan we hierna doen?",
  whyChooseUs:[{icon:"😊🤝",label:"We zijn vriendelijk en behulpzaam"},{icon:"⭐📦",label:"Ons product is geweldig"},{icon:"💰👍",label:"Onze prijs is eerlijk"}],
  nextStep:[{icon:"📈🧃",label:"Aan meer klanten verkopen"},{icon:"🎨✨",label:"Nieuwe dingen maken"},{icon:"🤝🌟",label:"Nog meer mensen helpen"}]},
 pl:{instruction:"Wybierz obrazek",whyChooseUsLabel:"Dlaczego ludzie nas wybiorą?",nextStepLabel:"Co zrobimy dalej?",
  whyChooseUs:[{icon:"😊🤝",label:"Jesteśmy mili i pomocni"},{icon:"⭐📦",label:"Nasz produkt jest świetny"},{icon:"💰👍",label:"Nasza cena jest uczciwa"}],
  nextStep:[{icon:"📈🧃",label:"Sprzedawać większej liczbie klientów"},{icon:"🎨✨",label:"Tworzyć nowe rzeczy"},{icon:"🤝🌟",label:"Pomagać jeszcze większej liczbie osób"}]}
};
