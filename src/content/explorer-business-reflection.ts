import type {Locale} from "@/i18n/config";

export type ExplorerReflectionStage="find-a-problem"|"create-an-idea"|"name-your-business";
type VisualChoice={icon:string;label:string};
type ExplorerReflectionCopy={instruction:string;choices:Record<ExplorerReflectionStage,readonly [VisualChoice,VisualChoice,VisualChoice]>};

export const explorerBusinessReflection:Record<Locale,ExplorerReflectionCopy>={
 en:{instruction:"Choose a picture",choices:{"find-a-problem":[{icon:"🧃❓",label:"Hard to choose a drink"},{icon:"🌱💧",label:"A plant needs water"},{icon:"🧸📦",label:"Toys need sorting"}],"create-an-idea":[{icon:"🧃🎨",label:"Colourful drink choices"},{icon:"🌱🚿",label:"A plant helper"},{icon:"🧸🧺",label:"A toy sorter"}],"name-your-business":[{icon:"🌈🏪",label:"Rainbow Shop"},{icon:"⭐🤝",label:"Helping Star"},{icon:"💡🏪",label:"Bright Ideas"}]}},
 ro:{instruction:"Alege o imagine",choices:{"find-a-problem":[{icon:"🧃❓",label:"E greu să alegi o băutură"},{icon:"🌱💧",label:"O plantă are nevoie de apă"},{icon:"🧸📦",label:"Jucăriile trebuie sortate"}],"create-an-idea":[{icon:"🧃🎨",label:"Băuturi colorate"},{icon:"🌱🚿",label:"Ajutor pentru plante"},{icon:"🧸🧺",label:"Sortator de jucării"}],"name-your-business":[{icon:"🌈🏪",label:"Magazinul Curcubeu"},{icon:"⭐🤝",label:"Steaua de Ajutor"},{icon:"💡🏪",label:"Idei Luminoase"}]}},
 es:{instruction:"Elige una imagen",choices:{"find-a-problem":[{icon:"🧃❓",label:"Es difícil elegir una bebida"},{icon:"🌱💧",label:"Una planta necesita agua"},{icon:"🧸📦",label:"Hay que ordenar los juguetes"}],"create-an-idea":[{icon:"🧃🎨",label:"Bebidas de colores"},{icon:"🌱🚿",label:"Ayudante para plantas"},{icon:"🧸🧺",label:"Clasificador de juguetes"}],"name-your-business":[{icon:"🌈🏪",label:"Tienda Arcoíris"},{icon:"⭐🤝",label:"Estrella Ayudante"},{icon:"💡🏪",label:"Ideas Brillantes"}]}},
 fr:{instruction:"Choisis une image",choices:{"find-a-problem":[{icon:"🧃❓",label:"Choisir une boisson est difficile"},{icon:"🌱💧",label:"Une plante a besoin d’eau"},{icon:"🧸📦",label:"Les jouets doivent être triés"}],"create-an-idea":[{icon:"🧃🎨",label:"Boissons colorées"},{icon:"🌱🚿",label:"Aide pour les plantes"},{icon:"🧸🧺",label:"Trieur de jouets"}],"name-your-business":[{icon:"🌈🏪",label:"Boutique Arc-en-ciel"},{icon:"⭐🤝",label:"Étoile Entraide"},{icon:"💡🏪",label:"Idées Lumineuses"}]}},
 de:{instruction:"Wähle ein Bild",choices:{"find-a-problem":[{icon:"🧃❓",label:"Ein Getränk ist schwer zu wählen"},{icon:"🌱💧",label:"Eine Pflanze braucht Wasser"},{icon:"🧸📦",label:"Spielzeug muss sortiert werden"}],"create-an-idea":[{icon:"🧃🎨",label:"Bunte Getränke"},{icon:"🌱🚿",label:"Ein Pflanzenhelfer"},{icon:"🧸🧺",label:"Ein Spielzeugsortierer"}],"name-your-business":[{icon:"🌈🏪",label:"Regenbogenladen"},{icon:"⭐🤝",label:"Helfender Stern"},{icon:"💡🏪",label:"Helle Ideen"}]}},
 it:{instruction:"Scegli un’immagine",choices:{"find-a-problem":[{icon:"🧃❓",label:"È difficile scegliere una bevanda"},{icon:"🌱💧",label:"Una pianta ha bisogno d’acqua"},{icon:"🧸📦",label:"I giocattoli vanno riordinati"}],"create-an-idea":[{icon:"🧃🎨",label:"Bevande colorate"},{icon:"🌱🚿",label:"Un aiutante per le piante"},{icon:"🧸🧺",label:"Un riordina-giocattoli"}],"name-your-business":[{icon:"🌈🏪",label:"Negozio Arcobaleno"},{icon:"⭐🤝",label:"Stella d’Aiuto"},{icon:"💡🏪",label:"Idee Luminose"}]}},
 pt:{instruction:"Escolhe uma imagem",choices:{"find-a-problem":[{icon:"🧃❓",label:"É difícil escolher uma bebida"},{icon:"🌱💧",label:"Uma planta precisa de água"},{icon:"🧸📦",label:"Os brinquedos precisam de ser arrumados"}],"create-an-idea":[{icon:"🧃🎨",label:"Bebidas coloridas"},{icon:"🌱🚿",label:"Um ajudante de plantas"},{icon:"🧸🧺",label:"Um organizador de brinquedos"}],"name-your-business":[{icon:"🌈🏪",label:"Loja Arco-íris"},{icon:"⭐🤝",label:"Estrela Ajudante"},{icon:"💡🏪",label:"Ideias Brilhantes"}]}},
 nl:{instruction:"Kies een afbeelding",choices:{"find-a-problem":[{icon:"🧃❓",label:"Een drankje kiezen is moeilijk"},{icon:"🌱💧",label:"Een plant heeft water nodig"},{icon:"🧸📦",label:"Speelgoed moet worden gesorteerd"}],"create-an-idea":[{icon:"🧃🎨",label:"Kleurrijke drankjes"},{icon:"🌱🚿",label:"Een plantenhulp"},{icon:"🧸🧺",label:"Een speelgoedsorteerder"}],"name-your-business":[{icon:"🌈🏪",label:"Regenboogwinkel"},{icon:"⭐🤝",label:"Helpende Ster"},{icon:"💡🏪",label:"Heldere Ideeën"}]}},
 pl:{instruction:"Wybierz obrazek",choices:{"find-a-problem":[{icon:"🧃❓",label:"Trudno wybrać napój"},{icon:"🌱💧",label:"Roślina potrzebuje wody"},{icon:"🧸📦",label:"Zabawki trzeba posortować"}],"create-an-idea":[{icon:"🧃🎨",label:"Kolorowe napoje"},{icon:"🌱🚿",label:"Pomocnik do roślin"},{icon:"🧸🧺",label:"Sorter zabawek"}],"name-your-business":[{icon:"🌈🏪",label:"Tęczowy Sklep"},{icon:"⭐🤝",label:"Pomocna Gwiazda"},{icon:"💡🏪",label:"Jasne Pomysły"}]}}
};

export function localizeExplorerReflectionChoice(
 savedLabel: string,
 locale: Locale,
 stage: ExplorerReflectionStage,
): VisualChoice | undefined {
 const choices = explorerBusinessReflection[locale].choices[stage];
 const currentChoice = choices.find(choice => choice.label === savedLabel);
 if (currentChoice || !savedLabel) return currentChoice;

 const savedChoice = Object.values(explorerBusinessReflection)
  .flatMap(copy => copy.choices[stage])
  .find(choice => choice.label === savedLabel);
 return choices.find(choice => choice.icon === savedChoice?.icon);
}

export function localizeExplorerProductIdea(savedLabel: string, locale: Locale): VisualChoice | undefined {
 return localizeExplorerReflectionChoice(savedLabel, locale, "create-an-idea");
}
