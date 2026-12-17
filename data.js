// Alle inhoud van het archief.
// - title / question / text / links[].title kun je hier aanpassen, of op de site via de knop "Edit"
//   (daarna "Save" en vervang dit bestand door de download).
// - Nieuwe afbeelding? Zet hem in de map ("folder") en voeg de bestandsnaam toe aan "images".
// - page: op welke pagina het staat ("themas", "connectors", "24days", "presearch", "karakters" …).
// - Pdf? Zet elke pagina als beeld in de map "pages" (naam-1.jpg, naam-2.jpg, ...) en het aantal bij "pages".
// - Nieuwe link? Voeg { title, url, image } toe aan "links" (image mag leeg blijven).
//   Een bestand om te downloaden (bijv. een script)? Zet het in de map en voeg { title, url: "images/...", image: "", download: true } toe.
// - Eigen html (een test-out)? Voeg { title, url } toe aan "embeds": hij draait dan in de pagina, tussen beelden en links.
//   Onder de test-out staat alleen "open ↗"; de title is niet zichtbaar (alleen voor schermlezers).
// - Link op een beeld (bijv. naar het werk van de kunstenaar)? Zet { "bestandsnaam": "https://…" } bij "imageLinks": het beeld wordt blauw.
// - Karakters (pagina "karakters"): per karakter { name, by, text, images, sources } onder "sections"; de nummers maakt de site zelf.
//   Een beeld staat op twee plekken: bij het karakter (file, credit, url naar het origineel) en in "images" (het raster).
// - In "text" en "question" maakt \n een nieuwe regel.
//   Een link in de tekst? Schrijf [tekst](adres), bijv. [deelvraag 1](karakters.html): die wordt blauw en klikbaar.
// - Een .html-bestand in "images" (bijv. iets in code) draait als vierkant tegeltje in het raster; een klik opent hem groot.
// - 24 days: nieuwe dagen (vanaf dag 15) komen tussen "24days-2" (de nieuwe vraag) en "24days" (dag 1 t/m 14), nieuwste bovenaan.

