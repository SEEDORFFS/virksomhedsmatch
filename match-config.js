/* =====================================================================
   VIRKSOMHEDSMATCH – KONFIGURATION
   ---------------------------------------------------------------------
   Denne fil indeholder ALT fagligt indhold:
     1. De otte dimensioner (spørgsmål, poler og ⓘ-forklaringer)
     2. De tre virksomhedstypers foreløbige præferenceprofiler
     3. Indstillinger for matchberegningen

   Filen kan redigeres uden at røre resten af appen.

   SKALAEN: Hver slider går fra 0 til 100.
     0   = helt til venstre  (left-polen)
     100 = helt til højre    (right-polen)
     50  = midten / ingen klar præference

   VIGTIGT: Profilerne nedenfor er FORELØBIGE EKSEMPELDATA.
   De skal kvalificeres med input fra virksomhedskonsulenten.
   ===================================================================== */

window.VM_CONFIG = {

  /* -------------------------------------------------------------------
     1. DIMENSIONER
     - id:        intern nøgle (bruges i virksomhedsprofilerne nedenfor)
     - icon:      ikonnavn (se ICONS i script.js)
     - left/right:
         label:   kort tekst ved slideren
         short:   meget kort tekst til radargrafen
         info:    forklaring i ⓘ-boksen (med eksempel fra tømrerfaget)
         phrase:  bruges i den personlige forklaring ("Du foretrækker …")
     ------------------------------------------------------------------- */
  dimensions: [
    {
      id: "opgaver",
      title: "Arbejdsopgaver",
      icon: "hammer",
      question: "Hvordan vil du helst have dine arbejdsdage?",
      left: {
        label: "Mange forskellige opgaver",
        short: "Variation",
        info: "Du kan godt lide, at arbejdsdagen byder på forskellige opgaver. Måske monterer du døre den ene dag og bygger en terrasse den næste.",
        phrase: "variation i dine arbejdsopgaver"
      },
      right: {
        label: "Fordybe mig i bestemte opgaver",
        short: "Fordybelse",
        info: "Du kan godt lide at arbejde grundigt med bestemte typer opgaver og blive rigtig dygtig til dem. Det kan fx være, at du i flere uger sætter gipsvægge og lofter op i et nyt boligbyggeri.",
        phrase: "at fordybe dig i bestemte opgaver"
      }
    },
    {
      id: "samarbejde",
      title: "Samarbejde",
      icon: "people",
      question: "Hvem vil du helst arbejde sammen med?",
      left: {
        label: "Få faste kolleger",
        short: "Faste kolleger",
        info: "Du arbejder sammen med de samme få mennesker hver dag – måske mester og en enkelt svend. I lærer hinanden godt at kende og ved, hvordan den anden arbejder.",
        phrase: "at arbejde sammen med få faste kolleger"
      },
      right: {
        label: "Mange forskellige kolleger",
        short: "Mange kolleger",
        info: "Du møder mange forskellige tømrere, sjakbajser og andre faggrupper. Fx kan du skifte sjak, når et projekt slutter, og lære noget nyt af hver ny makker.",
        phrase: "at møde mange forskellige kolleger"
      }
    },
    {
      id: "arbejdssted",
      title: "Arbejdssted",
      icon: "pin",
      question: "Hvor vil du helst arbejde fra dag til dag?",
      left: {
        label: "Skiftende arbejdssteder",
        short: "Skiftende steder",
        info: "Du kører ud til nye adresser tit. En uge skifter du vinduer i et rækkehus i Valby, næste uge lægger du gulv i en lejlighed på Østerbro.",
        phrase: "skiftende arbejdssteder"
      },
      right: {
        label: "Samme byggeplads i længere tid",
        short: "Samme plads",
        info: "Du møder ind på den samme byggeplads i måneder. Du kender vejen, skurvognen og folkene – og kan følge, hvordan byggeriet vokser.",
        phrase: "at være på samme byggeplads i længere tid"
      }
    },
    {
      id: "stoerrelse",
      title: "Opgavestørrelse",
      icon: "crane",
      question: "Hvilken størrelse projekter tænder dig mest?",
      left: {
        label: "Små bygge- og renoveringsopgaver",
        short: "Små opgaver",
        info: "Opgaver, der typisk tager fra et par dage til nogle uger: et nyt køkken, en tagkvist, en carport eller udskiftning af vinduer i et parcelhus.",
        phrase: "mindre bygge- og renoveringsopgaver"
      },
      right: {
        label: "Store byggeprojekter",
        short: "Store projekter",
        info: "Projekter, der kan tage måneder eller år: en ny skole, et boligkompleks eller et kontorhus, hvor mange faggrupper arbejder på samme tid.",
        phrase: "store byggeprojekter"
      }
    },
    {
      id: "arbejdsform",
      title: "Arbejdsform",
      icon: "clipboard",
      question: "Hvordan vil du helst have din arbejdsdag organiseret?",
      left: {
        label: "Frihed til selv at planlægge",
        short: "Frihed",
        info: "Du får en opgave og finder selv ud af rækkefølgen sammen med dine kolleger. Fx: \"Terrassen skal være færdig fredag\" – resten planlægger I selv.",
        phrase: "frihed til selv at planlægge"
      },
      right: {
        label: "Tydelige planer og procedurer",
        short: "Faste planer",
        info: "Du ved præcis, hvad der skal ske og hvornår. Der er tidsplaner, tegninger, sikkerhedsregler og faste måder at gøre tingene på, som alle følger.",
        phrase: "tydelige planer og procedurer"
      }
    },
    {
      id: "kontakt",
      title: "Kontakt",
      icon: "handshake",
      question: "Hvem vil du helst tale med i løbet af dagen?",
      left: {
        label: "Direkte kontakt med kunder",
        short: "Kunder",
        info: "Du møder dem, du bygger for. Måske viser du en familie deres nye badeværelsesloft og svarer på deres spørgsmål undervejs.",
        phrase: "direkte kontakt med kunderne"
      },
      right: {
        label: "Primært samarbejde med fagfolk",
        short: "Fagfolk",
        info: "Du taler mest med andre håndværkere, formænd og byggeledere. Kunden er ofte en bygherre, som du sjældent møder selv.",
        phrase: "at samarbejde primært med fagfolk"
      }
    },
    {
      id: "udvikling",
      title: "Faglig udvikling",
      icon: "layers",
      question: "Hvordan vil du helst udvikle dig fagligt?",
      left: {
        label: "Lære lidt om mange områder",
        short: "Bredde",
        info: "Du får prøvet mange dele af faget: tag, vinduer, gulve, inventar og renovering. Du bliver en bred tømrer, der kan klare mange slags opgaver.",
        phrase: "at lære lidt om mange områder"
      },
      right: {
        label: "Specialisere mig inden for bestemte områder",
        short: "Speciale",
        info: "Du bliver rigtig skarp på et bestemt område, fx elementmontage, akustiklofter eller forskalling – og kan måske blive den, andre spørger til råds.",
        phrase: "at specialisere dig inden for bestemte områder"
      }
    },
    {
      id: "miljoe",
      title: "Arbejdsmiljø",
      icon: "helmet",
      question: "Hvilket fællesskab vil du helst være en del af?",
      left: {
        label: "Lille, tæt arbejdsfællesskab",
        short: "Lille fællesskab",
        info: "Alle kender alle. Måske spiser I frokost sammen i firmabilen, og mester ved, hvordan det går med dig – også uden for arbejdet.",
        phrase: "et lille, tæt arbejdsfællesskab"
      },
      right: {
        label: "Stort fagligt fællesskab",
        short: "Stort fællesskab",
        info: "Du er en del af en stor organisation med mange lærlinge og svende. Der kan være faste lærlingeforløb, kurser og sociale arrangementer for mange medarbejdere.",
        phrase: "et stort fagligt fællesskab"
      }
    }
  ],

  /* -------------------------------------------------------------------
     2. VIRKSOMHEDSTYPER (FORELØBIGE)
     profile: For hver dimension angives et TYPISK INTERVAL [fra, til]
              på skalaen 0–100. Ligger elevens slider inden for
              intervallet, giver dimensionen fuld overensstemmelse.
     weight:  Hvor meget dimensionen vægter for netop denne type
              (1 = normal, 1.5 = vægter mere, 0.5 = vægter mindre).
     ------------------------------------------------------------------- */
  companyTypes: [
    {
      id: "lille",
      name: "Den lille tømrervirksomhed",
      shortName: "Lille virksomhed",
      inText: "en lille tømrervirksomhed",   // bruges i den personlige tekst
      icon: "house",
      color: "#2dd4bf",
      tagline: "Få ansatte · tæt på mester · tæt på kunden",
      traits: [
        "Få ansatte – ofte tæt samarbejde med mester",
        "Varierende opgaver fra dag til dag",
        "Ofte direkte kundekontakt",
        "Mange mindre bygge- og renoveringsopgaver"
      ],
      askMester: [
        "Hvordan ser en typisk uge ud for en lærling hos jer?",
        "Hvem lærer mig op, når mester selv er ude hos kunder?",
        "Hvor tit kommer jeg til at arbejde alene?"
      ],
      profile: {
        opgaver:     [0, 40],
        samarbejde:  [0, 35],
        arbejdssted: [0, 40],
        stoerrelse:  [0, 35],
        arbejdsform: [10, 55],
        kontakt:     [0, 40],
        udvikling:   [0, 40],
        miljoe:      [0, 30]
      },
      weight: {
        opgaver: 1, samarbejde: 1, arbejdssted: 1, stoerrelse: 1.5,
        arbejdsform: 0.75, kontakt: 1, udvikling: 1, miljoe: 1.5
      }
    },
    {
      id: "mellem",
      name: "Den mellemstore tømrervirksomhed",
      shortName: "Mellemstor virksomhed",
      inText: "en mellemstor tømrervirksomhed",
      icon: "houses",
      color: "#38bdf8",
      tagline: "Flere sjak · små og større projekter · struktur + fleksibilitet",
      traits: [
        "Flere sjak og medarbejdere",
        "Blanding af små og større projekter",
        "Mulighed for både variation og specialisering",
        "En vis struktur kombineret med fleksibilitet"
      ],
      askMester: [
        "Hvordan bliver lærlinge fordelt mellem sjakkene?",
        "Får jeg mulighed for både små og store opgaver?",
        "Hvem er min faste kontaktperson i læretiden?"
      ],
      profile: {
        opgaver:     [25, 65],
        samarbejde:  [30, 70],
        arbejdssted: [25, 65],
        stoerrelse:  [30, 70],
        arbejdsform: [35, 70],
        kontakt:     [30, 70],
        udvikling:   [25, 65],
        miljoe:      [30, 70]
      },
      weight: {
        opgaver: 1, samarbejde: 1, arbejdssted: 1, stoerrelse: 1.5,
        arbejdsform: 1, kontakt: 1, udvikling: 1, miljoe: 1.5
      }
    },
    {
      id: "stor",
      name: "Den store entreprenørvirksomhed",
      shortName: "Stor virksomhed",
      inText: "en stor entreprenørvirksomhed",
      icon: "building",
      color: "#fb923c",
      tagline: "Mange faggrupper · store projekter · faste rammer",
      traits: [
        "Mange ansatte og faggrupper",
        "Større byggeprojekter",
        "Ofte mere formaliseret planlægning",
        "Flere specialiserede arbejdsopgaver",
        "Større organisatoriske rammer"
      ],
      askMester: [
        "Har I et fast lærlingeforløb eller en lærlingeansvarlig?",
        "Hvor længe er man typisk på samme byggeplads?",
        "Kan jeg prøve forskellige typer opgaver i løbet af læretiden?"
      ],
      profile: {
        opgaver:     [55, 100],
        samarbejde:  [60, 100],
        arbejdssted: [60, 100],
        stoerrelse:  [65, 100],
        arbejdsform: [55, 100],
        kontakt:     [60, 100],
        udvikling:   [55, 100],
        miljoe:      [65, 100]
      },
      weight: {
        opgaver: 1, samarbejde: 1, arbejdssted: 1, stoerrelse: 1.5,
        arbejdsform: 0.75, kontakt: 1, udvikling: 1, miljoe: 1.5
      }
    }
  ],

  /* -------------------------------------------------------------------
     3. BEREGNING
     falloff: Hvor mange point UDEN FOR intervallet, før en dimension
              giver 0 % overensstemmelse. (60 = blødt, 40 = skarpt)
     levels:  Tekstbetegnelser for scoren (vises sammen med %).
     poleThreshold: Afstand fra midten (50), før en indstilling tolkes
              som en tydelig præference i den personlige tekst.
     ------------------------------------------------------------------- */
  scoring: {
    falloff: 60,
    poleThreshold: 15,
    levels: [
      { min: 80, label: "Høj overensstemmelse" },
      { min: 60, label: "God overensstemmelse" },
      { min: 40, label: "Delvis overensstemmelse" },
      { min: 0,  label: "Lav overensstemmelse" }
    ]
  },

  /* Refleksionsspørgsmål på resultatsiden */
  reflection: [
    "Kan du genkende dig selv i resultatet?",
    "Hvilke arbejdsopgaver har du bedst kunnet lide på GF2 eller i din VFU?",
    "Hvad vil du spørge en mester om, før du søger læreplads?"
  ]
};
