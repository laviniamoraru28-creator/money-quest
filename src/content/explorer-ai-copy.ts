import type {Locale} from "@/i18n/config";

type ExplorerAiCopy = {
  actions: readonly [string,string,string,string,string];
  tapAll:string;
  share:string;
  keepPrivate:string;
  correct:string;
  retry:string;
};

export const explorerAiCopy:Record<Locale,ExplorerAiCopy>={
 en:{actions:["Choose a robot job","Build a clear instruction","Tap every coin","Check the AI count","Sort safe and private"],tapAll:"Tap each picture",share:"OK to share",keepPrivate:"Keep private",correct:"You checked it",retry:"Try another place"},
 ro:{actions:["Alege rolul robotului","Construiește o instrucțiune clară","Atinge fiecare monedă","Verifică numărătoarea AI","Separă public și privat"],tapAll:"Atinge fiecare imagine",share:"Poți spune",keepPrivate:"Păstrează privat",correct:"Ai verificat",retry:"Încearcă alt loc"},
 es:{actions:["Elige el trabajo del robot","Crea una instrucción clara","Toca cada moneda","Comprueba la cuenta de la IA","Separa lo público y lo privado"],tapAll:"Toca cada imagen",share:"Se puede compartir",keepPrivate:"Mantener privado",correct:"Lo has comprobado",retry:"Prueba otro lugar"},
 fr:{actions:["Choisis le rôle du robot","Construis une consigne claire","Touche chaque pièce","Vérifie le compte de l’IA","Trie public et privé"],tapAll:"Touche chaque image",share:"Peut être partagé",keepPrivate:"Garder privé",correct:"Tu as vérifié",retry:"Essaie un autre endroit"},
 de:{actions:["Wähle den Roboterjob","Baue einen klaren Auftrag","Tippe jede Münze an","Prüfe die KI-Zählung","Sortiere öffentlich und privat"],tapAll:"Tippe jedes Bild an",share:"Darf geteilt werden",keepPrivate:"Privat halten",correct:"Du hast geprüft",retry:"Probiere den anderen Ort"},
 it:{actions:["Scegli il lavoro del robot","Crea un’istruzione chiara","Tocca ogni moneta","Controlla il conteggio IA","Separa pubblico e privato"],tapAll:"Tocca ogni immagine",share:"Si può condividere",keepPrivate:"Tieni privato",correct:"Hai controllato",retry:"Prova un altro posto"},
 pt:{actions:["Escolhe o trabalho do robô","Cria uma instrução clara","Toca em cada moeda","Confere a contagem da IA","Separa público e privado"],tapAll:"Toca em cada imagem",share:"Pode ser partilhado",keepPrivate:"Manter privado",correct:"Conferiste",retry:"Tenta outro lugar"},
 nl:{actions:["Kies de robottaak","Bouw een duidelijke opdracht","Tik elke munt aan","Controleer de AI-telling","Sorteer openbaar en privé"],tapAll:"Tik op elke afbeelding",share:"Mag gedeeld worden",keepPrivate:"Privé houden",correct:"Je hebt het gecontroleerd",retry:"Probeer de andere plek"},
 pl:{actions:["Wybierz zadanie robota","Zbuduj jasne polecenie","Dotknij każdej monety","Sprawdź liczenie AI","Oddziel publiczne od prywatnego"],tapAll:"Dotknij każdego obrazka",share:"Można udostępnić",keepPrivate:"Zachowaj prywatność",correct:"Sprawdzone",retry:"Spróbuj innego miejsca"}
};