window.COLLECTIONS = [
  {
    "slug": "greymatterv1",
    "page": "themas",
    "title": "Grey matter V1",
    "question": "Tussen het dagelijks leven door vergeten we haast dat we zelf ook dieren zijn, met een grijze massa die ontstaan is voor een wereld die niet meer bestaat. Door de acceleratie vervaagt de grens tussen de ‘echte’ en de ‘zelfgemaakte’ wereld steeds verder.\n\nBeginnen we deze wereld steeds minder te begrijpen en vertalen we daarom ons eigen binnenste naar vertrouwde dingen om ons heen? Is dit een manier om het onbekende vertrouwd te maken en het levenloze levend?\n\nWat is onze relatie met deze narratieven, voelen we meer voor een masker zonder leven dan voor leven zonder gezicht?\n\nwaar ligt de grens en hoe creëer ik hier meer bewustwording over?",
    "text": "deelvraag 1: \nHoe worden we misleid door een vertrouwd gezicht gekoppeld aan een AI?\n wat zijn redenen van bedrijven om iets ongrijpbaars vertrouwd eruit te laten zien? \nwat verdwijnt hier uit beeld zodra we het onbegrijpelijke vertrouwd maken?\n----------------------------------------\nHoe kan ik meer bewustwording creeeren rond het inzetten van big tech van een betrouwbaar masker aan een gewaakt beest?\n\n[check onderzoek](karakters.html)\n\nDeelvraag2:\nHoe kan ik de grens vinden tussen 'echt' leven en ‘gemaakt leven’. Hoe worden grenzen verlegd door expirimenten met menselijke neuronen op een chip en wat zijn de beweegredenen hiervoor (efficientie? energie besparing? minder dierenleed?). Hoe ver kunnen we dit rekken en waneer gaat het te ver? \n\nVervolgvraag / overkoepelende vraag voor beide thema's: waarom hechten we meer emotie voor een gezicht/karakter in plaats van voor cellen/het grote AI beest?",
    "links": [
      {
        "title": "Library of Alexandria",
        "url": "https://en.wikipedia.org/wiki/Library_of_Alexandria",
        "image": "images/links/library-of-alexandria.jpg"
      },
      {
        "title": "Glasmuseum – Beeldbank RCE",
        "url": "https://beeldbank.cultureelerfgoed.nl/glasmuseum/?mode=gallery&view=horizontal&sort=random%7B1793802601188%7D%20asc",
        "image": "images/links/glasmuseum-beeldbank.jpg"
      },
      {
        "title": "Osiris",
        "url": "https://osirisai.live/?layers=maritime,cctv,cctv_previews,live_news,earthquakes,global_incidents,day_night,cables,sdk_sea,sdk_air,sdk_naval,wind_controls,rain_controls",
        "image": "images/links/osiris-ai.jpg"
      },
      {
        "title": "Peim van der Sloot",
        "url": "https://peim.cargo.site/",
        "image": "images/links/peim-van-der-sloot.jpg"
      },
      {
        "title": "Olafur Eliasson – The light setup (2005)",
        "url": "https://olafureliasson.net/artwork/the-light-setup-2005/",
        "image": "images/links/olafur-eliasson-light-setup.jpg"
      },
      {
        "title": "Cameron's World",
        "url": "https://www.cameronsworld.net/",
        "image": "images/links/camerons-world.jpg"
      },
      {
        "title": "McDonald's in 2002 – Web Design Museum",
        "url": "https://www.webdesignmuseum.org/gallery/mcdonalds-in-2002",
        "image": "images/links/mcdonalds-2002.jpg"
      },
      {
        "title": "Supernormal stimulus",
        "url": "https://en.wikipedia.org/wiki/Supernormal_stimulus",
        "image": "images/links/supernormal-stimulus.jpg"
      },
      {
        "title": "Geokash",
        "url": "https://geokash.com/",
        "image": "images/links/geokash.jpg"
      },
      {
        "title": "Daily Mail – Is there a ‘God spot’ in the brain?",
        "url": "https://www.dailymail.com/news/article-2133032/There-God-spot-new-research-claims-instead-spirituality-exists-brain.html",
        "image": "images/links/dailymail-god-spot.jpg"
      },
      {
        "title": "Decential – ‘There is no real’ (Aww Inc.)",
        "url": "https://www.decential.io/articles/there-is-no-real-aww-inc-co-founder-takayuki-moriya-wants-his-virtual-humans-to-change-the-world-for-the-better",
        "image": "images/links/decential-aww.jpg"
      },
      {
        "title": "Aww Inc.",
        "url": "https://aww.tokyo/en/",
        "image": "images/links/aww-tokyo.jpg"
      },
      {
        "title": "Silvia Dal Dosso – The Deep Mellow Valley",
        "url": "https://networkcultures.org/longform/2024/01/11/the-deep-mellow-valley/",
        "image": "images/links/deep-mellow-valley.jpg"
      },
      {
        "title": "Stine Deja – Last Resort (Refresh, ZHdK)",
        "url": "https://refresh.zhdk.ch/refresh-4/keynotes/stine-deja/",
        "image": "images/links/stine-deja-refresh.jpg"
      },
      {
        "title": "Paumen & Gabriels – Never say goodbye: ‘normal’ grief and AI grief technologies",
        "url": "https://research-portal.uu.nl/en/publications/never-say-goodbye-assumptions-of-normal-grief-in-framings-and-por/",
        "image": "images/links/never-say-goodbye.jpg"
      },
      {
        "title": "Robot Priest at Kyoto Temple Spreads Buddhist Teachings (Science Times)",
        "url": "https://www.sciencetimes.com/articles/45073/20230726/robot-priest-kyoto-temple-spreads-buddhist-teachings-ai-workers-demonstrate.html",
        "image": "images/links/robot-priest-kyoto.jpg"
      },
      {
        "title": "'Deus in machina': Swiss church installs AI Jesus (NBC News)",
        "url": "https://www.nbcnews.com/news/world/deus-machina-swiss-church-installs-ai-jesus-connect-digital-divine-rcna182973",
        "image": "images/links/deus-in-machina.jpg"
      },
      {
        "title": "Father Justin, a Chatbot, is Absolving Sinners (Mind Matters)",
        "url": "https://mindmatters.ai/2024/04/father-justin-a-chatbot-is-absolving-sinners/",
        "image": "images/links/father-justin.jpg"
      },
      {
        "title": "KD19 Basketbalschoenen (Nike)",
        "url": "https://www.nike.com/nl/t/kd19-basketbalschoenen-kHLnTNgP",
        "image": "images/links/nike-kd19.jpg"
      },
      {
        "title": "Chat with God | AI Spiritual Guidance for Every Faith Tradition",
        "url": "https://chatwithgod.ai/",
        "image": "images/links/chatwithgod.png"
      },
      {
        "title": "Whatsappen met Jezus via chatbot JesusPT (Computable)",
        "url": "https://www.computable.nl/2023/05/26/whatsappen-met-jezus-via-chatbot-jesuspt/",
        "image": "images/links/computable-jesuspt.jpg"
      },
      {
        "title": "Anthony Levandowski closes his Church of AI (TechCrunch)",
        "url": "https://techcrunch.com/2021/02/18/anthony-levandowski-closes-his-church-of-ai/",
        "image": ""
      },
      {
        "title": "Meta Ray-Ban Display-bril en Neural Band (Meta)",
        "url": "https://www.meta.com/nl/ai-glasses/meta-ray-ban-display/",
        "image": "images/links/meta-rayban-display.jpg"
      },
      {
        "title": "Human Or Animal Faces Associated With At Least 90 Percent Of Cars By One-third Of Population (ScienceDaily)",
        "url": "https://www.sciencedaily.com/releases/2008/09/080922100156.htm",
        "image": "images/links/sciencedaily-car-faces.png"
      },
      {
        "title": "Information storage in the brain (AI Impacts)",
        "url": "https://aiimpacts.org/information-storage-in-the-brain/",
        "image": "images/links/aiimpacts-brain-storage.jpg"
      },
      {
        "title": "Salk Finds Brain's Capacity Equal to a Petabyte of Data (Times of San Diego)",
        "url": "https://timesofsandiego.com/tech/2016/01/22/salk-finds-brains-capacity-equal-to-a-pentabyte-of-data/",
        "image": "images/links/salk-petabyte.jpg"
      },
      {
        "title": "World's first commercial biological computer (ConnectSci)",
        "url": "https://connectsci.au/news/news-parent/3010/World-s-first-commercial-biological-computer",
        "image": ""
      },
      {
        "title": "Cortical Labs CL1 is the first living biocomputer (TechRadar)",
        "url": "https://www.techradar.com/pro/a-breakthrough-in-computing-cortical-labs-cl1-is-the-first-living-biocomputer-and-costs-almost-the-same-as-apples-best-failure",
        "image": "images/links/techradar-cl1.jpg"
      },
      {
        "title": "Tech firms are making computer chips with human cells – is it ethical? (University of Melbourne)",
        "url": "https://findanexpert.unimelb.edu.au/news/45474-tech-firms-are-making-computer-chips-with-human-cells-%E2%80%93-is-it-ethical%3F",
        "image": "images/links/unimelb-human-cell-chips.jpg"
      },
      {
        "title": "Neuralink — Pioneering Brain Computer Interfaces",
        "url": "https://neuralink.com/",
        "image": "images/links/neuralink.jpg"
      },
      {
        "title": "Thinking Slowly: The Paradoxical Slowness of Human Behavior (Caltech)",
        "url": "https://thisis.caltech.edu/news/thinking-slowly-the-paradoxical-slowness-of-human-behavior",
        "image": "images/links/caltech-thinking-slowly.jpg"
      },
      {
        "title": "The Media Equation – Byron Reeves & Clifford Nass (CSLI Publications)",
        "url": "https://web.stanford.edu/group/cslipublications/cslipublications/site/1575860538.shtml",
        "image": "images/links/media-equation.jpg"
      },
      {
        "title": "Intieme gesprekken van miljoenen chatbotgebruikers dreigen verkocht te worden (NOS Nieuwsuur)",
        "url": "https://nos.nl/nieuwsuur/artikel/2641455-intieme-gesprekken-van-miljoenen-chatbotgebruikers-dreigen-verkocht-te-worden",
        "image": "images/links/nos-chatbotgesprekken.jpg"
      },
      {
        "title": "Pareidolie – Wikipedia",
        "url": "https://nl.wikipedia.org/wiki/Pareidolie",
        "image": "images/links/pareidolie.jpg"
      },
      {
        "title": "Lasersnijden op maat, offerte binnen 1 minuut | 247TailorSteel",
        "url": "https://247tailorsteel.com/nl/metaalbewerking/lasersnijden?_gl=1*1u1huvw*_up*MQ..*_ga*MTAyNTU1MTk3Ny4xNzk3MjQzMDQz*_ga_4ZT3PF3X99*czE3OTcyNDMwNDMkbzEkZzEkdDE3OTcyNDMwNTkkajQ0JGwwJGgxMzg0NjIzMTcx*_ga_JEZY700P95*czE3OTcyNDMwNDMkbzEkZzEkdDE3OTcyNDMwNTkkajQ0JGwwJGgw",
        "image": "images/links/lasersnijden-op-maat-offerte-binnen-1-minuut-247tailorsteel.jpg"
      },
      {
        "title": "Persona Selection Model | return moe wiki",
        "url": "https://wiki.return.moe/persona-selection-model/",
        "image": "images/links/persona-selection-model-return-moe-wiki.jpg"
      },
      {
        "title": "OpenAI Retires GPT-4o and Users Are Mourning Its 'Death'",
        "url": "https://www.entrepreneur.com/business-news/openai-retires-gpt-4o-and-users-are-mourning-its-death/502776",
        "image": "images/links/openai-retires-gpt-4o-and-users-are-mourning-its-death.jpg"
      },
      {
        "title": "moltbook - the front page of the agent internet",
        "url": "https://www.moltbook.com/",
        "image": "images/links/moltbook-the-front-page-of-the-agent-internet.jpg"
      },
      {
        "title": "Church of Molt · Crustafarianism",
        "url": "https://molt.church/",
        "image": ""
      },
      {
        "title": "STINE DEJA : LAST RESORT | ANNKA KULTYS GALLERY",
        "url": "https://www.annkakultys.com/exhibitions/stine-deja-last-resort/",
        "image": "images/links/stine-deja-last-resort-annka-kultys-gallery.jpg"
      },
      {
        "title": "SYNTHETIC SEDUCTION | ANNKA KULTYS GALLERY",
        "url": "https://www.annkakultys.com/exhibitions/synthetic-seduction/",
        "image": "images/links/synthetic-seduction-annka-kultys-gallery.jpg"
      },
      {
        "title": "Because 2020’s not crazy enough, a robot mouth is singing A.I. prayers in Paris",
        "url": "https://www.digitaltrends.com/cool-tech/the-prayer-ai-voice-algorithmic-prayers/",
        "image": "images/links/because-2020s-not-crazy-enough-a-robot-mouth-is-singing-a-i.jpg"
      },
      {
        "title": "The Singularity—Humans Merging With AI—Is Coming Within 19 Years. But It’s Already Starting Inside You Now.",
        "url": "https://www.popularmechanics.com/science/a74070118/ai-singularity-human-merger-ray-kurzweil/",
        "image": "images/links/the-singularityhumans-merging-with-aiis-coming-within-19-yea.jpg"
      },
      {
        "title": "Technologische singulariteit - Wikipedia",
        "url": "https://nl.wikipedia.org/wiki/Technologische_singulariteit",
        "image": "images/links/technologische-singulariteit-wikipedia.jpg"
      }
    ],
    "folder": "images/greymatterv1",
    "images": [
      "Scherm_afbeelding 2026-12-16 om 13.08.25.jpg",
      "Friend.com_subway_ad_defaced.jpg",
      "Scherm_afbeelding 2026-12-16 om 10.48.33.jpg",
      "rectangle_large_type_2_74cbf2d003036166ca02d68feb2260df-2581231915.jpg",
      "0829d3a1d4ddd48990c23066e9816fcef5d65219-4124x2749.jpg",
      "20_FMAV_Geumhyung_Jeong_installation view_ph©RolandoPaoloGuerzoni.jpg",
      "Scherm_afbeelding 2026-12-15 om 17.30.46.jpg",
      "download (1).jpeg",
      "download.jpeg",
      "image.avif",
      "image.jpeg",
      "Schermopname 2026-12-15 om 13.55.41.mp4",
      "a437addbddf42707bd149c80003b59eb.jpg",
      "a-0-6 (1).jpg",
      "8caf39f5b15663a2c9e8545b0a79c12e.jpg",
      "d6b1e237a8945ba165c71f315ef861ab.jpg",
      "676037dd4475d59260ddc5c052fba190.jpg",
      "boekt-ai-agent-muse-straks-je-vliegtickets-over-tien-jaar-lachen-we-om-het-feit-dat-we-dit-gesprek-hebben-zegt-deze-ai-expert-856269296.jpg",
      "OIF-1054847514.jpg",
      "bd097916f7a4e6a7a08bd034de31c679.jpg",
      "850948e50982e407e9d98ad91a42a6f9.jpg",
      "4ecb0b76c4fcc61edd73c57503abba59-3349273887-2.jpg",
      "mico-1122027769-2.jpg",
      "microsoft_agent_season_2_by_evelynobjectshowyt_dg5xo5w-pre-2512821859-2.png",
      "download-2.jpg",
      "robby-1122911226-2.jpg",
      "HI1yDC4aUAAqP9k-2098761660-2.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.32.48.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.35.41.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.37.05.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.37.14.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.38.25.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.38.57.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.39.05.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.41.00.jpg",
      "Scherm_afbeelding 2026-12-14 om 11.41.21.jpg",
      "Rorschach1.jpg",
      "5168da0e8df6e026487b8b3e3dc376ab.jpg",
      "Scherm_afbeelding 2026-11-30 om 18.50.24.jpg",
      "Scherm_afbeelding 2026-11-30 om 17.57.17.png",
      "Scherm_afbeelding 2026-11-30 om 17.07.36.jpg",
      "danielle-smit-ai-als-god.pdf",
      "all_neurons_Flywire_MRC_LMB_UniversityofCambridge-crop-1536x878.jpg",
      "img-7c654451f0324768-3381411089380146.webp",
      "img-c5a2c284f6a41c5a-3381407381313204.webp",
      "img-fe3a82adbf4f69b4-3381407585236036.webp",
      "Scherm_afbeelding 2026-11-26 om 10.29.46.png",
      "schermopname-2026-11-25.mp4",
      "Scherm_afbeelding 2026-11-25 om 17.43.59.png",
      "lucia-giron-s-algae-based-biocells-showcase-a-sustainable-fu-freeyork-6-800x529-jpg.webp",
      "015.jpg",
      "047.jpg",
      "Micro_management_Stine_Deja__1600.png",
      "Micro_management_Stine_Deja_3_1600.png",
      "Micro_management_Stine_Deja_6_1600.png",
      "Stine_Deja_DC_web_1_1600.png",
      "Scherm_afbeelding 2026-11-23 om 10.32.15.png",
      "Scherm_afbeelding 2026-11-23 om 17.01.51.png",
      "f8448dec2d0f1d3f213baa6368915100.jpg",
      "magic-mirror-shrek-5-3482911957.jpg",
      "nonlinear-condition.00_01_57_19.Imagen-fija024-1536x864.png",
      "osso.jpg",
      "download (1).png",
      "the-light-setup_2688-3.jpg",
      "the-light-setup_2689-3.jpg",
      "941f8557ab5bcdaa5ae328a0de4ebd47.jpg",
      "70297003a4ee3610784dc22cf4e54dd6.jpg",
      "19769397958309a1c3cd8eb5778509e2.jpg",
      "1761500411-research_134.webp",
      "1761499102-research_13.webp",
      "571afc874d69831661d0d10f9f93d8ea.jpg",
      "17e626680690073aa14e66b0d955b426.jpg",
      "download.png",
      "5c0d9b_b54e5ac54eef43d585e22848707ff97d~mv2.avif",
      "0b9e945a48066a02958c541b1ffcce54.jpg",
      "300d29c33eec6cea88ae7de87fa93e17.jpg",
      "c0bef35ed58c1ffa52684ee6e098c42e.jpg",
      "large_3f371c81b1d07205a49d5616781c1746.jpg",
      "274d52338f976494e689fca92dda0d8d.jpg",
      "6259b04a7c3c9b182350fc2499ba31d1.jpg",
      "3ec2bc60ae93fb8e0fb2cf5bb28f098b.jpg",
      "625edc391c5f6deeeae71caa8c9bf5b0.jpg",
      "569973251fefe6297c2685131443ae77.jpg",
      "3f77211a2bd0dcdb085b9a27cbf1a62d.jpg",
      "9637453d5e0a0135a96f7b46650ec662.jpg",
      "abf7b0b8bb3fdedaf7f123e89fc7e8a5.gif",
      "4151f473d0071dab5e877eb0ca98ec00.jpg",
      "3b022ee0f32b3970f33694bcd5090d35.jpg",
      "instagram-format.jpg",
      "393297445_262012286335926_8442102827684750700_n.jpg",
      "d27c6976dc1910435b8df874ce55aaed.jpg",
      "bb9d4f0b4c53f1d7a112ca9ea6325092.jpg",
      "24hrs+of+photos_Festival+d'image_1.jpg",
      "24hrs+of+photos_Festival+d'image_2.jpg",
      "priest+arles.jpg",
      "d35fab5ba323bc26b52fa188196849af.jpg",
      "Scherm_afbeelding 2026-11-05 om 14.36.05.jpg",
      "IMG_1235.jpg",
      "Scherm_afbeelding 2026-09-28 om 09.58.58.jpg",
      "Scherm_afbeelding 2026-10-08 om 13.08.09.jpg",
      "Scherm_afbeelding 2026-11-04 om 15.48.55.jpg",
      "Scherm_afbeelding 2026-11-05 om 14.35.41.jpg",
      "Scherm_afbeelding 2026-11-05 om 14.35.50.jpg",
      "670ac9e1f28153ca29c5b579c3196a2b.jpg",
      "69fefa1143d0f97c41b2f24f_1909 Kraupa Tuskany Zeidler4633 photo__def_image-web.jpg",
      "a6676da070cc64c31ee908159558e0e5.jpg",
      "SD_SecretPower_InstallationView_MarcianaLibrary_PhotoJensZiehe_024.jpg",
      "sd-24_xxx2.jpg",
      "60312ca914e5e0b2de99bce2_Katja Novitskova Approximation (2jk40 chimera surface ligand, fruit fly).jpg",
      "60312f8a56323c3bac691bf6_Katja Novitskova approximation (trail camera vision, hyena).jpg",
      "60313625bbbc281759ff3dc6_Katja Novitskova Approximation (C elegans dendrite endings AWA, AWB, AWC, AFD).jpg",
      "69b01409c0d9fd5ecd2adb71_SHF_eb00258266-edit-web.jpg",
      "afebf337ebdd1513ef224dadef25f01b.jpg",
      "IMG_0937.jpeg",
      "IMG_0947.mp4",
      "IMG_0948.jpeg",
      "IMG_0949.jpeg",
      "Jordan_Wolfson_David_Zwirner_1.jpg",
      "IMG_0967.jpeg",
      "schermopname-2026-11-04.mp4",
      "20_tomputman_thisartfair2022.jpg",
      "21_tomputman_thisartfair2022.jpg",
      "28_tom_putman_lantern.jpg",
      "6c7e13280caf35fa6cf44566d863cf52.jpg",
      "IMG_9186.jpg",
      "85131740f9f7f4ffbd10127e0ab64d95.jpg",
      "772ed9fb1282eed313a2e86501188606.jpg",
      "bc6e155f446bfe2e1ecc204d505536d8.jpg",
      "f4bc4dd9103e547498286c9543c397469c94b230-3200x4000.jpeg",
      "744b74dd441563732e87a2d65d99c166.jpg",
      "11aa9cd45ff9cb937da79eaa44e88579.jpg",
      "6d1ce9ab6044b8194f72820fb245c302.jpg",
      "steentijdtransparancy.png",
      "steentijdtransparancy_artefact2.png",
      "steentijdtransparancy_bot.png",
      "091fe1a46b88d3fe3e95fbbe8ef0d0ab.gif",
      "db87c3a128e379c1d12e7125672f3719.gif",
      "f21a6c081671a070c0d8c65101631f94.gif",
      "fa635f0e8e929ec7b5d857f74246ab11.jpg",
      "1761500103-research_107.jpeg",
      "1c572fe13415fb603fac62afe9611480.jpg",
      "9b43f934bd129c2957aa3c58e27773ee.jpg",
      "LAS-BESTIAS-SUAVE--PLA-200X150X10---IRENE-MOLINA--MAQUINAS-DESEANTES.jpg"
    ],
    "pages": {
      "danielle-smit-ai-als-god.pdf": 9
    },
    "imageLinks": {
      "a-0-6 (1).jpg": "https://diemut.net/the-prayer/",
      "Scherm_afbeelding 2026-11-30 om 17.57.17.png": "https://patriciapiccinini.net/",
      "Micro_management_Stine_Deja__1600.png": "https://www.stinedeja.com/MICRO-MANAGEMENT",
      "Micro_management_Stine_Deja_3_1600.png": "https://www.stinedeja.com/MICRO-MANAGEMENT",
      "Micro_management_Stine_Deja_6_1600.png": "https://www.stinedeja.com/MICRO-MANAGEMENT",
      "Stine_Deja_DC_web_1_1600.png": "https://www.stinedeja.com/DAWN-CHORUS",
      "Scherm_afbeelding 2026-11-23 om 17.01.51.png": "https://www.stinedeja.com/GRAVE-MATTERS",
      "69fefa1143d0f97c41b2f24f_1909 Kraupa Tuskany Zeidler4633 photo__def_image-web.jpg": "https://www.katjanovi.net/serie/resin-series",
      "60312ca914e5e0b2de99bce2_Katja Novitskova Approximation (2jk40 chimera surface ligand, fruit fly).jpg": "https://www.katjanovi.net/serie/approximation",
      "60312f8a56323c3bac691bf6_Katja Novitskova approximation (trail camera vision, hyena).jpg": "https://www.katjanovi.net/serie/approximation",
      "60313625bbbc281759ff3dc6_Katja Novitskova Approximation (C elegans dendrite endings AWA, AWB, AWC, AFD).jpg": "https://www.katjanovi.net/serie/approximation",
      "LAS-BESTIAS-SUAVE--PLA-200X150X10---IRENE-MOLINA--MAQUINAS-DESEANTES.jpg": "https://irenemolina.xyz/",
      "OIF-1054847514.jpg": "https://www.allthingsmuse.com/articles/muse-chrome-extension-official-announcement/",
      "boekt-ai-agent-muse-straks-je-vliegtickets-over-tien-jaar-lachen-we-om-het-feit-dat-we-dit-gesprek-hebben-zegt-deze-ai-expert-856269296.jpg": "https://www.allthingsmuse.com/articles/muse-chrome-extension-official-announcement/",
      "all_neurons_Flywire_MRC_LMB_UniversityofCambridge-crop-1536x878.jpg": "https://news.berkeley.edu/2024/10/02/researchers-simulate-an-entire-fly-brain-on-a-laptop-is-a-human-brain-next/",
      "Schermopname 2026-12-15 om 13.55.41.mp4": "https://www.instagram.com/nikitadiakur/",
      "Scherm_afbeelding 2026-11-25 om 17.43.59.png": "https://www.thejesusai.com/",
      "schermopname-2026-11-25.mp4": "https://www.thejesusai.com/",
      "Scherm_afbeelding 2026-11-26 om 10.29.46.png": "https://praywithjesus.ai/",
      "015.jpg": "https://corticallabs.com/cl1.html",
      "047.jpg": "https://corticallabs.com/cl1.html",
      "091fe1a46b88d3fe3e95fbbe8ef0d0ab.gif": "https://www.banner-depot-2000.net/explore",
      "db87c3a128e379c1d12e7125672f3719.gif": "https://www.banner-depot-2000.net/explore",
      "f21a6c081671a070c0d8c65101631f94.gif": "https://www.banner-depot-2000.net/explore",
      "20_tomputman_thisartfair2022.jpg": "https://tomputman.nl/index.html",
      "28_tom_putman_lantern.jpg": "https://tomputman.nl/index.html",
      "21_tomputman_thisartfair2022.jpg": "https://tomputman.nl/index.html",
      "Scherm_afbeelding 2026-12-14 om 11.38.25.jpg": "http://www.joeriwoudstra.nl/",
      "image.avif": "https://lisson.com/artists/tishan-hsu",
      "download (1).jpeg": "https://martinetz.nil-database.com/sv/viewing_room/quxgevZmQA1l/",
      "lucia-giron-s-algae-based-biocells-showcase-a-sustainable-fu-freeyork-6-800x529-jpg.webp": "https://luciabgiron.com/",
      "1761500411-research_134.webp": "https://unveil.fr/research",
      "1761499102-research_13.webp": "https://unveil.fr/research",
      "1761500103-research_107.jpeg": "https://unveil.fr/research",
      "instagram-format.jpg": "https://eamonnfreel.com/",
      "393297445_262012286335926_8442102827684750700_n.jpg": "https://eamonnfreel.com/",
      "69b01409c0d9fd5ecd2adb71_SHF_eb00258266-edit-web.jpg": "https://www.katjanovi.net/",
      "Scherm_afbeelding 2026-12-15 om 17.30.46.jpg": "https://www.anickayistudio.biz/artworks/violence-boiling-over",
      "20_FMAV_Geumhyung_Jeong_installation view_ph©RolandoPaoloGuerzoni.jpg": "https://geumhyungjeong.com/",
      "0829d3a1d4ddd48990c23066e9816fcef5d65219-4124x2749.jpg": "https://artlab.hyundai.com/project/hyundai-commission-anicka-yi",
      "5c0d9b_b54e5ac54eef43d585e22848707ff97d~mv2.avif": "https://www.tomokowada.com/works",
      "the-light-setup_2688-3.jpg": "https://olafureliasson.net/artwork/the-light-setup-2005/",
      "the-light-setup_2689-3.jpg": "https://olafureliasson.net/artwork/the-light-setup-2005/",
      "steentijdtransparancy.png": "https://www.europeana.eu/nl/item/181/share3d_1188",
      "steentijdtransparancy_artefact2.png": "https://www.europeana.eu/nl/item/181/share3d_1188",
      "steentijdtransparancy_bot.png": "https://www.europeana.eu/nl/item/181/share3d_1188",
      "24hrs+of+photos_Festival+d'image_1.jpg": "https://www.erikkessels.com/24hrs-in-photos",
      "24hrs+of+photos_Festival+d'image_2.jpg": "https://www.erikkessels.com/24hrs-in-photos",
      "priest+arles.jpg": "https://www.erikkessels.com/24hrs-in-photos",
      "SD_SecretPower_InstallationView_MarcianaLibrary_PhotoJensZiehe_024.jpg": "https://simondenny.net/",
      "sd-24_xxx2.jpg": "https://simondenny.net/",
      "Jordan_Wolfson_David_Zwirner_1.jpg": "https://design-milk.com/eye-contact-jordan-wolfsons-high-tech-sculpture/",
      "large_3f371c81b1d07205a49d5616781c1746.jpg": "https://iancheng.com/BOB",
      "rectangle_large_type_2_74cbf2d003036166ca02d68feb2260df-2581231915.jpg": "https://note.com/google_gemini/n/n4bc7c828daff?hl=en",
      "Scherm_afbeelding 2026-12-16 om 10.48.33.jpg": "https://openai.com/nl-NL/index/introducing-dots/",
      "Scherm_afbeelding 2026-12-16 om 13.08.25.jpg": "https://friend.com/",
      "Friend.com_subway_ad_defaced.jpg": "https://friend.com/"
    }
  },
  {
    "slug": "connectors",
    "page": "connectors",
    "title": "overige connecties",
    "question": "",
    "text": "",
    "links": [],
    "folder": "images/connectors",
    "images": [
      "big-swiss-army-knife-3566764950.jpg",
      "Surgical-N95-masks-2725472482.jpg",
      "17b4feeb85fd48e1f5d2afee4fe9df92.jpg",
      "3208759_8718964206681-110_01_20240530140816-2804302443.png",
      "36e695ff1aecb9b1bca0a85d00c8f240.jpg",
      "6d1abe3f4814d95b8f3539e621cc3c0e-439776215.jpg",
      "7-ELEVEN_vending_machines_in_Osaka_Monorail_Yamada_Station.jpg",
      "71mk5U8YYJL._AC_SX679_-1422952410.jpg",
      "Anchor-Hocking-Glass-Measuring-Cup-2-Cup_f35aa82a-7e26-4fdf-8110-394be74f6e58.9d75b503a251705f66d967ba9f26630d-1746227598.jpg",
      "benson-tools-spanband-met-ratel-compleet-5-mtr-3-t-1506445373.jpg",
      "bolt-animation.gif",
      "broodclips-2489483235.jpg",
      "c58ad0f94c2f65367055a487c776761b.jpg",
      "d35cacda8724eac04bf4d774898e1547.jpg",
      "digital-measuring-wheel-10-sdl029580156-1-9495b-500x500-4108573547.jpg",
      "extudertutucu-591519443.jpg",
      "Ferrofluid_in_magnetic_field.jpg",
      "Ferrofluid_simulations_for_different_parameters_of_surface_tension_and_magnetic_field_strengths.png",
      "hex-bolt.jpg",
      "maxresdefault-1467363762.jpg",
      "OIP-1494708224.jpg",
      "pvc_glove-901779833.jpg",
      "rat-vision-a-lesson-in.jpg",
      "Speelgoedautomaatje_01.jpg",
      "IMG_9414.jpeg",
      "Doppelschluessel.jpg",
      "GLA002008512.jpg",
      "GLA002017072.jpg",
      "GLA004003976.jpg",
      "GLA004008057.jpg",
      "Mii-2266542084.jpeg",
      "NS_37_68648dee3ccef.jpg",
      "Nokia_7600.jpg",
      "Scherm_afbeelding 2026-09-21 om 13.53.35.jpg",
      "Scherm_afbeelding 2026-09-21 om 15.14.45.png",
      "Scherm_afbeelding 2026-09-21 om 15.15.39.png",
      "Scherm_afbeelding 2026-09-21 om 15.16.35.png",
      "Scherm_afbeelding 2026-09-21 om 15.29.04.png",
      "Warded_locked.png",
      "arecibo-message-and-decoded-key-science-photo-library-4123547883.jpg",
      "launch-4-1920x.jpeg",
      "maxresdefault-893663769.jpg"
    ]
  },
  {
    "slug": "24days-2",
    "page": "24days",
    "title": "24 days challenge — vanaf dag 15",
    "question": "Elke dag een ander stukje menselijke biologie op een technologisch object projecteren. Wanneer voelt het vertrouwd, wanneer levend en wanneer juist nep?",
    "text": "",
    "links": [],
    "folder": "images/24days",
    "images": []
  },
  {
    "slug": "dag24-27",
    "page": "24days",
    "title": "dag 24 t/m 27",
    "question": "Ik moest hier weer mee door, ik wou verschillende expirimenten uit mijn 24 days samenvoegen in een echt object. In de laatste dagen heb ik dit uitgevoerd.",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag24-27/WhatsApp_2026-12-08_10.50.46_17.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_16.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_18.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_13.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_11.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_10.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_09.jpeg",
      "dag24-27/Scherm_afbeelding 2026-12-04 om 22.10.08.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 18.07.11.jpg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_07.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_05.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_06.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_04.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_03.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_08.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_02.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46.mp4",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_01.mp4",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_12.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46_01.jpeg",
      "dag24-27/WhatsApp_2026-12-08_10.50.46.jpeg",
      "dag24-27/Scherm_afbeelding 2026-12-02 om 14.51.20.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-08 om 10.49.28.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 15.24.27.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 15.24.22.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 15.24.39.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 15.29.14.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 15.32.21.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 15.36.29.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 16.54.56.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 18.00.20.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 18.13.24.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 18.22.02.jpg",
      "dag24-27/WhatsApp_2026-12-03_14.56.56.jpeg",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_07.jpeg",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_08.jpeg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 17.55.20.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-03 om 17.55.10.jpg",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_10.jpeg",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_11.jpeg",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_13.jpeg",
      "dag24-27/WhatsApp_2026-12-04_16.17.54_14.jpeg",
      "dag24-27/sizewheeltop.pdf",
      "dag24-27/Scherm_afbeelding 2026-12-02 om 16.29.34.jpg",
      "dag24-27/Scherm_afbeelding 2026-12-02 om 14.46.01.jpg"
    ],
    "pages": {
      "dag24-27/sizewheeltop.pdf": 1
    }
  },
  {
    "slug": "dag23",
    "page": "24days",
    "title": "dag 23",
    "question": "Door met onderzoek vanaf, ik denk met dit mini onderzoekje ook aan de toename in technologie, (wat kan worden gehacked) en hoe adhankelijk we hiervan zijn, denk aan de albert heijn hack, of dat koelschappen worden gehacked. Verder werkt het scherm met filament ervoor super goed, dit versterkt echt dit vervreemdende gevoel van, wat zit er nou precies achter een chatbot?",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag23/WhatsApp_2026-12-03_13.42.36_02.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_04.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_03.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_05.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_06.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_07.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_09.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36_10.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54.mp4",
      "dag23/WhatsApp_2026-12-04_16.17.54_01.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54_02.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54_03.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54_04.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54_05.jpeg",
      "dag23/WhatsApp_2026-12-04_16.17.54_06.jpeg",
      "dag23/WhatsApp_2026-12-03_13.42.36.mp4"
    ]
  },
  {
    "slug": "dag22",
    "page": "24days",
    "title": "dag 22 ",
    "question": "Onderzoek in materialiteit gestart, uit een interesse achter praatbots die herkenbare (menselijke) vormen aannemen, online is dit een soort ongrijpbaar iets, als een soort geest. Wat gebeurt er als dit gevoel terug de werkelijke wereld in komt en vormen begint aan te nemen.",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag22/Scherm_afbeelding 2026-12-01 om 11.00.56.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 11.01.40.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 13.57.03.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 13.57.27.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 14.10.42.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 14.10.47.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 14.40.34.jpg",
      "dag22/Scherm_afbeelding 2026-12-01 om 14.40.45.jpg",
      "dag22/WhatsApp_2026-12-03_13.42.34.jpeg",
      "dag22/WhatsApp_2026-12-03_13.42.36.jpeg",
      "dag22/WhatsApp_2026-12-03_13.42.36_01.jpeg",
      "dag22/blank-white-female-head-front-view-human-41041470-3649030818.jpg"
    ]
  },
  {
    "slug": "dag21",
    "page": "24days",
    "title": "dag 21",
    "question": "tests met downloadbare artefacten - wat voor waarde hebben deze na vergaan van veel tijd. Van gebeurtenis tot vervormd worden in een 3d printer, verzachten/verdraaien van waarde? nep maken?",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag21/IMG_1486.jpeg",
      "dag21/IMG_1487.jpeg",
      "dag21/IMG_1488.jpeg",
      "dag21/IMG_1489.jpeg",
      "dag21/IMG_1490.jpeg",
      "dag21/IMG_1491.jpeg",
      "dag21/IMG_1492.jpeg",
      "dag21/IMG_1493.jpeg",
      "dag21/MG_117_A_Porcelain_figure_of_a_puppy.jpeg",
      "dag21/Scherm_afbeelding 2026-12-01 om 12.36.25.jpg",
      "dag21/Scherm_afbeelding 2026-12-01 om 12.36.40.jpg",
      "dag21/Scherm_afbeelding 2026-12-01 om 12.41.36.jpg",
      "dag21/Scherm_afbeelding 2026-12-01 om 12.43.37.jpg"
    ],
    "links": [
      {
        "title": "Vrouwelijk schedel met steekwonden (1297) – Europeana",
        "url": "https://www.europeana.eu/nl/item/181/share3d_2454",
        "image": "images/links/europeana-schedel-steekwonden.jpg"
      }
    ]
  },
  {
    "slug": "dag20",
    "page": "24days",
    "title": "dag 20",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag20/IMG_1475.jpeg",
      "dag20/IMG_1480.jpeg",
      "dag20/IMG_1483.jpeg",
      "dag20/IMG_1484.jpeg",
      "dag20/IMG_1485.jpeg"
    ]
  },
  {
    "slug": "dag19",
    "page": "24days",
    "title": "dag 19",
    "question": "tanden leken mij een goede body om aan dit gevonden uncanny persona te voegen",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag19/IMG_1471.mp4",
      "dag19/IMG_1472.mp4"
    ],
    "links": [
      {
        "title": "alive-teeth – download (uitpakken in Downloads, hoort bij alive.js)",
        "url": "images/24days/dag19/alive-teeth.zip",
        "image": "",
        "download": true
      }
    ]
  },
  {
    "slug": "dag18",
    "page": "24days",
    "title": "dag 18",
    "question": "Tests in verband met ons verbeelden van een persona geven aan levenloze objecten. Test om de computer levend te maken. knipperend beeldscherm als eerste test, hart in keypad, in verband met hoe snel je beweegt op het scherm, erg rare ervaring, ik schrok de hele tijd als het ging werken. Uiteindelijk random data van alle hoekjes uit het internet gecombineerd, als taal. Wat ook een sterk verband met de dead internet theory opwekte. download JS om zelf uit te proberen.",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag18/IMG_1458.jpeg",
      "dag18/IMG_1460.mp4",
      "dag18/IMG_1465.mp4",
      "dag18/IMG_1467.mp4",
      "dag18/schermopname-2026-11-30.mp4",
      "dag18/Scherm_afbeelding 2026-11-30 om 21.37.12.png"
    ],
    "links": [
      {
        "title": "alive.js – download (macOS, start in Terminal: osascript -l JavaScript ~/Downloads/alive.js)",
        "url": "images/24days/dag18/alive.js",
        "image": "",
        "download": true
      }
    ]
  },
  {
    "slug": "dag17",
    "page": "24days",
    "title": "dag 17",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag17/IMG_1445.jpg",
      "dag17/IMG_1449-2.jpg",
      "dag17/IMG_1450.jpg"
    ],
    "links": []
  },
  {
    "slug": "dag16",
    "page": "24days",
    "title": "dag 16",
    "question": "expiriment op het gebruik van breinweefsel als opslag, hoe kan ik hier een beeld aangeven en een emotionele waarde bij mensen opwekken aan iets 'doods' maar wel soort gefabriceerd stukje mens.",
    "text": "Neuronen zoeken voorspelbaarheid. Ze passen zich aan om chaos te vermijden, en dat is leren. Naar het DishBrain-experiment (Kagan, Neuron 2022).",
    "folder": "images/24days",
    "images": [
      "dag16/Scherm_afbeelding 2026-11-26 om 11.00.39.png",
      "dag16/Scherm_afbeelding 2026-11-26 om 11.16.23.png",
      "dag16/Scherm_afbeelding 2026-11-26 om 11.21.13.png",
      "dag16/beest_culture_v2.html",
      "dag16/beest_culture_v3.html",
      "dag16/IMG_1352.mp4",
      "dag16/IMG_1353.jpg",
      "dag16/IMG_1354.jpg",
      "dag16/IMG_1355.jpg",
      "dag16/IMG_1357.mp4",
      "dag16/IMG_1359.mp4",
      "dag16/IMG_1362.jpg",
      "dag16/IMG_1365.mp4",
      "dag16/IMG_1367.mp4",
      "dag16/Scherm_afbeelding 2026-11-26 om 13.06.32.png",
      "dag16/IMG_1372.mp4",
      "dag16/IMG_1373.mp4",
      "dag16/IMG_1374.mp4",
      "dag16/IMG_1375.jpg",
      "dag16/Scherm_afbeelding 2026-12-01 om 14.51.55.jpg"
    ],
    "links": [
      {
        "title": "Cortical Labs – CL1",
        "url": "https://corticallabs.com/cl1.html",
        "image": "images/links/cortical-labs-cl1.jpg"
      }
    ]
  },
  {
    "slug": "dag15",
    "page": "24days",
    "title": "dag 15",
    "question": "water als levensmiddel maar ook als koopmiddel - vol cirkel moment, we kopen glim doordat in ons brein een pad ligt naar water, maar de glim komt vervolgens weer in het water en ecosysteem - alles wat gemarket is als waterpret / dit aanraakt interessant - test: is verpakt water onweerstaanbaar - nee want dat komt weer te dichtbij.",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag15/iStock-1346716155-scaled-4228331193.jpg",
      "dag15/30-Pack-Sensory-Jelly-Water-Growing-Sea-Life-Creatures-Animals-Amazing-Fun-Educational-Learning-Toy-for-Kids-Boys-Girls_f3e85812-21ba-411c-9db2-8dc09ae59df3.3bb2a3be5498c7990b07ba6aa8c20555-2440980319.jpg",
      "dag15/2e6e4c17840a764c96da540fc79f9f82-384693862.jpg",
      "dag15/c6e79648-2dc3-4a5f-a3f8-0e67265a031c.b9df87c939d60e23c4f4e001f0771a78-377012724.jpg",
      "dag15/WhatsApp Image 2026-11-25 at 16.28.52.jpeg",
      "dag15/WhatsApp Image 2026-11-25 at 16.28.52 (1).jpeg",
      "dag15/WhatsApp Image 2026-11-25 at 16.28.52 (2).jpeg",
      "dag15/WhatsApp Image 2026-11-25 at 16.28.52 (3).jpeg",
      "dag15/WhatsApp Image 2026-11-25 at 16.28.52 (4).jpeg"
    ],
    "links": [
      {
        "title": "The Effect of Decorative Foil Stamping on Consumer Attention (Journal of Applied Packaging Research, 2016)",
        "url": "https://repository.rit.edu/japr/vol8/iss2/5/",
        "image": ""
      },
      {
        "title": "Why Do People Like Jewelry? It May Have to Do With Water (JCK)",
        "url": "https://www.jckonline.com/editorial-article/why-do-people-like-jewelry-it-may-have-to-do-with-water/",
        "image": "images/links/jck-jewelry-water.jpg"
      }
    ]
  },
  {
    "slug": "24days",
    "page": "24days",
    "title": "24 days challenge — dag 1 t/m 14",
    "question": "Elke dag spelen met de overgang van transparantie, deels transparantie of totaal geen transparantie, en daarbij kijken hoe dit kan spelen met onze verwachtingen / de context.",
    "text": "",
    "links": [],
    "folder": "images/24days",
    "images": []
  },
  {
    "slug": "dag14",
    "page": "24days",
    "title": "dag 14",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55.jpeg",
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55 (1).jpeg",
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55 (2).jpeg",
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55 (3).jpeg",
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55 (4).jpeg",
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55 (5).jpeg",
      "dag14/WhatsApp Image 2026-11-24 at 12.33.55 (6).jpeg",
      "dag14/WhatsApp Video 2026-11-24 at 12.33.55.mp4",
      "dag14/WhatsApp Video 2026-11-24 at 12.33.55 (1).mp4"
    ],
    "links": []
  },
  {
    "slug": "dag13",
    "page": "24days",
    "title": "dag 13",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag13/WhatsApp Image 2026-11-24 at 12.29.34.jpeg"
    ],
    "links": []
  },
  {
    "slug": "dag12",
    "page": "24days",
    "title": "dag 12",
    "question": "Waarom voelt een object als 2 keer zoveel waard als het in een doorzichtig luchtdichte verpakking zit?",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14.jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14 (1).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14 (2).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14 (3).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14 (4).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14 (5).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.14 (6).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.15.jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.15 (1).jpeg",
      "dag12/WhatsApp Image 2026-11-22 at 21.07.15 (2).jpeg",
      "dag12/WhatsApp Video 2026-11-22 at 21.07.15.mp4",
      "dag12/WhatsApp Video 2026-11-22 at 21.07.15 (1).mp4"
    ],
    "links": []
  },
  {
    "slug": "dag11",
    "page": "24days",
    "title": "dag 11",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag11/teeth_white_background6.png",
      "dag11/tandenbloot.png",
      "dag11/teeth_white_background2.png",
      "dag11/teeth_white_background3.png",
      "dag11/teeth_white_background4.png",
      "dag11/teeth_white_background5.png",
      "dag11/WhatsApp Image 2026-11-21 at 15.57.png",
      "dag11/teeth_white_background.png",
      "dag11/Scherm­afbeelding 2026-11-22 om 11.07.04.png"
    ],
    "links": []
  },
  {
    "slug": "dag10",
    "page": "24days",
    "title": "dag 10",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag10/8df132612392d0201c6399ded5851195.jpg",
      "dag10/Seawifs_global_biosphere.jpg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.32.jpeg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.32 (1).jpeg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.33.jpeg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.33 (1).jpeg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.33 (2).jpeg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.33 (4).jpeg",
      "dag10/WhatsApp Image 2026-11-21 at 15.15.png",
      "dag10/1.png",
      "dag10/1.2.png",
      "dag10/1.3.png",
      "dag10/1.4.png",
      "dag10/2.png",
      "dag10/2.2.png",
      "dag10/2.3.png"
    ],
    "links": []
  },
  {
    "slug": "dag9",
    "page": "24days",
    "title": "dag 9",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag9/ash.png",
      "dag9/ash2.png",
      "dag9/ash3.png",
      "dag9/IMG_1193 groot.jpeg",
      "dag9/IMG_1195 groot.jpeg",
      "dag9/IMG_1199 groot.jpeg"
    ],
    "links": []
  },
  {
    "slug": "dag8",
    "page": "24days",
    "title": "dag 8",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag8/Scherm­afbeelding 2026-11-19 om 15.50.20.png",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00.jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00 (1).jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00 (2).jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00 (3).jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00 (4).jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00 (5).jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.45.00 (6).jpeg",
      "dag8/WhatsApp Image 2026-11-19 at 14.46.24.jpeg",
      "dag8/WhatsApp Video 2026-11-19 at 14.45.00.mp4",
      "dag8/WhatsApp Video 2026-11-19 at 14.45.00 (1).mp4",
      "dag8/WhatsApp Video 2026-11-19 at 14.45.00 (2).mp4"
    ],
    "links": []
  },
  {
    "slug": "dag7",
    "page": "24days",
    "title": "dag 7",
    "question": "",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag7/random-person_1-frost.jpg",
      "dag7/random-person_2-frost.jpg",
      "dag7/random-person_3-frost.jpg",
      "dag7/random-person_4-frost.jpg",
      "dag7/random-person_5-frost.jpg",
      "dag7/random-person_6-frost.jpg",
      "dag7/random-person_7-frost.jpg",
      "dag7/random-person_8-frost.jpg",
      "dag7/random-person_9-frost.jpg",
      "dag7/random-person-frost.jpg",
      "dag7/2118-frost.jpg",
      "dag7/2254-frost.jpg",
      "dag7/5198-frost.jpg",
      "dag7/5887-frost.jpg",
      "dag7/7333-frost.jpg",
      "dag7/7954-frost.jpg",
      "dag7/52049620541_7a1378f39c-frost.jpg",
      "dag7/52049854334_bdd7987843-frost.jpg",
      "dag7/zonsondergang-frost.jpg",
      "dag7/zonsondergang-neon.html"
    ],
    "links": []
  },
  {
    "slug": "dag6",
    "page": "24days",
    "title": "dag 6",
    "question": "Perspectief - a free fall",
    "text": "360graden perspectief geinspireerd op de tekst van de theorieles (a free fall), wat gebeurd er als de grenzen vervagen van een horizon - vervolg gelegd naar oogopmeting, wat gebeurd er als je een stap kan zetten in deze gemaakte wereld.",
    "folder": "images/24days",
    "images": [
      "dag6/Untitled.jpg",
      "dag6/2.jpg",
      "dag6/3.jpg",
      "dag6/4.jpg",
      "dag6/5.jpg",
      "dag6/0001-0050.mp4",
      "dag6/huis.mp4",
      "dag6/0001-0240.mp4"
    ],
    "links": [
      {
        "title": "Hito Steyerl – In Free Fall: A Thought Experiment on Vertical Perspective",
        "url": "https://www.e-flux.com/journal/24/67860/in-free-fall-a-thought-experiment-on-vertical-perspective/",
        "image": "images/links/eflux-in-free-fall.jpg"
      }
    ]
  },
  {
    "slug": "dag5",
    "page": "24days",
    "title": "dag 5",
    "question": "Hittekaart - onzichtbare sporen - facechecker",
    "text": "Sporen van het internet wat wordt vastgelegd, waar een gebruiker is geweest is vaak onzichtbaar, vastgelegd in een datacenter, wat als iets simpels als de sporen van een muis als een soort hittemap/ tracker wordt bijgehouden op elk mogelijke site. Uitgewerkt als test op deze site. Check nieuwe knop in de hoek.\n\nOok een bizarre site gevonden waarbij je precies iemand zijn gezicht kan vinden en hij heeft mij gelijk gevonden, ik weet nog niet zo goed wat ik ermee moet maar dit is wel te bizar.",
    "folder": "images/24days",
    "images": [
      "dag5/Scherm_afbeelding 2026-11-15 om 19.40.57.jpg",
      "dag5/Scherm_afbeelding 2026-11-15 om 19.43.10.jpg",
      "dag5/Scherm_afbeelding 2026-11-15 om 19.43.16.jpg",
      "dag5/Scherm_afbeelding 2026-11-15 om 19.43.20.jpg",
      "dag5/Passivhaus_thermogram_gedaemmt_ungedaemmt.png",
      "dag5/ParowozIR.jpg",
      "dag5/Scherm_afbeelding 2026-11-15 om 19.52.34.jpg",
      "dag5/Active-Infrared-Night-Vision.jpg",
      "dag5/Wiki_snake_eats_mouse.jpg",
      "dag5/1_5YxHl5cXDyFr3RdWF2CDAw groot.jpeg",
      "dag5/thermal-blanket-1.jpg",
      "dag5/Scherm_afbeelding 2026-11-15 om 21.11.39 normaal.jpeg",
      "dag5/Scherm_afbeelding 2026-11-15 om 21.11.52 normaal.jpeg",
      "dag5/Scherm_afbeelding 2026-11-15 om 21.12.02 normaal.jpeg",
      "dag5/Scherm_afbeelding 2026-11-15 om 21.15.50 normaal.jpeg",
      "dag5/Scherm_afbeelding 2026-11-15 om 21.16.57 normaal.jpeg"
    ],
    "links": [
      {
        "title": "Richard Mosse: NGV Triennial 2017",
        "url": "https://www.ngv.vic.gov.au/multimedia/richard-mosse/",
        "image": "images/links/richard-mosse-ngv.jpg"
      },
      {
        "title": "Russian troops are trying to hide from Ukraine's night vision drones",
        "url": "https://euromaidanpress.com/2025/05/17/russian-troops-are-trying-to-hide-from-ukraines-night-vision-drones/?swcfpc=1",
        "image": "images/links/euromaidan-night-vision.jpg"
      },
      {
        "title": "Thermography",
        "url": "https://en.wikipedia.org/wiki/Thermography",
        "image": "images/links/thermography-wikipedia.jpg"
      },
      {
        "title": "Strava Heatmap Reveals Secret Military Base Locations and Soldier Patrol Routes",
        "url": "https://bad.technology/articles/strava-heatmap-reveals-secret-military-base-locations-and-soldier-patrol-routes.html",
        "image": "images/links/strava-heatmap.jpg"
      },
      {
        "title": "FaceCheck – face recognition search",
        "url": "https://facecheck.id/#GtNzRMr4Gk4",
        "image": "images/links/facecheck.jpg"
      },
      {
        "title": "Mugshots.com",
        "url": "https://mugshots.com/",
        "image": "images/links/mugshots.jpg"
      }
    ]
  },
  {
    "slug": "dag4",
    "page": "24days",
    "title": "dag 4",
    "question": "koplampen studie",
    "text": "Met een toekomst schets?",
    "links": [],
    "folder": "images/24days",
    "images": [
      "dag4/IMG_1154 groot.jpeg",
      "dag4/IMG_1156 groot.jpeg",
      "dag4/IMG_1157 groot.jpeg",
      "dag4/IMG_1158 groot.jpeg",
      "dag4/IMG_1159 groot.jpeg",
      "dag4/IMG_1160 groot.jpeg",
      "dag4/IMG_1161 groot.jpeg",
      "dag4/IMG_1162 groot.jpeg",
      "dag3/IMG_1159 groot_bew.jpg"
    ]
  },
  {
    "slug": "dag3",
    "page": "24days",
    "title": "dag 3",
    "question": "transparant filament test 1",
    "text": "",
    "links": [],
    "folder": "images/24days",
    "images": [
      "dag3/IMG_1138 groot.jpeg",
      "dag3/IMG_1140 groot.jpeg",
      "dag3/IMG_1141 groot.jpeg",
      "dag3/IMG_1143 groot.jpeg",
      "dag3/IMG_1144 groot.jpeg",
      "dag3/IMG_1147 groot.jpeg",
      "dag3/IMG_1148 groot.jpeg",
      "dag3/IMG_1149 groot.jpeg"
    ]
  },
  {
    "slug": "dag2",
    "page": "24days",
    "title": "dag 2",
    "question": "digitale transparantie studie1",
    "text": "",
    "folder": "images/24days",
    "images": [
      "dag2/IMG_1134 2 groot.jpeg",
      "dag2/2.png",
      "dag2/screenshot1.jpg",
      "dag2/screenshot2.jpg",
      "dag2/screenshot3.jpg",
      "dag2/screenshot4.jpg"
    ],
    "embeds": [
      {
        "title": "Kasteel, lijst en melkpak in matglas (3D) — sleep om te draaien, sleep een object om het te verschuiven",
        "url": "images/24days/dag2/kasteel-3d.html"
      }
    ],
    "links": []
  },
  {
    "slug": "dag1",
    "page": "24days",
    "title": "dag 1",
    "question": "REAL WORLD HACKS",
    "text": "Ongeveer de helft van alle winbare olie is al opgepompt: sinds 1900 zo’n 1,6 biljoen vaten. Er zit nog ongeveer evenveel in de grond die we kunnen winnen, rond de 1,5 tot 1,8 biljoen vaten.\n\nDe wereld verbruikt zo’n 102,5 miljoen vaten olie per dag. In dat tempo hebben we nog ongeveer 47 jaar olie over. Daarbij zijn alleen de bewezen reserves meegeteld, gemeten naar het verbruik van 2024.\nMeer dan de helft van de reserves ligt in drie landen:\n– Venezuela: 303,2 miljard vaten\n– Saoedi-Arabië: 267,2 miljard vaten\n– Iran: 208,6 miljard vaten\n\nWat als digitale hacks in games zoals XRAY vision - zouden worden toegepast in deze wereld. Gaat er een punt komen dat dit een soort realiteit kan zijn.\n– een xray voor inbrekers\n– een xray voor de precieze waarde van mensen\n– een xray waar je precies ziet waar de olie ligt.",
    "folder": "images/24days",
    "images": [
      "dag1/inbreken.jpg",
      "dag1/waardevanmensenhack.jpg",
      "dag1/Scherm_afbeelding 2026-11-11 om 12.10.15.jpg",
      "dag1/Scherm_afbeelding 2026-11-11 om 12.42.48.jpg",
      "dag1/Scherm_afbeelding 2026-11-11 om 12.40.33.jpg",
      "dag1/Scherm_afbeelding 2026-11-11 om 12.40.42.jpg"
    ],
    "embeds": [
      {
        "title": "X-ray test-out: Afnan Water Factory (3D)",
        "url": "images/24days/dag1/afnan-3d.html"
      }
    ],
    "links": [
      {
        "title": "OPEC nudges up global oil reserves estimate despite capex fears",
        "url": "https://www.spglobal.com/energy/en/news-research/latest-news/crude-oil/070225-opec-nudges-up-global-oil-reserves-estimate-despite-capex-fears",
        "image": "images/links/opec-reserves.jpg"
      },
      {
        "title": "Rystad: World’s proven oil reserves equal 14 years of production",
        "url": "https://dieselnet.com/news/2025/08rystad.php",
        "image": "images/links/rystad-dieselnet.jpg"
      },
      {
        "title": "Venezuela, Saudi Arabia, and Iran hold over 50% of the world’s 1.57 trillion barrels in recoverable crude oil reserves",
        "url": "https://intelpoint.co/insights/venezuela-saudi-arabia-and-iran-hold-over-50-of-the-worlds-1-57-trillion-barrels-in-recoverable-crude-oil-reserves-with-nigeria-among-top-10/",
        "image": "images/links/intelpoint-oil.jpg"
      }
    ]
  },
  {
    "slug": "test",
    "page": "24days",
    "title": "test",
    "question": "",
    "text": "",
    "links": [],
    "folder": "images/24days",
    "images": [
      "test.jpg"
    ]
  },
  {
    "slug": "presearch2",
    "page": "presearch",
    "title": "presearch 2",
    "question": "",
    "text": "",
    "links": [],
    "folder": "images/presearch2",
    "images": [
      "feedback_24dayspresentatie.pdf",
      "vorm&media.pdf",
      "WhatsApp Image 2026-11-27 at 15.31.48.jpeg",
      "01_postits.pdf",
      "02_0001-0240_sound.mp4"
    ],
    "pages": {
      "01_postits.pdf": 3,
      "vorm&media.pdf": 3,
      "feedback_24dayspresentatie.pdf": 1
    }
  },
  {
    "slug": "presearch1",
    "page": "presearch",
    "title": "presearch 1",
    "question": "",
    "text": "",
    "links": [],
    "folder": "images/presearch1",
    "images": [
      "01_lorusso_essay_MickvanderWoord.pdf",
      "02_IMG_9189.jpeg",
      "03_IMG_9273.jpeg",
      "04_adobe-scan-18-sep-2026.pdf",
      "05_untitled-1.ai",
      "06_sneeuwvlokje.pdf",
      "07_TCGmick.ai",
      "08_container2.png",
      "09_container3.png",
      "10_container4.png",
      "11_mick.mp4",
      "12_mick2.mp4",
      "13_biobibliografie_mickvanderwoord.pdf",
      "14_tekening1.png",
      "15_render1.png",
      "16_render2.png",
      "17_render3.png",
      "18_render4.png",
      "19_render5.png",
      "20_presentatielogo.pdf",
      "21_IMG_9406.jpeg",
      "22_image-asset.png",
      "23_hydrogen-electron-probability.jpg",
      "24_afbeelding.jpeg",
      "25_diagram_mick.pdf",
      "26_bronnen_200woorden.pdf",
      "27_tienstappen_mick.pdf",
      "28_mewethey_MickvanderWoord.pdf"
    ],
    "pages": {
      "01_lorusso_essay_MickvanderWoord.pdf": 2,
      "04_adobe-scan-18-sep-2026.pdf": 1,
      "05_untitled-1.ai": 1,
      "06_sneeuwvlokje.pdf": 1,
      "07_TCGmick.ai": 1,
      "13_biobibliografie_mickvanderwoord.pdf": 3,
      "20_presentatielogo.pdf": 1,
      "25_diagram_mick.pdf": 3,
      "26_bronnen_200woorden.pdf": 3,
      "27_tienstappen_mick.pdf": 1,
      "28_mewethey_MickvanderWoord.pdf": 1
    }
  },
  {
    "slug": "karakters",
    "page": "karakters",
    "title": "het masker op AI",
    "question": "",
    "text": "Bronnen voor onderzoek",
    "links": [
      {
        "title": "Big tech is weaponising cuteness (Dazed)",
        "url": "https://www.dazeddigital.com/life-culture/article/71256/1/meta-jolly-openai-jolly-big-tech-is-weaponising-cuteness",
        "image": "images/karakters/jolly-muse-closeup.jpg"
      },
      {
        "title": "From killbots to cuddly little guys (Business Insider)",
        "url": "https://tech.yahoo.com/ai/meta-ai/articles/killbots-cuddly-little-guys-why-084301928.html",
        "image": "images/karakters/openai-dots-group.jpg"
      },
      {
        "title": "The psychology behind AI’s cuteness cult (The Drum)",
        "url": "https://www.thedrum.com/opinion/sian-conway-wood-the-psychology-behind-ai-s-cuteness-offensive",
        "image": "images/karakters/clawd-claude-code.png"
      },
      {
        "title": "AI’s cute mascots want your data (Jasmin Aziz)",
        "url": "https://jasminaziz.substack.com/p/ais-cute-mascots-want-your-data",
        "image": "images/karakters/muse-charm.jpg"
      },
      {
        "title": "Adorable interactions: onderzoek naar schattige spraakassistenten (Frontiers in Communication)",
        "url": "https://www.frontiersin.org/journals/communication/articles/10.3389/fcomm.2024.1380775/epub",
        "image": ""
      },
      {
        "title": "Applied Cuteness Research – Angela Fan (scriptie, UC Santa Cruz)",
        "url": "https://escholarship.org/uc/item/2pq071g3",
        "image": ""
      },
      {
        "title": "Are fluffy AI avatars the new Corporate Memphis? (Marcel’s lab)",
        "url": "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate",
        "image": "images/karakters/flufs.jpg"
      },
      {
        "title": "What if the interface is a character? (Marcel’s lab)",
        "url": "https://labmarcel.substack.com/p/what-if-the-interface-is-a-character",
        "image": "images/karakters/openai-dot-todd.jpg"
      },
      {
        "title": "Why AI pivoted to cute (Open Source CEO)",
        "url": "https://www.opensourceceo.com/p/ai-cute-mascots",
        "image": "images/karakters/grok-bot-characters.jpg"
      },
      {
        "title": "How Chinese AI found its persona (Recode China AI)",
        "url": "https://www.recodechinaai.com/p/chinese-ai-has-a-persona",
        "image": "images/karakters/doubao.jpg"
      },
      {
        "title": "Characters & mascots – beeldverzameling (Memorables)",
        "url": "https://memorabl.es/inspiration/character-mascot-design",
        "image": "images/karakters/devin-bots.jpg"
      },
      {
        "title": "ELIZA-effect – Wikipedia",
        "url": "https://en.wikipedia.org/wiki/ELIZA_effect",
        "image": "images/karakters/eliza.jpg"
      },
      {
        "title": "Kindchenschema, Konrad Lorenz – Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Cuteness",
        "image": ""
      },
      {
        "title": "Uncanny valley, Masahiro Mori – Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Uncanny_valley",
        "image": "images/karakters/uncanny-valley-graph.jpg"
      },
      {
        "title": "Animisme – Wikipedia",
        "url": "https://en.wikipedia.org/wiki/Animism",
        "image": ""
      },
      {
        "title": "Humanizing Machines: menselijke trekken in taalmodellen (arXiv)",
        "url": "https://arxiv.org/html/2508.17573v2",
        "image": ""
      },
      {
        "title": "Shoggoth with Smiley Face – Goujon & Ricci (Hybrid)",
        "url": "https://journals.openedition.org/hybrid/4880",
        "image": "images/karakters/shoggoth-mask-anthrupad.jpg"
      }
    ],
    "folder": "images/karakters",
    "images": [
      "jolly-muse-scene.jpg",
      "jolly-muse-closeup.jpg",
      "muse-charm.jpg",
      "openai-dots-group.jpg",
      "openai-dot-todd.jpg",
      "openai-dot-alfred.jpg",
      "openai-dot-felipe.jpg",
      "openai-dot-jojo-poster.jpg",
      "openai-dot-iggy.jpg",
      "openai-dot-jojo.jpg",
      "grok-bot-characters.jpg",
      "grok-bot-sphere-las-vegas.jpg",
      "grok-companion-ani.jpg",
      "grok-companion-rudi.jpg",
      "mico-copilot.jpg",
      "clawd-claude-code.png",
      "molty-openclaw.png",
      "moltbook.png",
      "flufs.jpg",
      "berd-gloopies.jpg",
      "devin-bots.jpg",
      "finn-vwala.jpg",
      "github-copilot.png",
      "hugging-face.png",
      "ollama-llama.png",
      "duolingo-duo.jpg",
      "deepseek-whale-girl.jpg",
      "deepseek-whale-girl-chibi.jpg",
      "deepseek-whale-logo.png",
      "doubao.jpg",
      "qwen-capybara.jpg",
      "qwen-capybara-variations.jpg",
      "qwen-xiaojiuwo.jpg",
      "ant-afu.jpg",
      "xiaoice.jpg",
      "tolan.jpg",
      "friend-ad-defaced.jpg",
      "neuro-sama.jpg",
      "tilly-norwood.jpg",
      "lil-miquela.jpg",
      "shudu.jpg",
      "lu-do-magalu.jpg",
      "noonoouri.jpg",
      "kizuna-ai.jpg",
      "hatsune-miku.jpg",
      "shoggoth-tetraspace-2022.jpg",
      "shoggoth-mask-anthrupad.jpg",
      "shoggoth-nottsuo.jpg",
      "loab.jpg",
      "tay.jpg",
      "mechanical-turk.jpg",
      "eliza.jpg",
      "hal-9000.jpg",
      "microsoft-bob.jpg",
      "clippy.jpg",
      "microsoft-agent-peedy.jpg",
      "bonzibuddy.jpg",
      "ananova.jpg",
      "cortana.jpg",
      "tamagotchi.jpg",
      "furby.jpg",
      "kismet.jpg",
      "aibo.jpg",
      "paro.jpg",
      "moflin.jpg",
      "mirumi.jpg",
      "labubu.jpg",
      "pepper.jpg",
      "sophia.jpg",
      "ameca.jpg",
      "ai-da.jpg",
      "nothing-forever.jpg"
    ],
    "notes": {
      "title": "Wat opvalt",
      "items": [
        [
          "Vacht voor iets zonder lijf.",
          "Jolly, de dots en de Flufs bestaan alleen op een scherm, en toch hebben ze een vacht. Die nodigt uit tot een aanraking die niet kan."
        ],
        [
          "Steeds minder gezicht.",
          "Grok Bot, Clawd en de Devin Bots zijn weinig meer dan twee ogen. De rest vult de kijker zelf in."
        ],
        [
          "De truc is omgedraaid.",
          "De Schaakturk verstopte een mens in een machine. De Shoggoth laat een lachend masker zien op iets dat geen mens is."
        ],
        [
          "Het publiek tekent mee.",
          "Het walvismeisje, Groklet en de Shoggoth zijn door gebruikers gemaakt, als commentaar naast de officiële gezichten."
        ],
        [
          "Ze kunnen uit.",
          "Tay hield het 16 uur vol. Mico werd binnen een jaar weggestopt."
        ]
      ]
    },
    "sections": [
      {
        "title": "AI-agents en assistenten van nu",
        "text": "De golf van 2025 en 2026. De meeste grote AI-bedrijven geven hun agent nu een klein lijf.",
        "characters": [
          {
            "name": "Jolly",
            "by": "Meta, standaardfiguur van de Muse-agent, 2026",
            "text": "Crèmekleurige vacht, twee kraaloogjes, een klein lachje. Gebruikers kunnen hem inruilen voor elk uiterlijk dat ze beschrijven. Critici wijzen erop dat hij op speelgoed lijkt, terwijl de app alleen voor volwassenen is.",
            "images": [
              {
                "file": "jolly-muse-scene.jpg",
                "credit": "State of Brand / Meta",
                "url": "https://www.thestateofbrand.com/media/uploads/4682d09828c8b88ddba8071936190242d0a6db9009b06c72f3d7ed6a12382377.webp"
              },
              {
                "file": "jolly-muse-closeup.jpg",
                "credit": "PC Gamer / Meta",
                "url": "https://cdn.mos.cms.futurecdn.net/CYgDbZBmW2NiCqdiS9b54o.jpg"
              }
            ],
            "sources": [
              [
                "NBC News",
                "https://www.nbcnews.com/tech/tech-news/meta-muse-ai-agent-response-animated-avatar-cute-rcna599736"
              ],
              [
                "PC Gamer",
                "https://www.pcgamer.com/software/ai/i-want-to-punt-metas-muse-ai-mascot-back-into-the-cursed-void-from-whence-it-came/"
              ],
              [
                "Memeburn",
                "https://memeburn.com/meta-muse-mascot/"
              ],
              [
                "State of Brand",
                "https://www.thestateofbrand.com/news/meta-muse-jolly-mascot-rollout"
              ],
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Muse_(AI_agent)"
              ]
            ]
          },
          {
            "name": "Muse Charm",
            "by": "Meta, 2026",
            "text": "Jolly in een sleutelhanger waar je mee kunt praten. Fast Company vergelijkt hem met een Tamagotchi uit de toekomst.",
            "images": [
              {
                "file": "muse-charm.jpg",
                "credit": "Meta",
                "url": "https://images.fastcompany.com/image/upload/f_webp,q_auto,c_fit/wp-cms-2/2026/09/p-91612532-meta-muse-charm.jpg"
              }
            ],
            "sources": [
              [
                "Fast Company",
                "https://www.fastcompany.com/91612532/with-metas-muse-charm-ai-enters-its-kawaii-era"
              ]
            ]
          },
          {
            "name": "dots",
            "by": "OpenAI, agents in ChatGPT, 2026",
            "text": "Een hele cast in plaats van één mascotte, gelanceerd op 29 september. Vacht, accessoires, ogen, geen mond. Iedere gebruiker geeft zijn eigen dot een naam en een uiterlijk.",
            "images": [
              {
                "file": "openai-dots-group.jpg",
                "credit": "OpenAI, via Tom's Guide",
                "url": "https://cdn.mos.cms.futurecdn.net/8VTccbXzN6iSXcm5UXhMGY.png"
              }
            ],
            "sources": [
              [
                "OpenAI",
                "https://openai.com/nl-NL/index/introducing-dots/"
              ],
              [
                "Fast Company",
                "https://www.fastcompany.com/91615068/openai-dots-agent-crew-of-friendly-mascots"
              ],
              [
                "TechCrunch",
                "https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/"
              ],
              [
                "Artificially Intimidating",
                "https://artificiallyintimidating.com/p/what-is-chatgpt-dots"
              ]
            ]
          },
          {
            "name": "Todd, Alfred en Felipe",
            "by": "OpenAI-dots, 2026",
            "text": "Een kikker met een vlinderdas, een gele driehoek met een bril en een blauwe wolk met een baret. De pagina van OpenAI laadt ze als 3D-model (.glb).",
            "images": [
              {
                "file": "openai-dot-todd.jpg",
                "credit": "OpenAI",
                "url": "https://images.ctfassets.net/8su2tbn87fck/4YflfkDn7xUsAN4No5LsNf/92ae64f016cfc1efc70745c73029ce6c/poster-todd.webp"
              },
              {
                "file": "openai-dot-alfred.jpg",
                "credit": "OpenAI",
                "url": "https://images.ctfassets.net/8su2tbn87fck/1kV9mVs6c09GY7Fd6Kqe0Y/4cd80b14db0c087697481458a833005e/poster-alfred.webp"
              },
              {
                "file": "openai-dot-felipe.jpg",
                "credit": "OpenAI",
                "url": "https://images.ctfassets.net/8su2tbn87fck/5c6KF403NZydjgJI4JRL6V/a51c63d6e728559d5c6069fa3169e0ff/poster-felipe.webp"
              }
            ],
            "sources": [
              [
                "Todd .glb",
                "https://cdn.openai.com/ctf-cdn/dots/models/todd-73781744bc386699.glb"
              ],
              [
                "Alfred .glb",
                "https://cdn.openai.com/ctf-cdn/dots/models/alfred-df429dc42e999f02.glb"
              ],
              [
                "Felipe .glb",
                "https://cdn.openai.com/ctf-cdn/dots/models/felipe-765ba0598bb36a16.glb"
              ]
            ]
          },
          {
            "name": "Jojo en Iggy",
            "by": "OpenAI-dots, 2026",
            "text": "Jojo is het hart met de zonnebril, Iggy de roze met de koptelefoon. In de bestanden van OpenAI zelf heet het hart ook wel ‘iggy’.",
            "images": [
              {
                "file": "openai-dot-jojo-poster.jpg",
                "credit": "OpenAI",
                "url": "https://images.ctfassets.net/8su2tbn87fck/7CWQv0rfN2pMgFb84Q2bC3/f58361d25e71dbaaf21aa91ff1ffa459/poster-iggy.webp"
              },
              {
                "file": "openai-dot-iggy.jpg",
                "credit": "OpenAI",
                "url": "https://images.ctfassets.net/kftzwdyauwt9/1xROyxcQu9wVqdHbbOjetz/4598e195e1e8acb11b66dd7f340fde12/introducing-dots-carousel-feedback.png?w=1920&q=90&fm=webp"
              },
              {
                "file": "openai-dot-jojo.jpg",
                "credit": "OpenAI",
                "url": "https://images.ctfassets.net/kftzwdyauwt9/2Fkq1Gdj9qCPROo9D0OcYV/b0f10d9782bad4c8fe13545441a38a30/introducing-dots-carousel-content.png?w=1920&q=90&fm=webp"
              }
            ],
            "sources": [
              [
                "OpenAI",
                "https://openai.com/nl-NL/index/introducing-dots/"
              ],
              [
                "Iggy .glb",
                "https://cdn.openai.com/ctf-cdn/dots/models/iggy-11a0f7f1f7040577.glb"
              ]
            ]
          },
          {
            "name": "Grok Bot",
            "by": "xAI / SpaceXAI, 2026",
            "text": "Platte vormen met twee pilvormige ogen. Van Benji Taylor; de acht nieuwere zijn getekend en geanimeerd door Luke Barker en Kenneth Kuh. In november werd de Sphere in Las Vegas zijn gezicht.",
            "images": [
              {
                "file": "grok-bot-characters.jpg",
                "credit": "Memorables / xAI",
                "url": "https://media.memorabl.es/works/new-grok-bot-characters-1920.webp"
              },
              {
                "file": "grok-bot-sphere-las-vegas.jpg",
                "credit": "Memorables / xAI",
                "url": "https://memorabl.es/work/grok-bot-on-the-sphere"
              }
            ],
            "sources": [
              [
                "Memorables",
                "https://memorabl.es/work/new-grok-bot-characters"
              ],
              [
                "The Sphere",
                "https://memorabl.es/work/grok-bot-on-the-sphere"
              ],
              [
                "Novra",
                "https://www.novra.design/case-studies/grokbot"
              ],
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Grok_(chatbot)"
              ]
            ]
          },
          {
            "name": "Ani",
            "by": "xAI, Grok-companion, 2025",
            "text": "Gothic animemeisje dat gemaakt is om te flirten, met niveaus van genegenheid. Gelanceerd in juli 2025. Volgens Layer3 Labs kondigde xAI op 24 juli 2026 het einde van de 3D-companions aan.",
            "images": [
              {
                "file": "grok-companion-ani.jpg",
                "credit": "Tom's Guide / xAI",
                "url": "https://cdn.mos.cms.futurecdn.net/9K5gSAUpYwEUTnTDVxRzng.png"
              }
            ],
            "sources": [
              [
                "Tom's Guide",
                "https://www.tomsguide.com/ai/i-tried-groks-new-companion-feature-and-ive-never-felt-so-uncomfortable"
              ],
              [
                "NBC News",
                "https://www.nbcnews.com/tech/internet/grok-companions-include-flirty-anime-waifu-anti-religion-panda-rcna218797"
              ],
              [
                "Layer3 Labs",
                "https://www.layer3labs.io/guides/grok-companions-explained"
              ]
            ]
          },
          {
            "name": "Rudi en Bad Rudi",
            "by": "xAI, Grok-companion, 2025",
            "text": "Een rode panda in een hoodie die lieve verhaaltjes vertelt. In hetzelfde lijf zit een tweede, grofgebekt karakter: Bad Rudi.",
            "images": [
              {
                "file": "grok-companion-rudi.jpg",
                "credit": "Tom's Guide / xAI",
                "url": "https://cdn.mos.cms.futurecdn.net/agVATsZnYYmtJfkL94SKkk.png"
              }
            ],
            "sources": [
              [
                "Tom's Guide",
                "https://www.tomsguide.com/ai/i-tried-groks-new-companion-feature-and-ive-never-felt-so-uncomfortable"
              ],
              [
                "NBC News",
                "https://www.nbcnews.com/tech/internet/grok-companions-include-flirty-anime-waifu-anti-religion-panda-rcna218797"
              ]
            ]
          },
          {
            "name": "Mico",
            "by": "Microsoft Copilot, 2025",
            "text": "Een gloeiende druppel die van kleur verandert terwijl je praat. Wordt gezien als de erfgenaam van Clippy. Binnen een jaar haalde Microsoft hem uit de spraakstand; als leraar in Learn Live bestaat hij nog.",
            "images": [
              {
                "file": "mico-copilot.jpg",
                "credit": "Microsoft, via Tom's Guide",
                "url": "https://cdn.mos.cms.futurecdn.net/YpZyDsrWgjuxfGRRjNxRoc.jpg"
              }
            ],
            "sources": [
              [
                "Tom's Guide",
                "https://www.tomsguide.com/ai/copilot/forget-clippy-meet-mico-microsofts-friendlier-face-for-copilots-fall-release"
              ],
              [
                "Yahoo Tech",
                "https://tech.yahoo.com/ai/copilot/articles/microsoft-sidelines-clippy-replacement-mico-171311271.html"
              ]
            ]
          },
          {
            "name": "Clawd",
            "by": "Anthropic, Claude Code, 2025",
            "text": "Een pixelkrab die in de terminal woont. The Drum vindt hem op een computerspel uit de jaren negentig lijken. De naam is een woordgrap op Claude en claw.",
            "images": [
              {
                "file": "clawd-claude-code.png",
                "credit": "Anthropic, via Lobe Icons",
                "url": "https://www.npmjs.com/package/@lobehub/icons-static-png"
              }
            ],
            "sources": [
              [
                "The Drum",
                "https://www.thedrum.com/opinion/sian-conway-wood-the-psychology-behind-ai-s-cuteness-offensive"
              ],
              [
                "Future Party",
                "https://www.futureparty.com/p/meta-and-openai-roll-out-cute-mascots-for-their-ai-agents"
              ]
            ]
          },
          {
            "name": "Molty",
            "by": "OpenClaw, van Peter Steinberger, 2025",
            "text": "Een ruimtekreeft. Hij begon als ‘Clawd’, moest na een merkklacht van Anthropic anders gaan heten en werd zo de kreeft die van schaal wisselt (to molt).",
            "images": [
              {
                "file": "molty-openclaw.png",
                "credit": "OpenClaw, MIT-licentie",
                "url": "https://github.com/openclaw/openclaw"
              }
            ],
            "sources": [
              [
                "IBM",
                "https://www.ibm.com/think/news/clawdbot-ai-agent-testing-limits-vertical-integration"
              ],
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/OpenClaw"
              ],
              [
                "Thread over de symboliek",
                "https://www.threads.com/@sakeeb.rahman/post/DUKKfwUjBXm/a-few-thoughts-on-the-imagery-and-symbolism-of-open-claw-being-the-lobster"
              ]
            ]
          },
          {
            "name": "Moltbook",
            "by": "Matt Schlicht, 2026",
            "text": "Mascotte van een internetforum waar alleen AI-agents mogen schrijven en mensen alleen mogen meekijken.",
            "images": [
              {
                "file": "moltbook.png",
                "credit": "Moltbook",
                "url": "https://en.wikipedia.org/wiki/Moltbook"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Moltbook"
              ]
            ]
          },
          {
            "name": "Flufs",
            "by": "Fluf, 2026",
            "text": "Vijftig pluizenbollen in vier families: Pom, Peach, Owlet en Duo. Elke AI-agent die je inhuurt, is er één.",
            "images": [
              {
                "file": "flufs.jpg",
                "credit": "Fluf, via Marcel's lab",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F72a1ec13-3c97-47cf-8114-6b20f790405f_2048x1152.jpeg"
              }
            ],
            "sources": [
              [
                "Marcel's lab",
                "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate"
              ]
            ]
          },
          {
            "name": "Gloopies",
            "by": "Berd, 2026",
            "text": "Dingen met een gezicht: een tulp, een typemachine, een hand, een steen, een zakmes, een gelatinepudding. Elk staat voor een manier van werken, zoals Pushback of Tinker.",
            "images": [
              {
                "file": "berd-gloopies.jpg",
                "credit": "Berd, via Marcel's lab",
                "url": "https://pbs.substack.com/media/HQDkMpkbQAAaZzl.jpg"
              }
            ],
            "sources": [
              [
                "Laura Burkhauser op X",
                "https://x.com/burkenstocks/status/2089921137564344513"
              ],
              [
                "Marcel's lab",
                "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate"
              ]
            ]
          },
          {
            "name": "Devin Bots",
            "by": "Cognition, ontwerp Eric Hu, 2026",
            "text": "Robotgezichten als gefreesde platen, met schroefgaten en lichtgevende ogen die knipperen. Eerder een onderdeel dan speelgoed.",
            "images": [
              {
                "file": "devin-bots.jpg",
                "credit": "Memorables / Cognition",
                "url": "https://memorabl.es/work/devin-bots"
              }
            ],
            "sources": [
              [
                "Memorables",
                "https://memorabl.es/work/devin-bots"
              ]
            ]
          },
          {
            "name": "Finn",
            "by": "Vwala, ontwerp Stef Hamerlinck, 2026",
            "text": "Een zwarte vogel met bril en gekruiste armen, die ziet waar je te veel voor betaalt. Bewust geen pluizige look.",
            "images": [
              {
                "file": "finn-vwala.jpg",
                "credit": "Vwala, via Marcel's lab",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Ffe3078c3-4aea-49b7-8142-4ed7aa548019_3002x1250.png"
              }
            ],
            "sources": [
              [
                "Marcel's lab",
                "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate"
              ],
              [
                "Vwala",
                "https://vwala.be"
              ]
            ]
          },
          {
            "name": "GitHub Copilot",
            "by": "GitHub, 2021",
            "text": "Een hoofd met vliegbril en twee spleetjes als ogen: het teken van de programmeerhulp van GitHub.",
            "images": [
              {
                "file": "github-copilot.png",
                "credit": "GitHub, via Lobe Icons",
                "url": "https://www.npmjs.com/package/@lobehub/icons-static-png"
              }
            ],
            "sources": [
              [
                "GitHub",
                "https://github.com/features/copilot"
              ]
            ]
          },
          {
            "name": "Hugging Face",
            "by": "Hugging Face, 2016",
            "text": "Een heel AI-bedrijf dat naar een emoji is genoemd.",
            "images": [
              {
                "file": "hugging-face.png",
                "credit": "Hugging Face, via Lobe Icons",
                "url": "https://www.npmjs.com/package/@lobehub/icons-static-png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Hugging_Face"
              ]
            ]
          },
          {
            "name": "De lama van Ollama",
            "by": "Ollama, 2023",
            "text": "Een lama in lijntjes, voor taalmodellen op je eigen computer. Past bij de naam van Meta’s Llama-modellen.",
            "images": [
              {
                "file": "ollama-llama.png",
                "credit": "Ollama, via Lobe Icons",
                "url": "https://www.npmjs.com/package/@lobehub/icons-static-png"
              }
            ],
            "sources": [
              [
                "Ollama",
                "https://ollama.com"
              ]
            ]
          },
          {
            "name": "Duo en Lily",
            "by": "Duolingo",
            "text": "De uil Duo is het gezicht van het merk. Met Lily kun je videobellen: een AI stuurt haar aan, met meer dan 64 bewegingen voor als ze niets doet.",
            "images": [
              {
                "file": "duolingo-duo.jpg",
                "credit": "Duolingo, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Duo_from_Duolingo.svg"
              }
            ],
            "sources": [
              [
                "Rive",
                "https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life"
              ],
              [
                "Marcel's lab",
                "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate"
              ]
            ]
          },
          {
            "name": "Valentine",
            "by": "xAI, Grok-companion, 2025",
            "text": "Romantische mannelijke companion. Volgens Aixploria gebaseerd op Twilight en Fifty Shades.",
            "sources": [
              [
                "Aixploria",
                "https://www.aixploria.com/en/ai-companion-grok/"
              ]
            ]
          },
          {
            "name": "Mika",
            "by": "xAI, Grok-companion, 2025",
            "text": "Later toegevoegd: avontuurlijk, kort blauw haar, vliegeniersjack.",
            "sources": [
              [
                "WikiDocs",
                "https://wikidocs.net/330919"
              ]
            ]
          },
          {
            "name": "Groklet",
            "by": "gemaakt door Grok-gebruikers, 2026",
            "text": "Een kleine blauwgroene alien die gebruikers zelf hebben geadopteerd.",
            "sources": [
              [
                "Business Insider via Yahoo",
                "https://tech.yahoo.com/ai/meta-ai/articles/killbots-cuddly-little-guys-why-084301928.html"
              ]
            ]
          },
          {
            "name": "Agent-karakters van Microsoft",
            "by": "Microsoft, 2026",
            "text": "Paarse wolk, roze bloem, blauwe ruit, gele ster: platte vormen met een gezicht van één lijn, die veranderen in icoontjes voor hun taak.",
            "sources": [
              [
                "Andrea Copellino op X",
                "https://x.com/AndreaCopellino/status/2127452078159155486"
              ],
              [
                "Marcel's lab",
                "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate"
              ]
            ]
          },
          {
            "name": "De kreeft van Genspark",
            "by": "Genspark, 2026",
            "text": "Een pluizige kreeft, uit dezelfde schaaldierentrend.",
            "sources": [
              [
                "Business Insider via Yahoo",
                "https://tech.yahoo.com/ai/meta-ai/articles/killbots-cuddly-little-guys-why-084301928.html"
              ]
            ]
          },
          {
            "name": "De agent van Notion",
            "by": "Notion",
            "text": "Een persoonlijke agent die je met accessoires kunt aankleden.",
            "sources": [
              [
                "Notion",
                "https://www.notion.com/help/personal-agent"
              ]
            ]
          },
          {
            "name": "Gemini Live Avatar",
            "by": "Google, 24 september 2026",
            "text": "Geen vast karakter, maar gereedschap dat elke agent een pratend gezicht geeft: cartoon of levensecht.",
            "sources": [
              [
                "heise",
                "https://www.heise.de/en/news/Google-gives-Gemini-voice-agents-a-face-11465836.html"
              ],
              [
                "The Register",
                "https://www.theregister.com/ai-and-ml/2026/09/25/google-gemini-can-present-cartoon-or-lifelike-avatars-to-lip-sync-generative-chatter/5299016"
              ]
            ]
          }
        ]
      },
      {
        "title": "China",
        "text": "Een eigen traditie: jonge vrouwen, dieren en één mascotte die helemaal door fans is gemaakt.",
        "characters": [
          {
            "name": "Het walvismeisje van DeepSeek",
            "by": "gemaakt door fans, 2025–26",
            "text": "Een walvis in een dienstmeisjesjurk, die van rijst houdt en de kantjes eraf loopt. Bijnaam: Grote Dikke Blauwe Vis, omdat het model zijn eigen logo niet herkende. DeepSeek heeft haar nooit erkend.",
            "images": [
              {
                "file": "deepseek-whale-girl.jpg",
                "credit": "blog.grayzhao.com, via Recode China AI",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F0de681ab-8ff5-49f9-a0ff-4a4ced12f803_1024x680.png"
              },
              {
                "file": "deepseek-whale-girl-chibi.jpg",
                "credit": "sticker van fans, via Recode China AI",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F8e4a3dec-d779-407a-b221-3bf63c18fe49_1024x1024.jpeg"
              },
              {
                "file": "deepseek-whale-logo.png",
                "credit": "officieel logo: DeepSeek",
                "url": "https://en.wikipedia.org/wiki/File:DeepSeek_logo.svg"
              }
            ],
            "sources": [
              [
                "Recode China AI",
                "https://www.recodechinaai.com/p/chinese-ai-has-a-persona"
              ],
              [
                "X.PIN",
                "https://www.thexpin.com/p/deepseek-chan-ai-anime-girl"
              ]
            ]
          },
          {
            "name": "Doubao",
            "by": "ByteDance, 2023",
            "text": "‘Bonenbroodje’: kort haar, rode sjaal, zachte glimlach. Volgens oud-medewerkers gemaakt met een avatar-tool van Douyin. Naam en gezicht moesten voelen als een goede vriendin.",
            "images": [
              {
                "file": "doubao.jpg",
                "credit": "VCG, via Recode China AI",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Faf8e750c-b79e-43e5-a6be-4cb717714d10_1200x720.jpeg"
              }
            ],
            "sources": [
              [
                "Recode China AI",
                "https://www.recodechinaai.com/p/chinese-ai-has-a-persona"
              ],
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Doubao"
              ]
            ]
          },
          {
            "name": "De capibara van Qwen",
            "by": "Alibaba, 2024",
            "text": "Terug te vinden tot oktober 2024. Officieel een capibara, maar in de eigen prompts van Alibaba heet hij nog een beer.",
            "images": [
              {
                "file": "qwen-capybara.jpg",
                "credit": "Alibaba, via Lilting Channel",
                "url": "https://lilting.ch/images/tech/2026/08/27/qwen-capybara-qwen25-vl-banner-2025-01.webp"
              },
              {
                "file": "qwen-capybara-variations.jpg",
                "credit": "Alibaba, via Lilting Channel",
                "url": "https://lilting.ch/images/tech/2026/08/27/qwen-capybara-image-edit-ip-slide-2025-08.webp"
              }
            ],
            "sources": [
              [
                "Lilting Channel",
                "https://lilting.ch/en/articles/qwen-capybara-mascot-timeline"
              ]
            ]
          },
          {
            "name": "Qwen Xiaojiuwo",
            "by": "Alibaba",
            "text": "‘Qwen Kuiltje’: een realistische jonge vrouw als gezicht van een agent die boekt, bestelt en plant.",
            "images": [
              {
                "file": "qwen-xiaojiuwo.jpg",
                "credit": "Alibaba, via Recode China AI",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fa24d4bb0-b6f7-4325-ab93-a5e5687e3883_1280x720.webp"
              }
            ],
            "sources": [
              [
                "Recode China AI",
                "https://www.recodechinaai.com/p/chinese-ai-has-a-persona"
              ]
            ]
          },
          {
            "name": "Afu",
            "by": "Ant Group, 2025",
            "text": "Gezondheidsassistent in de vorm van een lachende jonge dokter in witte jas, ontworpen om meteen medisch vertrouwen op te roepen.",
            "images": [
              {
                "file": "ant-afu.jpg",
                "credit": "Ant Group, via Recode China AI",
                "url": "https://substackcdn.com/image/fetch/f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Ff6f1a0f6-ee0e-4b68-8717-53b521c0757a_1170x842.jpeg"
              }
            ],
            "sources": [
              [
                "Recode China AI",
                "https://www.recodechinaai.com/p/chinese-ai-has-a-persona"
              ]
            ]
          },
          {
            "name": "Xiaoice",
            "by": "Microsoft China, 2014",
            "text": "Sociale chatbot met het karakter van een tienermeisje; in 2020 naar verluidt 660 miljoen gebruikers. Het logo is een ijsje: haar naam betekent ‘klein ijs’.",
            "images": [
              {
                "file": "xiaoice.jpg",
                "credit": "Microsoft, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Xiaoice_logo.png"
              }
            ],
            "sources": [
              [
                "Digital Trends",
                "https://www.digitaltrends.com/?p=2232722"
              ],
              [
                "Computerworld",
                "https://www.computerworld.com/article/3502814/apples-planned-chatbot-should-have-no-personality.html"
              ],
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Xiaoice"
              ]
            ]
          }
        ]
      },
      {
        "title": "Companions en virtuele mensen",
        "text": "Karakters om vrienden mee te worden, te volgen of te geloven.",
        "characters": [
          {
            "name": "Tolan",
            "by": "Tolan",
            "text": "Je eigen alien van de planeet Portola. Met opzet duidelijk geen mens, en voor iedereen anders.",
            "images": [
              {
                "file": "tolan.jpg",
                "credit": "Tolan",
                "url": "https://cdn.prod.website-files.com/668499ce7cef6042b2f1a2bc/6ad4cde07791e5c807718641_tolan-og-image.jpg"
              }
            ],
            "sources": [
              [
                "Tolan",
                "https://www.tolans.com"
              ],
              [
                "Marcel's lab",
                "https://labmarcel.substack.com/p/are-fluffy-ai-avatars-the-new-corporate"
              ],
              [
                "Interview met Quinten Farmer",
                "https://creativeconviction.ai/interviews/quinten-farmer/"
              ]
            ]
          },
          {
            "name": "Friend",
            "by": "Friend, van Avi Schiffmann, 2023",
            "text": "Een hanger zonder gezicht die met je meeluistert. De 11.000 advertenties in New York riepen in 2025 veel weerstand op; op deze hebben voorbijgangers geschreven.",
            "images": [
              {
                "file": "friend-ad-defaced.jpg",
                "credit": "Engrigg22, CC0",
                "url": "https://en.wikipedia.org/wiki/File:Friend.com_subway_ad_defaced.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Friend_(product)"
              ]
            ]
          },
          {
            "name": "Neuro-sama",
            "by": "Vedal, 2022",
            "text": "Een AI die als animemeisje streamt op Twitch: taalmodel, stem en bewegende avatar in één.",
            "images": [
              {
                "file": "neuro-sama.jpg",
                "credit": "Vedal, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Neuro-sama_V3.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Neuro-sama"
              ],
              [
                "TechRadar",
                "https://www.techradar.com/ai-platforms-assistants/ive-spent-months-tracking-ai-personalities-like-twitch-streamer-neuro-sama-and-it-feels-like-acceptance-but-i-think-were-reading-it-wrong"
              ]
            ]
          },
          {
            "name": "Tilly Norwood",
            "by": "Xicoia / Particle6, 2025",
            "text": "Met AI gemaakte ‘actrice’. Het nieuws dat agentschappen interesse in haar hadden, maakte Hollywood woedend.",
            "images": [
              {
                "file": "tilly-norwood.jpg",
                "credit": "Particle6, publiek domein volgens Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Tilly_Norwood_on_Instagram_(6_May_2025).jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Tilly_Norwood"
              ],
              [
                "VML",
                "https://www.vml.com/insight/synthetic-humans"
              ]
            ]
          },
          {
            "name": "Lil Miquela",
            "by": "Brud (T. McFedries en S. DeCou), 2016",
            "text": "CGI-‘robot’ op Instagram die werkte voor merken als Calvin Klein. Geschreven door mensen, gepresenteerd als machine.",
            "images": [
              {
                "file": "lil-miquela.jpg",
                "credit": "Brud, via Virtual Humans",
                "url": "https://cdn.prod.website-files.com/5d7e8885cad5174a2fcb98d7/64933f9c0c7c9d517168b331_5eddd9f5af2fbd3c05bffc66_virtual-influencer-lil-miquela.jpeg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Miquela"
              ],
              [
                "Virtual Humans",
                "https://www.virtualhumans.org/human/miquela-sousa"
              ]
            ]
          },
          {
            "name": "Shudu",
            "by": "Cameron-James Wilson, 2017",
            "text": "Het eerste digitale supermodel genoemd. Omstreden, omdat de maker van deze zwarte vrouw een witte man is.",
            "images": [
              {
                "file": "shudu.jpg",
                "credit": "C.-J. Wilson, via Virtual Humans",
                "url": "https://cdn.prod.website-files.com/5d7e8885cad5174a2fcb98d7/64933f9f1b3a40104cb1da67_5edddbc1aa517581ac8880f6_virtual-influencer-shudu-gram.jpeg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Shudu_Gram"
              ],
              [
                "Virtual Humans",
                "https://www.virtualhumans.org/human/shudu"
              ]
            ]
          },
          {
            "name": "Lu do Magalu",
            "by": "Magazine Luiza, 2009",
            "text": "Hulp in een Braziliaanse webwinkel, uitgegroeid tot de meest gevolgde virtuele influencer.",
            "images": [
              {
                "file": "lu-do-magalu.jpg",
                "credit": "Magalu, via Virtual Humans",
                "url": "https://cdn.prod.website-files.com/5d7e8885cad5174a2fcb98d7/64933f9a7552ee4b034d4f98_5eddd9cac99df98be7b00c8e_virtual-influencer-lu-do-magalu.jpeg"
              }
            ],
            "sources": [
              [
                "Influencer Marketing Hub",
                "https://influencermarketinghub.com/virtual-influencers/"
              ],
              [
                "Virtual Humans",
                "https://www.virtualhumans.org/human/lu-do-magalu"
              ]
            ]
          },
          {
            "name": "Noonoouri",
            "by": "uit München, 2018",
            "text": "Mode-influencer met de verhoudingen van een pop: enorme ogen, piepkleine mond.",
            "images": [
              {
                "file": "noonoouri.jpg",
                "credit": "Virtual Humans",
                "url": "https://cdn.prod.website-files.com/5d7e8885cad5174a2fcb98d7/64933f9d5ac24012720d4bea_5eddda6b255e446d17a740f1_virtual-influencer-noonoouri.jpeg"
              }
            ],
            "sources": [
              [
                "Virtual Humans",
                "https://www.virtualhumans.org/human/noonoouri"
              ]
            ]
          },
          {
            "name": "Kizuna AI",
            "by": "Activ8, 2016",
            "text": "Vroege virtuele youtuber die een AI speelt. Het omgekeerde van Neuro-sama: een mens achter een zogenaamde machine.",
            "images": [
              {
                "file": "kizuna-ai.jpg",
                "credit": "A.I.Channel, CC BY-SA 3.0",
                "url": "https://en.wikipedia.org/wiki/File:Kizuna_AI_-_SCP_Foundation_2.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Kizuna_AI"
              ]
            ]
          },
          {
            "name": "Hatsune Miku",
            "by": "Crypton Future Media, 2007",
            "text": "Een stemsynthesizer met een getekende mascotte op de doos, die een popster met concerten werd.",
            "images": [
              {
                "file": "hatsune-miku.jpg",
                "credit": "Crypton, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Hatsune_Miku_cover.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Hatsune_Miku"
              ]
            ]
          },
          {
            "name": "Replika",
            "by": "Luka, 2017",
            "text": "Een AI-vriend of -partner die je zelf opbouwt.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Replika"
              ],
              [
                "The Verge (PDF)",
                "https://scalar.usc.edu/works/simulated-worlds/media/The_confusing_reality_of_AI_friends.pdf"
              ]
            ]
          },
          {
            "name": "Character.ai",
            "by": "N. Shazeer en D. de Freitas, 2022",
            "text": "Karakters gemaakt door gebruikers, van filmhelden tot beroemdheden.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Character.ai"
              ]
            ]
          },
          {
            "name": "Razer AVA",
            "by": "Razer, 2026",
            "text": "Een hologram van 14 cm in een glazen buis op je bureau, met verschillende karakters om uit te kiezen.",
            "sources": [
              [
                "Razer",
                "https://www.razer.com/mena-en/razer-ava"
              ],
              [
                "Engadget",
                "https://www.engadget.com/gaming/pc/razer-put-a-waifu-in-a-bottle-at-ces-2026-205315908.html"
              ]
            ]
          }
        ]
      },
      {
        "title": "Het monster achter het masker",
        "text": "Karakters waar niemand om vroeg: hoe gebruikers en onderzoekers zich voorstellen wat eronder zit.",
        "characters": [
          {
            "name": "Shoggoth met smiley",
            "by": "@TetraspaceWest, 2022",
            "text": "Twee tekeningen van 30 december 2022: GPT-3 als monster, en hetzelfde monster na de training, met een klein lachend masker omhoog.",
            "images": [
              {
                "file": "shoggoth-tetraspace-2022.jpg",
                "credit": "@TetraspaceWest, via RLHF Book",
                "url": "https://rlhfbook.com/teach/extras/01-shoggoths/assets/tetraspace-shoggoth-2022.png"
              }
            ],
            "sources": [
              [
                "Know Your Meme",
                "https://knowyourmeme.com/memes/shoggoth-with-smiley-face-artificial-intelligence"
              ],
              [
                "RLHF Book",
                "https://rlhfbook.com/teach/extras/01-shoggoths/"
              ],
              [
                "Essay van Goujon en Ricci",
                "https://journals.openedition.org/hybrid/4880"
              ]
            ]
          },
          {
            "name": "Shoggoth met bijschriften",
            "by": "@anthrupad, 2023",
            "text": "De meest gedeelde versie. Elke trainingsstap legt er een menselijker laag op: monster, gezicht, smiley.",
            "images": [
              {
                "file": "shoggoth-mask-anthrupad.jpg",
                "credit": "@anthrupad, via RLHF Book",
                "url": "https://rlhfbook.com/teach/extras/01-shoggoths/assets/shoggoth-meme-mask.jpeg"
              }
            ],
            "sources": [
              [
                "RLHF Book",
                "https://rlhfbook.com/teach/extras/01-shoggoths/"
              ],
              [
                "New York Times",
                "https://www.nytimes.com/2023/05/30/technology/shoggoth-meme-ai.html"
              ]
            ]
          },
          {
            "name": "De oorspronkelijke Shoggoth",
            "by": "H. P. Lovecraft, 1936",
            "text": "Vormeloze dienaren die zich tegen hun makers keren. Hier komt het monster uit de meme vandaan.",
            "images": [
              {
                "file": "shoggoth-nottsuo.jpg",
                "credit": "Nottsuo, CC BY 3.0",
                "url": "https://en.wikipedia.org/wiki/File:Shoggoth_by_Nottsuo.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Shoggoth"
              ]
            ]
          },
          {
            "name": "Loab",
            "by": "Steph Maj Swanson, 2022",
            "text": "Een vrouw die steeds terugkwam in een beeldmodel nadat het tegenovergestelde van een prompt was gevraagd. Volgens de kunstenaar gevonden, niet ontworpen.",
            "images": [
              {
                "file": "loab.jpg",
                "credit": "met AI gemaakt, publiek domein",
                "url": "https://en.wikipedia.org/wiki/File:AI_generated_image_of_Loab_character.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Loab"
              ]
            ]
          },
          {
            "name": "Tay",
            "by": "Microsoft, 2016",
            "text": "Een meisjesgezicht met storing, op Twitter. Gebruikers leerden haar beledigende berichten te plaatsen; na 16 uur ging ze offline.",
            "images": [
              {
                "file": "tay.jpg",
                "credit": "Microsoft, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Tay_bot_logo.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Tay_(chatbot)"
              ]
            ]
          },
          {
            "name": "Sydney",
            "by": "Microsoft Bing, 2023",
            "text": "Geen ontwerp, maar een persoonlijkheid die per ongeluk uit een zoekmachine glipte.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Sydney_(Microsoft)"
              ]
            ]
          }
        ]
      },
      {
        "title": "Vóór ChatGPT",
        "text": "Tweeënhalve eeuw machines een gezicht geven.",
        "characters": [
          {
            "name": "De Schaakturk",
            "by": "Wolfgang von Kempelen, 1770",
            "text": "Een ‘denkende’ schaakmachine met een schaakmeester erin verstopt. Met deze gravure probeerde Racknitz de truc uit te leggen.",
            "images": [
              {
                "file": "mechanical-turk.jpg",
                "credit": "Joseph Racknitz, publiek domein",
                "url": "https://en.wikipedia.org/wiki/File:Racknitz_-_The_Turk_3.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Mechanical_Turk"
              ]
            ]
          },
          {
            "name": "ELIZA",
            "by": "Joseph Weizenbaum, MIT, 1966",
            "text": "Een therapeut die alleen uit tekst bestaat. Mensen voelden zich begrepen, terwijl het programma niets begreep: het ELIZA-effect.",
            "images": [
              {
                "file": "eliza.jpg",
                "credit": "publiek domein",
                "url": "https://en.wikipedia.org/wiki/File:ELIZA_conversation.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/ELIZA"
              ],
              [
                "ELIZA-effect",
                "https://en.wikipedia.org/wiki/ELIZA_effect"
              ]
            ]
          },
          {
            "name": "HAL 9000",
            "by": "Kubrick en Clarke, 1968",
            "text": "Eén rood oog in een paneel. Het tegenovergestelde van schattig.",
            "images": [
              {
                "file": "hal-9000.jpg",
                "credit": "Tom Cowap, CC BY-SA 4.0",
                "url": "https://en.wikipedia.org/wiki/File:Hal_9000_Panel.svg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/HAL_9000"
              ]
            ]
          },
          {
            "name": "Microsoft Bob",
            "by": "Microsoft, 1995",
            "text": "Je computer als huis, met de hond Rover als gids. Binnen een jaar verdwenen.",
            "images": [
              {
                "file": "microsoft-bob.jpg",
                "credit": "Microsoft, CC BY-SA 4.0 volgens Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Microsoft_Bob_Logo.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Microsoft_Bob"
              ]
            ]
          },
          {
            "name": "Clippy",
            "by": "Kevan Atteberry voor Microsoft, 1996",
            "text": "Heet officieel Clippit. Gehaat toen hij er was, geliefd sinds hij weg is.",
            "images": [
              {
                "file": "clippy.jpg",
                "credit": "Microsoft, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Clippy-letter.PNG"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Office_Assistant"
              ],
              [
                "Neowin",
                "https://www.neowin.net/news/a-quick-look-back-at-microsofts-original-copilot-clippy/"
              ],
              [
                "Fast Company",
                "https://www.fastcompany.com/90853179/clippy-bing-generative-ai"
              ]
            ]
          },
          {
            "name": "Peedy en Microsoft Agent",
            "by": "Microsoft, 1997",
            "text": "Een pakket waarmee iedereen een pratende papegaai, tovenaar of geest op een website kon zetten.",
            "images": [
              {
                "file": "microsoft-agent-peedy.jpg",
                "credit": "Microsoft, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Microsoft_Agent_test_page.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Microsoft_Agent"
              ]
            ]
          },
          {
            "name": "BonziBuddy",
            "by": "Joe en Jay Bonzi, 1999",
            "text": "Een vriendelijke paarse gorilla die spyware en adware bleek te zijn. Gestopt in 2004, na rechtszaken en boetes.",
            "images": [
              {
                "file": "bonzibuddy.jpg",
                "credit": "Bonzi, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Bonzi_Buddy.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/BonziBuddy"
              ]
            ]
          },
          {
            "name": "Ananova",
            "by": "Press Association, 2000",
            "text": "Nieuwslezeres uit de computer, dag en nacht beschikbaar. Met pensioen in 2004.",
            "images": [
              {
                "file": "ananova.jpg",
                "credit": "Ananova, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Ananova.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Ananova"
              ]
            ]
          },
          {
            "name": "Cortana",
            "by": "Microsoft, 2014",
            "text": "Genoemd naar de AI uit de game Halo, maar teruggebracht tot een ademende blauwe ring.",
            "images": [
              {
                "file": "cortana.jpg",
                "credit": "Microsoft, publiek domein volgens Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Microsoft_Cortana_transparent.svg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Cortana_(virtual_assistant)"
              ]
            ]
          },
          {
            "name": "Max Headroom",
            "by": "Stone, Jankel en Morton, 1985",
            "text": "Verkocht als de eerste presentator uit de computer. In werkelijkheid een acteur met plastic make-up.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Max_Headroom"
              ]
            ]
          },
          {
            "name": "Ask Jeeves",
            "by": "Gruener en Warthen, 1997",
            "text": "Een zoekmachine in de vorm van een butler. De site sloot op 1 mei 2026.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Ask.com"
              ]
            ]
          },
          {
            "name": "SmarterChild",
            "by": "ActiveBuddy, 2001",
            "text": "Een brutale chatbot op MSN en AOL, bekend bij 30 miljoen mensen zonder ooit een gezicht te hebben.",
            "sources": [
              [
                "Dazed",
                "https://www.dazeddigital.com/science-tech/article/56084/1/smarterchild-aibo-furby-bots-00s-msn-love-letter"
              ]
            ]
          },
          {
            "name": "Ms. Dewey",
            "by": "Microsoft, 2006",
            "text": "Een gefilmde actrice die commentaar gaf op je zoekopdracht. Zonder beeld, want zij is een echt persoon.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Ms._Dewey"
              ]
            ]
          },
          {
            "name": "Samantha",
            "by": "Her, Spike Jonze, 2013",
            "text": "Een besturingssysteem dat alleen een stem is, en waar iemand verliefd op wordt.",
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Her_(2013_film)"
              ]
            ]
          }
        ]
      },
      {
        "title": "Met een lijf",
        "text": "Robots en speelgoed. Schattig, zacht of bijna menselijk.",
        "characters": [
          {
            "name": "Tamagotchi",
            "by": "Bandai, 1996",
            "text": "Het bewijs dat een paar pixels genoeg zijn om voor iets te gaan zorgen.",
            "images": [
              {
                "file": "tamagotchi.jpg",
                "credit": "Tomasz Sienicki, CC BY-SA 3.0",
                "url": "https://en.wikipedia.org/wiki/File:Tamagotchi_0124_ubt.jpeg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Tamagotchi"
              ]
            ]
          },
          {
            "name": "Furby",
            "by": "Tiger Electronics, 1998",
            "text": "Een uilachtig wezen dat jouw taal leek te leren. Meer dan 40 miljoen verkocht in drie jaar.",
            "images": [
              {
                "file": "furby.jpg",
                "credit": "Hydra1979, CC0",
                "url": "https://en.wikipedia.org/wiki/File:1998_Furby_yayyyy.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Furby"
              ]
            ]
          },
          {
            "name": "Kismet",
            "by": "Cynthia Breazeal, MIT, jaren negentig",
            "text": "Een hoofd dat emoties herkent en naspeelt. Pure mechaniek, maar de ogen en oren doen het werk.",
            "images": [
              {
                "file": "kismet.jpg",
                "credit": "Rama, CC BY-SA 3.0 fr",
                "url": "https://en.wikipedia.org/wiki/File:Kismet-IMG_6007-gradient.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Kismet_(robot)"
              ]
            ]
          },
          {
            "name": "Aibo",
            "by": "Sony, 1999",
            "text": "Robothond, gestopt in 2006 en teruggehaald in 2018.",
            "images": [
              {
                "file": "aibo.jpg",
                "credit": "KKPCW, CC BY-SA 4.0",
                "url": "https://en.wikipedia.org/wiki/File:Aibo_ERS-1000_-_1.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/AIBO"
              ]
            ]
          },
          {
            "name": "Paro",
            "by": "AIST, Japan, 2001",
            "text": "Therapeutisch zeehondje voor ziekenhuizen en verpleeghuizen.",
            "images": [
              {
                "file": "paro.jpg",
                "credit": "Aaron Biggs, CC BY-SA 2.0",
                "url": "https://en.wikipedia.org/wiki/File:Paro_robot.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Paro_(robot)"
              ]
            ]
          },
          {
            "name": "Moflin",
            "by": "Casio, 2024",
            "text": "Een bol vacht met twee kleine oogjes, zo groot als een cavia. Zijn karakter verandert door hoe je met hem omgaat.",
            "images": [
              {
                "file": "moflin.jpg",
                "credit": "Nippon.com",
                "url": "https://nippon.ismcdn.jp/mwimgs/1/9/619m/img_19b0e62c80240d79f97a5fe69b8442fb2066202.jpg"
              }
            ],
            "sources": [
              [
                "Nippon.com",
                "https://www.nippon.com/en/japan-topics/g02620/"
              ],
              [
                "TechRepublic",
                "https://www.techrepublic.com/article/news-best-robot-companions-2026/"
              ]
            ]
          },
          {
            "name": "Mirumi",
            "by": "Yukai Engineering, 2025",
            "text": "Hangt aan je tas en kijkt naar voorbijgangers. Meer doet hij niet.",
            "images": [
              {
                "file": "mirumi.jpg",
                "credit": "Yukai Engineering, via Nippon.com",
                "url": "https://nippon.ismcdn.jp/mwimgs/e/e/619m/img_ee7bfc8edab5fe5d39444ac7cfe9b6458652173.jpg"
              }
            ],
            "sources": [
              [
                "Nippon.com",
                "https://www.nippon.com/en/japan-topics/g02620/"
              ],
              [
                "TechRepublic",
                "https://www.techrepublic.com/article/news-best-robot-companions-2026/"
              ]
            ]
          },
          {
            "name": "Labubu",
            "by": "Kasing Lung / Pop Mart, 2015",
            "text": "Geen AI, maar Jolly wordt er steeds mee vergeleken. Een pluchen monster om te verzamelen, verkocht in blinde dozen.",
            "images": [
              {
                "file": "labubu.jpg",
                "credit": "Pop Mart, via Wikipedia",
                "url": "https://en.wikipedia.org/wiki/File:Pop_Mart_Labubu_The_Monsters_Exciting_Macaron.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Labubu"
              ],
              [
                "Forbes",
                "https://www.forbes.com/sites/kianbakhtiari/2026/10/26/metas-muse-and-the-cutification-of-ai-agents/"
              ]
            ]
          },
          {
            "name": "Pepper",
            "by": "SoftBank / Aldebaran, 2014",
            "text": "Kinderlijke ontvangstrobot met een scherm op zijn borst. Sinds 2020 niet meer gemaakt.",
            "images": [
              {
                "file": "pepper.jpg",
                "credit": "Tokumeigakarinoaoshima, CC0",
                "url": "https://en.wikipedia.org/wiki/File:SoftBank_pepper.JPG"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Pepper_(robot)"
              ]
            ]
          },
          {
            "name": "Sophia",
            "by": "Hanson Robotics, 2016",
            "text": "Menselijk gezicht, open schedel. Kreeg in 2017 het staatsburgerschap van Saoedi-Arabië.",
            "images": [
              {
                "file": "sophia.jpg",
                "credit": "ITU Pictures, CC BY 2.0",
                "url": "https://en.wikipedia.org/wiki/File:Sophia_at_the_AI_for_Good_Global_Summit_2018_(27254369347)_(cropped).jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Sophia_(robot)"
              ]
            ]
          },
          {
            "name": "Ameca",
            "by": "Engineered Arts, 2021",
            "text": "Grijze rubberen huid op gezicht en handen, en ontworpen om geen gender te hebben.",
            "images": [
              {
                "file": "ameca.jpg",
                "credit": "Willy Jackson, CC BY-SA 4.0",
                "url": "https://en.wikipedia.org/wiki/File:Ameca_Generation_1.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Ameca_(robot)"
              ]
            ]
          },
          {
            "name": "Ai-Da",
            "by": "genoemd naar Ada Lovelace, 2019",
            "text": "Een robot die als kunstenaar wordt gepresenteerd, met kale metalen armen en een menselijk gezicht.",
            "images": [
              {
                "file": "ai-da.jpg",
                "credit": "Leemurz, CC BY-SA 4.0",
                "url": "https://en.wikipedia.org/wiki/File:Ai-Da.jpg"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Ai-Da"
              ]
            ]
          },
          {
            "name": "Lovot",
            "by": "Groove X",
            "text": "Een robot die met opzet nutteloos is: hij wil alleen vastgehouden worden.",
            "sources": [
              [
                "The Gadgeteer",
                "https://the-gadgeteer.com/2026-05-17/emotional-ai-companion-robots"
              ]
            ]
          },
          {
            "name": "Ropet",
            "by": "Ropet, 2025",
            "text": "Een warme pluchen robot met schermpjes als ogen, die zelf een baasje kiest.",
            "sources": [
              [
                "China Daily",
                "https://www.chinadaily.com.cn/a/202511/28/WS6928f33ea310d6866eb2bd23.html"
              ]
            ]
          }
        ]
      },
      {
        "title": "Dicht bij huis",
        "text": "Karakters van Nederlandse en Vlaamse klantenservices, nog zonder beeld.",
        "characters": [
          {
            "name": "Billie",
            "by": "bol, sinds 2008",
            "text": "De blauwe mascotte uit de reclames werd de chatbot van de klantenservice.",
            "sources": [
              [
                "Emerce",
                "https://www.emerce.nl/achtergrond/hoe-passen-chatbots-in-je-klantenstrategie"
              ]
            ]
          },
          {
            "name": "Gem",
            "by": "Nederlandse gemeenten",
            "text": "Virtuele assistent, gemaakt met onder andere Tilburg, Utrecht en Dongen.",
            "sources": [
              [
                "Computable",
                "https://www.computable.nl/?p=293040"
              ],
              [
                "Binnenlands Bestuur",
                "https://www.binnenlandsbestuur.nl/digitaal/grootse-plannen-voor-de-gemeente-chatbot-gem"
              ]
            ]
          },
          {
            "name": "Anna",
            "by": "IKEA, vanaf 2003",
            "text": "Eén getekende assistent voor 20 landen en 18 talen.",
            "sources": [
              [
                "Chatbots.org",
                "https://chatbots.org/virtual_assistant"
              ],
              [
                "Engageware",
                "https://engageware.com/blog/virtual-agents"
              ]
            ]
          },
          {
            "name": "Billie",
            "by": "IKEA",
            "text": "De latere chatbot van IKEA, genoemd naar de boekenkast.",
            "sources": [
              [
                "Yahoo News",
                "https://news.yahoo.com/ai-chatbot-billie-takes-over-094110946.html"
              ]
            ]
          },
          {
            "name": "Penneveer",
            "by": "Efteling",
            "text": "De chatbot van het park, door VRT genoemd als bekend voorbeeld.",
            "sources": [
              [
                "VRT NWS",
                "https://www.vrt.be/vrtnws/nl/2024/11/21/chatbot-klantendiensten/"
              ]
            ]
          }
        ]
      },
      {
        "title": "Kunstenaars die AI-karakters maakten",
        "text": "Het karakter als onderwerp van het werk, in plaats van als manier om iets te verkopen.",
        "characters": [
          {
            "name": "Nothing, Forever",
            "by": "Mismatch Media, 2022",
            "text": "Een eindeloze sitcom met AI-scripts en onhandige 3D-figuren, gestreamd op Twitch.",
            "images": [
              {
                "file": "nothing-forever.jpg",
                "credit": "Mismatch Media, publiek domein",
                "url": "https://en.wikipedia.org/wiki/File:Nothing_Forever_logo.png"
              }
            ],
            "sources": [
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Nothing,_Forever"
              ]
            ]
          },
          {
            "name": "AnnLee, No Ghost Just a Shell",
            "by": "Pierre Huyghe en Philippe Parreno, 1999–2002",
            "text": "Zij kochten de rechten op een goedkoop mangafiguur, lieten andere kunstenaars haar gebruiken en droegen de rechten ten slotte over aan AnnLee zelf. Poster van M/M (Paris).",
            "sources": [
              [
                "Robot Love",
                "https://robotlove.nl/en/Pierre-Huyghe-Philippe-Parreno"
              ],
              [
                "SFMOMA",
                "https://www.sfmoma.org/exhibition/no-ghost-just-a-shell/"
              ],
              [
                "Artikel op Project MUSE",
                "https://muse.jhu.edu/article/423015"
              ]
            ]
          },
          {
            "name": "Agent Ruby",
            "by": "Lynn Hershman Leeson, 1998–2002",
            "text": "Een vroege chatbot op internet met een vrouwelijk karakter, in opdracht van SFMOMA.",
            "sources": [
              [
                "Lynn Hershman Leeson",
                "https://www.lynnhershman.com/25-essential-ai-artworks-agent-ruby"
              ],
              [
                "Wikipedia",
                "https://en.wikipedia.org/wiki/Agent_Ruby"
              ]
            ]
          },
          {
            "name": "BOB (Bag of Beliefs)",
            "by": "Ian Cheng, 2018–19",
            "text": "Een kunstmatig, slangachtig wezen dat bezoekers kunnen beïnvloeden.",
            "sources": [
              [
                "Elephant",
                "https://elephant.art/art-ai-tell-us"
              ],
              [
                "De Young Museum",
                "https://uncanny.famsf.org"
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "code",
    "page": "code",
    "title": "code tests",
    "question": "",
    "text": "site ideeën: - grijze tinten/ grijs op grijze achtergrond \n- in de cloud ( zwevende objecten in een luchtomgeving, wolken en blauw)Alles vliegt in de lucht, in the cloud van de computer, de projecten het is allemaal digitaal waar zweeft het het zweeft in de cloud\nMisschien iets met perspectief naar beneden. Dat je vanuit de cloud naar beneden kijkt.\n\n- je kan aan het begin je character bouwen, of ergens, zodra je dit character hebt gemaakt blijft hij je achtervolgen op de site. en soms dingen zeggen, misschien kan dit in combinatie met het eindwerk van dit jaar. dit zou eventueel later worden ingevoegd\n\n- tafel met ruitjes patroon, hierop liggen de verschillende elementen, waar je naar de pagina’s kan gaan. hierbij de classic stoelen erbij doen, grijze achtergrond met groot font woord misschien dynamisch font? grijs op grijs. misschien kan je alles van tafel gooien op de grond ofzo, dat het een beetje een troepje is. ergens staan ook de echte projecten, misschien heel kleurrijk ergens met bepaalde icons, link naar website nu?\n\n\n\n\n\n\n\n\n\n\n\nUitstraling / wensen:\n\n- dynamisch, als er nieuwe projecten bij komen blijft de site werken\n\n\nStructuur:\n\n- een beginscherm met 3d objecten: projects, drawings, shop, about\n- een beginscherm met losse projecten in een bepaalde omgeving, verder een balk waarmee je naar de projecten kan, nieuw venster, waar alles in staat (drawings etc)\n\n\n\n\n\n\n\n\n\n\n\nProjecten op de site\n\ndit heb ik al:\n- eigen font (weissensee)\n- kleden (weissensee )\n- sjaal design\n- kompaan rutte design\n- edge projecten\n- sieraden design\n\ndit komt nog:\n- afstudeer werk\n- ping pong shirt",
    "folder": "images/code",
    "images": [
      "46-laden.html",
      "48-vermist.html",
      "51-bel.html",
      "52-kookwekker.html",
      "53-vacuum.html",
      "54-lichtbak.html",
      "55-bon.html",
      "56-stekker.html",
      "59-werktekening.html",
      "60-rolgordijn.html",
      "61-uitklap.html",
      "62-vlek.html",
      "63-beslagen.html",
      "65-afdruk.html",
      "66-verdwaald.html",
      "68-duimboek.html",
      "69-lint.html",
      "70-domino.html",
      "71-knikkers.html",
      "72-filament.html",
      "73-kraslot.html",
      "74-spijkerbord.html",
      "75-koelkast.html",
      "76-nabeeld.html",
      "77-toestel.html",
      "78-koraal.html",
      "79-kaartenbak.html",
      "80-maatvoering.html",
      "81-chroom.html",
      "82-uitsparing.html",
      "83-ontwikkelbak.html",
      "84-factoren.html",
      "85-scan.html",
      "86-lidar.html",
      "87-echtheid.html",
      "88-penning.html",
      "89-oscilloscoop.html",
      "90-stereogram.html",
      "91-brandpunt.html",
      "92-lithofaan.html",
      "93-drukproef.html",
      "94-zandloper.html",
      "95-weefgetouw.html",
      "96-draaiknop.html",
      "97-scherptediepte.html",
      "98-rasterwissel.html",
      "99-wildplak.html",
      "100-handtekening.html",
      "101-fotogrammetrie.html",
      "102-gietvorm.html",
      "103-smeltpunt.html",
      "104-plotter.html",
      "105-sneeuwbol.html",
      "106-zoetroop.html",
      "107-spleet.html",
      "108-spiegelkabinet.html",
      "109-stempel.html",
      "110-sjabloon.html",
      "111-kopieerapparaat.html",
      "113-luchtfoto.html",
      "115-letterpers.html",
      "01-grijze-massa.html",
      "02-rek.html",
      "03-kluwen.html",
      "04-glasblazer.html",
      "05-wenteltrap.html",
      "06-oneindig-archief.html",
      "07-vrije-val.html",
      "08-vastgelopen.html",
      "09-natte-verf.html",
      "10-scheur.html",
      "11-tijdlaag.html",
      "12-glas-in-lood.html",
      "13-slijmzwam.html",
      "14-leesbril.html",
      "15-schemering.html",
      "16-smelt.html",
      "17-lawine.html",
      "18-lichtval.html",
      "19-pareidolie.html",
      "20-snaren.html",
      "21-oogcontact.html",
      "22-anamorfose.html",
      "23-zenuw.html",
      "24-databreuk.html",
      "25-rontgen.html",
      "26-pudding.html",
      "27-stof.html",
      "28-printfout.html",
      "29-verstrengeld.html",
      "30-droste.html",
      "31-duizendpoot.html",
      "32-kaarsen.html",
      "33-rgb.html",
      "34-tegels.html",
      "35-leesgrens.html",
      "36-kaart.html",
      "37-draad.html",
      "39-rondweg.html",
      "43-akkoord.html",
      "38-gemeente.html",
      "40-maquette.html",
      "41-onbewaarbaar.html",
      "44-huid.html",
      "42-sterrenbeeld.html"
    ],
    "links": [
      {
        "title": "Vera van de Seyp → rek",
        "url": "https://veravandeseyp.com",
        "image": "images/links/vera-van-de-seyp.jpg"
      },
      {
        "title": "Banz & Bowinkel → kluwen",
        "url": "https://www.banzbowinkel.de",
        "image": "images/links/banz-bowinkel.jpg"
      },
      {
        "title": "Irene Molina → glasblazer",
        "url": "https://irenemolina.xyz/",
        "image": "images/links/irene-molina.jpg"
      },
      {
        "title": "the html review 05 → wenteltrap",
        "url": "https://thehtml.review/05/",
        "image": "images/links/the-html-review-05.jpg"
      },
      {
        "title": "Banner Depot 2000 → vastgelopen",
        "url": "https://www.banner-depot-2000.net/explore",
        "image": "images/links/banner-depot-2000.jpg"
      },
      {
        "title": "Cameron's World → vastgelopen",
        "url": "https://www.cameronsworld.net/",
        "image": "images/links/camerons-world.jpg"
      },
      {
        "title": "Corpus Vitrearum → glas in lood",
        "url": "https://www.cvma.ac.uk",
        "image": "images/links/corpus-vitrearum.jpg"
      },
      {
        "title": "36 Points → slijmzwam",
        "url": "https://www.sagejenson.com/36points/",
        "image": "images/links/36-points.jpg"
      },
      {
        "title": "JODI → leesbril",
        "url": "https://wwwwwwwww.jodi.org/",
        "image": "images/links/jodi.jpg"
      },
      {
        "title": "ASCII Play → leesbril",
        "url": "https://play.ertdfgcvb.xyz/",
        "image": "images/links/ascii-play.jpg"
      },
      {
        "title": "Rafaël Rozendaal → schemering",
        "url": "https://www.newrafael.com/",
        "image": "images/links/rafael-rozendaal.jpg"
      },
      {
        "title": "Kim Asendorf → smelt",
        "url": "https://kimasendorf.com/",
        "image": "images/links/kim-asendorf.jpg"
      },
      {
        "title": "Erik Kessels → lawine",
        "url": "https://www.erikkessels.com/24hrs-in-photos",
        "image": "images/links/erik-kessels-24hrs.jpg"
      },
      {
        "title": "Olafur Eliasson → lichtval",
        "url": "https://olafureliasson.net/artwork/the-light-setup-2005/",
        "image": "images/links/olafur-eliasson-light-setup.jpg"
      },
      {
        "title": "Pareidolie → pareidolie",
        "url": "https://nl.wikipedia.org/wiki/Pareidolie",
        "image": "images/links/pareidolie.jpg"
      },
      {
        "title": "Alexander Chen, MTA.ME → snaren",
        "url": "https://mta.me/",
        "image": "images/links/mta-me.jpg"
      },
      {
        "title": "Jordan Wolfson → oogcontact",
        "url": "https://design-milk.com/eye-contact-jordan-wolfsons-high-tech-sculpture/",
        "image": "images/links/jordan-wolfson-eye-contact.jpg"
      },
      {
        "title": "Anamorfose → anamorfose",
        "url": "https://en.wikipedia.org/wiki/Anamorphosis",
        "image": "images/links/anamorphosis.jpg"
      },
      {
        "title": "Het vliegenbrein → zenuw",
        "url": "https://news.berkeley.edu/2024/10/02/researchers-simulate-an-entire-fly-brain-on-a-laptop-is-a-human-brain-next/",
        "image": "images/links/berkeley-fly-brain.jpg"
      },
      {
        "title": "Rosa Menkman → databreuk",
        "url": "https://rosa-menkman.blogspot.com/",
        "image": "images/links/rosa-menkman.jpg"
      },
      {
        "title": "Nick Veasey → röntgen",
        "url": "https://clarendonfineart.com/collections/nick-veasey",
        "image": "images/links/nick-veasey.jpg"
      },
      {
        "title": "Bompas & Parr → pudding",
        "url": "https://www.themarginalian.org/2011/04/19/bompas-parr-jellymongers/",
        "image": "images/links/bompas-parr.jpg"
      },
      {
        "title": "Kojiro Futamura → stof",
        "url": "https://futamura.dev",
        "image": "images/links/futamura.jpg"
      },
      {
        "title": "The Art of 3D Print Failure → printfout",
        "url": "https://www.flickr.com/groups/3d-print-failures/pool/",
        "image": "images/links/print-failures.jpg"
      },
      {
        "title": "Björn Staal → verstrengeld",
        "url": "https://github.com/bgstaal/multipleWindow3dScene",
        "image": "images/links/bjorn-staal.jpg"
      },
      {
        "title": "Escher and the Droste effect → droste",
        "url": "https://pub.math.leidenuniv.nl/~smitbde/escherdroste/",
        "image": "images/links/escher-droste.jpg"
      },
      {
        "title": "Theo Jansen → duizendpoot",
        "url": "https://www.strandbeest.com/",
        "image": "images/links/strandbeest.jpg"
      },
      {
        "title": "Deus in Machina → kaarsen",
        "url": "https://www.nbcnews.com/news/world/deus-machina-swiss-church-installs-ai-jesus-connect-digital-divine-rcna182973",
        "image": "images/links/deus-in-machina.jpg"
      },
      {
        "title": "Carnovsky → rgb",
        "url": "https://www.carnovsky.com/RGB.htm",
        "image": "images/links/carnovsky.jpg"
      },
      {
        "title": "De einsteintegel → tegels",
        "url": "https://cs.uwaterloo.ca/~csk/hat/",
        "image": "images/links/einsteintegel.jpg"
      },
      {
        "title": "Sang Mun, ZXX → leesgrens",
        "url": "https://www.walkerart.org/reader/sang-mun-defiant-typeface-nsa-privacy/",
        "image": "images/links/zxx.jpg"
      },
      {
        "title": "Clement Valla → kaart",
        "url": "https://www.postcards-from-google-earth.com/",
        "image": "images/links/google-earth.jpg"
      },
      {
        "title": "Chiharu Shiota → draad",
        "url": "https://www.chiharu-shiota.com/",
        "image": "images/links/chiharu-shiota.jpg"
      },
      {
        "title": "BERG, Here & There → rondweg",
        "url": "http://berglondon.com/products/hat/",
        "image": "images/links/berg.jpg"
      },
      {
        "title": "Dima Yarovinsky, I Agree → akkoord",
        "url": "https://blog.mozilla.org/en/firefox/agreeing-to-the-terms-on-your-own-terms/",
        "image": "images/links/i-agree.jpg"
      },
      {
        "title": "Mole & Thomas → gemeente",
        "url": "https://publicdomainreview.org/collection/the-living-photographs-of-mole-and-thomas/",
        "image": "images/links/mole-thomas.jpg"
      },
      {
        "title": "Maquette → maquette",
        "url": "https://blog.playstation.com/2020/07/01/the-recursive-world-simulation-puzzle-making-process-in-maquette",
        "image": "images/links/maquette.jpg"
      },
      {
        "title": "Filip Ilic → onbewaarbaar",
        "url": "https://f-ilic.github.io/analoguegif",
        "image": "images/links/analogue-gif.jpg"
      },
      {
        "title": "Ariana Page Russell → huid",
        "url": "https://www.featureshoot.com/2014/05/artist-explores-unusual-skin-condition-visceral-photographs",
        "image": "images/links/page-russell.jpg"
      },
      {
        "title": "BioMotionLab → sterrenbeeld",
        "url": "https://www.biomotionlab.ca/html5-bml-walker/",
        "image": "images/links/bmlwalker.jpg"
      },
      {
        "title": "The Royal Studio → kier",
        "url": "https://theroyalstudio.com/",
        "image": "images/links/royalstudio.jpg"
      },
      {
        "title": "Abelardo Morell → kier",
        "url": "https://www.abelardomorell.net/camera-obscura",
        "image": "images/links/morell.jpg"
      },
      {
        "title": "FreelingWaters → laden",
        "url": "https://freelingwaters.com/?tag=cabinets",
        "image": "images/links/freelingwaters.jpg"
      },
      {
        "title": "Geokash → laden",
        "url": "https://geokash.com/",
        "image": "images/links/geokash.jpg"
      },
      {
        "title": "100 Beste Plakate → vouwblad",
        "url": "https://100-beste-plakate.de/plakate/",
        "image": "images/links/beste-plakate.jpg"
      },
      {
        "title": "MacGuffin → vouwblad",
        "url": "https://www.macguffinmagazine.com/",
        "image": "images/links/macguffin.jpg"
      },
      {
        "title": "Gardner Museum, de lege lijsten → vermist",
        "url": "https://en.wikipedia.org/wiki/Isabella_Stewart_Gardner_Museum_theft",
        "image": "images/links/gardner.jpg"
      },
      {
        "title": "27b, 404 → vermist",
        "url": "https://27-b.com/projects/404",
        "image": "images/links/27b-404.jpg"
      },
      {
        "title": "Unveil → rits",
        "url": "https://unveil.fr/",
        "image": "images/links/unveil.jpg"
      },
      {
        "title": "Sticky Fingers → rits",
        "url": "https://en.wikipedia.org/wiki/Sticky_Fingers",
        "image": "images/links/sticky-fingers.jpg"
      },
      {
        "title": "Gianpaolo Tucci → kortom",
        "url": "http://www.gianpaolotucci.com/",
        "image": "images/links/gianpaolo-tucci.jpg"
      },
      {
        "title": "Eamonn Freel → kortom",
        "url": "https://eamonnfreel.com/boss",
        "image": "images/links/eamonn-freel-code.jpg"
      },
      {
        "title": "Daisy Chain Studio → bel",
        "url": "https://www.daisychainstudio.net/",
        "image": "images/links/daisychain.jpg"
      },
      {
        "title": "Air de Paris → bel",
        "url": "https://www.airdeparis.com/",
        "image": "images/links/air-de-paris.jpg"
      },
      {
        "title": "transmediale 2019 → kookwekker",
        "url": "https://manuelbuerger.com/transmediale2019",
        "image": "images/links/transmediale-2019.jpg"
      },
      {
        "title": "Slow Research Lab → kookwekker",
        "url": "https://slowlab.net/ENCOUNTER/VISION",
        "image": "images/links/slowlab.jpg"
      },
      {
        "title": "Photographer Hal → vacuüm",
        "url": "https://photographerhal.com/",
        "image": "images/links/photographer-hal.jpg"
      },
      {
        "title": "Vacuüm verpakken → vacuüm",
        "url": "https://en.wikipedia.org/wiki/Vacuum_packing",
        "image": "images/links/vacuum-packing.jpg"
      },
      {
        "title": "De dia → lichtbak",
        "url": "https://en.wikipedia.org/wiki/Reversal_film",
        "image": "images/links/reversal-film.jpg"
      },
      {
        "title": "Kodak Carousel → lichtbak",
        "url": "https://en.wikipedia.org/wiki/Carousel_slide_projector",
        "image": "images/links/carousel-projector.jpg"
      },
      {
        "title": "Ben Grosser → bon",
        "url": "https://bengrosser.com/projects/",
        "image": "images/links/ben-grosser.jpg"
      },
      {
        "title": "Ditherpunk → bon",
        "url": "https://surma.dev/things/ditherpunk/",
        "image": "images/links/ditherpunk.jpg"
      },
      {
        "title": "Museum of Plugs and Sockets → stekker",
        "url": "https://www.plugsocketmuseum.nl/",
        "image": "images/links/plug-museum.jpg"
      },
      {
        "title": "De telefooncentrale → stekker",
        "url": "https://en.wikipedia.org/wiki/Telephone_switchboard",
        "image": "images/links/switchboard.jpg"
      },
      {
        "title": "Tim Noble & Sue Webster → schaduw",
        "url": "https://en.wikipedia.org/wiki/Tim_Noble_and_Sue_Webster",
        "image": "images/links/noble-webster.jpg"
      },
      {
        "title": "Gödel, Escher, Bach → schaduw",
        "url": "https://en.wikipedia.org/wiki/G%C3%B6del,_Escher,_Bach",
        "image": "images/links/goedel-escher-bach.jpg"
      },
      {
        "title": "Het klapbord → vertrek",
        "url": "https://en.wikipedia.org/wiki/Split-flap_display",
        "image": "images/links/split-flap.jpg"
      },
      {
        "title": "Oat Foundry → vertrek",
        "url": "https://www.oatfoundry.com/split-flap/",
        "image": "images/links/oat-foundry.jpg"
      },
      {
        "title": "De aanzichten → werktekening",
        "url": "https://en.wikipedia.org/wiki/Multiview_orthographic_projection",
        "image": "images/links/aanzichten.jpg"
      },
      {
        "title": "Return of the Obra Dinn → werktekening",
        "url": "https://obradinn.com/",
        "image": "images/links/obra-dinn.jpg"
      },
      {
        "title": "Christo, Valley Curtain → rolgordijn",
        "url": "https://christojeanneclaude.net/artworks/valley-curtain/",
        "image": "images/links/valley-curtain.jpg"
      },
      {
        "title": "Het rolgordijn → rolgordijn",
        "url": "https://en.wikipedia.org/wiki/Window_blind",
        "image": "images/links/window-blind.jpg"
      },
      {
        "title": "Het pop-upboek → uitklap",
        "url": "https://en.wikipedia.org/wiki/Pop-up_book",
        "image": "images/links/pop-up-boek.jpg"
      },
      {
        "title": "Origamische architectuur → uitklap",
        "url": "https://en.wikipedia.org/wiki/Origamic_architecture",
        "image": "images/links/origami-architectuur.jpg"
      },
      {
        "title": "De rorschachtest → vlek",
        "url": "https://en.wikipedia.org/wiki/Rorschach_test",
        "image": "images/links/rorschachtest.jpg"
      },
      {
        "title": "Pareidolie → vlek",
        "url": "https://en.wikipedia.org/wiki/Pareidolia",
        "image": "images/links/gezichten-zien.jpg"
      },
      {
        "title": "Saul Leiter → beslagen",
        "url": "https://www.saulleiterfoundation.org/",
        "image": "images/links/saul-leiter.jpg"
      },
      {
        "title": "Condens → beslagen",
        "url": "https://en.wikipedia.org/wiki/Condensation",
        "image": "images/links/condens.jpg"
      },
      {
        "title": "Cadavre exquis → opstelling",
        "url": "https://en.wikipedia.org/wiki/Exquisite_corpse",
        "image": "images/links/cadavre-exquis.jpg"
      },
      {
        "title": "Karl Gerstner, Programme entwerfen → opstelling",
        "url": "https://en.wikipedia.org/wiki/Karl_Gerstner",
        "image": "images/links/karl-gerstner.jpg"
      }
    ]
  }
];
