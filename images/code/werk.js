// werk.js — de inhoud van alle portfolio-stukken (kier, laden, vouwblad, vermist, rits, kortom, bel, kookwekker …). Eén lijst: pas hem hier aan en alles verandert mee.
//   titel  één kort woord werkt het best
//   beeld  een bestand in assets/werk/ (ongeveer 1100 pixels, staand of liggend)
//   zin    één of twee zinnen
//   url    mag leeg blijven; anders komt er een knop naar de projectpagina
//   model  mag ontbreken: een 3D-model uit assets/modellen/ (voor vacuüm en werktekening)
//   film   mag ontbreken: een filmpje uit assets/ (voor duimboek)
// over     de tekst van kortom: [kort|lang] is een woord dat bij een klik langer wordt (dat mag in elkaar), {benen.jpg} is een beeld in de regel
// contact  de deurbellen van bel. Dit zijn voorbeelden: vul je eigen tekst en url in (bijvoorbeeld "mailto:…")
window.WERK = {
  naam: "Grey matter", // de naam als letterbeeld in alle stukken (was: "Mick van der Woord")
  thuis: "../../index.html", // waar de knop "terug naar het begin" heen gaat
  over: "[Hoi.|Ik maak [dingen|[lampen|lampen op benen {benen.jpg}], [gezichten|gezichten die pas bestaan als het licht aangaat {gezicht.jpg}] en [ramen|ramen die het licht breken {raam.jpg}]]. [Waarom?|Omdat we [vergeten|tussen het dagelijks leven door vergeten] dat we [dieren zijn|zelf ook dieren zijn, met [een brein|een grijze massa] voor een wereld die niet meer bestaat {masker.jpg}]. We zien [onszelf|ons eigen binnenste] terug in [alles|de dingen om ons heen {verbinding.jpg}]. Zo maken we [het onbekende vertrouwd|het onbekende vertrouwd, en het levenloze levend {tv.jpg}].]]",
  contact: [
    { titel: "mail", tekst: "jij@voorbeeld.nl", url: "" },
    { titel: "instagram", tekst: "@jouwnaam", url: "" },
    { titel: "telefoon", tekst: "bel mij", url: "" },
    { titel: "werk", tekst: "kom binnen", url: "45-kier.html" }
  ],
  projecten: [
    { titel: "benen", beeld: "benen.jpg", zin: "Een lamp op eigen benen. De experimenten van de 24 dagen, samengevoegd tot één object.", url: "" },
    { titel: "gezicht", beeld: "gezicht.jpg", zin: "Een gezicht van oranje filament. Het bestaat pas als het licht aangaat.", url: "" },
    { titel: "raam", beeld: "raam.jpg", zin: "Een geprint raam dat het licht van het scherm erachter breekt.", url: "" },
    { titel: "hand", beeld: "hand.jpg", zin: "Een hand, verpakt als fruit.", url: "" },
    { titel: "kasteel", beeld: "kasteel.jpg", model: "kasteel", zin: "Een eerste test met doorzichtig filament, in het hoge gras.", url: "" },
    { titel: "masker", beeld: "masker.jpg", film: "masker.mp4", zin: "Een geprint gezicht. Wat zit erachter?", url: "" },
    { titel: "tv", beeld: "tv.jpg", zin: "Breinweefsel als opslag, op een oude beeldbuis.", url: "" },
    { titel: "kaart", beeld: "kaart.jpg", zin: "Een speelkaart uit een spel dat niet bestaat.", url: "" },
    { titel: "verbinding", beeld: "verbinding.jpg", model: "verbinding", zin: "Verbindingsstukken die in één hand passen.", url: "" },
    { titel: "asbak", beeld: "asbak.jpg", zin: "Een geprinte asbak.", url: "" },
    { titel: "container", beeld: "container.jpg", model: "container", zin: "Een zeecontainer waar je doorheen kijkt.", url: "" },
    { titel: "schedel", beeld: "schedel.jpg", zin: "Een gedownload artefact. Wat blijft er over van de waarde?", url: "" }
  ]
};
