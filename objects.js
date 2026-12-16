// De zwevende 3D-objecten op de index. Elk object is een model (stl of obj) dat naar een pagina linkt.
// - model: het 3D-bestand; link: de pagina; label: de naam die je ziet als je erover gaat.
// - start: beginplek als deel van de breedte en hoogte van het scherm (0–1).
// - glass: true maakt het object van glas in plaats van metaal.
// - sway: true laat het wiegen in plaats van ronddraaien.
// - face: true maakt het gezichtje: dat heeft geen model nodig (laat "model" leeg), zie makeFace in object.js.
// Je kunt dit ook doen in de Archief Editor: "index" → "+ Pagina" (sleep een .stl of .obj).

window.OBJECTS = [
  {
    "model": "images/connectors/connectors.stl",
    "fallback": "images/connectors/connectors.stl.js",
    "link": "connectors.html",
    "label": "overige connecties",
    "start": [
      0.12,
      0.65
    ]
  },
  {
    "model": "images/24days/Asset 1.obj",
    "link": "24days.html",
    "label": "24 days challenge",
    "start": [
      0.78,
      0.7
    ],
    "glass": true
  },
  {
    "model": "images/icon/container.obj",
    "link": "alles.html",
    "label": "alle beelden",
    "start": [
      0.84,
      0.08
    ]
  },
  {
    "model": "images/code/code.obj",
    "link": "code.html",
    "label": "code tests",
    "sway": true,
    "start": [
      0.1,
      0.08
    ]
  },
  {
    "model": "",
    "face": true,
    "link": "karakters.html",
    "label": "de karakters achter AI",
    "start": [
      0.05,
      0.76
    ]
  }
];
