window.HYBORISK_T12_RULES = {
  "version": "0.49",
  "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf + skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
  "currencies": [
    {
      "key": "bit",
      "name": "Bit",
      "valueBits": 1,
      "use": "Småmynt og daglige kjøp."
    },
    {
      "key": "halvmark",
      "name": "Halvmark",
      "valueBits": 6,
      "use": "Praktisk halv mark-regning."
    },
    {
      "key": "mark",
      "name": "Mark",
      "valueBits": 12,
      "use": "Vanlig sølv- eller vektenhet."
    },
    {
      "key": "dobbeltmark",
      "name": "Dobbeltmark",
      "valueBits": 24,
      "use": "Praktisk prissteg."
    },
    {
      "key": "skokk",
      "name": "Skokk",
      "valueBits": 60,
      "use": "Verdifull betaling, våpen og bestikkelser."
    },
    {
      "key": "krone",
      "name": "Krone",
      "valueBits": 144,
      "use": "Formue, rustning, dyr og større handel."
    }
  ],
  "startCapital": {
    "description": "Alle rollepersoner starter med 1 krone + Rang mark + 6 bit. Vanlige klær, enkel pung og ett personlig minne er gratis. Alt annet kjøpes fra prislistene.",
    "base": [
      {
        "currencyKey": "krone",
        "count": 1
      },
      {
        "currencyKey": "bit",
        "count": 6
      }
    ],
    "perRank": {
      "currencyKey": "mark",
      "countPerRank": 1
    },
    "freeItems": [
      "Vanlige klær",
      "Enkel pung",
      "Ett personlig minne fra bakgrunnen"
    ],
    "normalSingleItemLimit": "1 krone",
    "notes": [
      "Forbudt, sjeldent eller magisk utstyr krever SL-godkjenning ved start.",
      "En startfigur kan normalt ikke kjøpe én enkelt gjenstand dyrere enn 1 krone uten SL-godkjenning.",
      "Ubrukte penger føres på rollearket."
    ],
    "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
  },
  "valuableTypes": [
    {
      "key": "juvel",
      "name": "Juvel",
      "defaultValueBits": 60
    },
    {
      "key": "gullbarre",
      "name": "Gullbarre",
      "defaultValueBits": 720
    },
    {
      "key": "solvbarre",
      "name": "Sølvbarre",
      "defaultValueBits": 144
    },
    {
      "key": "kunst",
      "name": "Kunst/verdisak",
      "defaultValueBits": 60
    }
  ],
  "attributes": [
    {
      "key": "stal",
      "name": "Stål",
      "summary": "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
    },
    {
      "key": "list",
      "name": "List",
      "summary": "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
    },
    {
      "key": "vilje",
      "name": "Vilje",
      "summary": "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
    },
    {
      "key": "rang",
      "name": "Rang",
      "summary": "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
    }
  ],
  "skills": [
    {
      "key": "strid",
      "name": "Strid",
      "attribute": "stal",
      "summary": "Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold."
    },
    {
      "key": "ferd",
      "name": "Ferd",
      "attribute": "stal",
      "summary": "Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
    },
    {
      "key": "jakt",
      "name": "Jakt",
      "attribute": "list",
      "summary": "Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering."
    },
    {
      "key": "tyveri",
      "name": "Tyveri",
      "attribute": "list",
      "summary": "Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
    },
    {
      "key": "handverk",
      "name": "Håndverk",
      "attribute": "vilje",
      "summary": "Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid."
    },
    {
      "key": "mysterier",
      "name": "Mysterier",
      "attribute": "vilje",
      "summary": "Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
    },
    {
      "key": "skikk",
      "name": "Skikk",
      "attribute": "rang",
      "summary": "Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning."
    },
    {
      "key": "laere",
      "name": "Lære",
      "attribute": "rang",
      "summary": "Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
    }
  ],
  "traits": [
    {
      "id": "jernhud",
      "name": "Jernhud",
      "group": "Stål",
      "description": "Én gang per kamp kan du flytte 1 Blod-skade til Pust uten rustning.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "skjoldmester",
      "name": "Skjoldmester",
      "group": "Stål",
      "description": "Én gang per scene kan du Blokkere med skjold uten å betale reaksjonsprisen på 1 Pust.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "seiglivet",
      "name": "Seiglivet",
      "group": "Stål",
      "description": "Første gang du faller til 0 Blod i en økt, får du handle på din neste time før du går ned. Mer Blod-skade feller deg straks.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "berserkergang",
      "name": "Berserkergang",
      "group": "Stål",
      "description": "Første gang per kamp du tar Blod-skade i nærkamp, kan ditt neste nærkampangrep mot skadevolderen være Lett. Frem til da kan du ikke Dukke unna.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "knuser",
      "name": "Knuser",
      "group": "Stål",
      "description": "Ved et kritisk treff med et våpen som har Hogg eller Knusende, kan du bruke våpentaggens kritiske effekt og samtidig gjøre målet Utsatt.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "urokkelig-grep",
      "name": "Urokkelig grep",
      "group": "Stål",
      "description": "Forsøk på å avvæpne, skyve eller rive deg ned er Vanskelige dersom du står støtt og ikke er overrasket.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "krigersk-pust",
      "name": "Krigersk pust",
      "group": "Stål",
      "description": "Én gang per omgang, når du feller en fiende eller får en fiende til å flykte, gjenvinn 1 Pust.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "stormloper",
      "name": "Stormløper",
      "group": "Stål",
      "description": "Første Stål + Ferd-prøve i en scene for å bryte gjennom, storme frem eller nå en fiende gjennom kaos er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "kattemyk",
      "name": "Kattemyk",
      "group": "List",
      "description": "Vanlige fall, balanse og høyde gjør ikke alene en Ferd-prøve Vanskelig.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "skyggeskritt",
      "name": "Skyggeskritt",
      "group": "List",
      "description": "Første forsøk i en scene på å snike deg, skjule deg eller forsvinne i mørket er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "rask-hand",
      "name": "Rask hånd",
      "group": "List",
      "description": "Én gang per omgang kan du trekke, slippe, skjule eller gripe en liten gjenstand uten handling.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "oyemal",
      "name": "Øyemål",
      "group": "List",
      "description": "Første Jakt-prøve i en scene for å oppdage bakhold, spor, skjulte vakter eller farlig terreng er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "felleblikk",
      "name": "Felleblikk",
      "group": "List",
      "description": "Vanlig feil når du undersøker en felle, lås eller mekanisme utløser ikke faren straks; kritisk feil gjør det.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "bakholdsblikk",
      "name": "Bakholdsblikk",
      "group": "List",
      "description": "Hvis du oppdager en fiende før kampen starter, er ditt første angrep eller din første manøver mot den fienden Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "rottegang",
      "name": "Rottegang",
      "group": "List",
      "description": "Trange passasjer, takbjelker, ruiner, kloakk og smale hyller gjør ikke alene Ferd eller Tyveri Vanskelig.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "skattevett",
      "name": "Skattevett",
      "group": "List",
      "description": "Én gang per ruin, gravkammer eller skattekammer kan du spørre hva som virker mest verdifullt, farlig eller mistenkelig.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "urokkelig-sinn",
      "name": "Urokkelig sinn",
      "group": "Vilje",
      "description": "Første Gru-kast i en scene er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "blodlege",
      "name": "Blodlege",
      "group": "Vilje",
      "description": "Ved vellykket stabilisering med Håndverk og passende utstyr får pasienten 1 Blod. Pasienten kan handle igjen fra sin neste initiativtime, men er fortsatt Nede. Dette kan gjøres én gang hver gang pasienten faller til 0 Blod.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "giftkjenner",
      "name": "Giftkjenner",
      "group": "Vilje",
      "description": "Første Håndverk-prøve i en scene for å identifisere, behandle eller fremstille gift eller motgift er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "blod-mot-morket",
      "name": "Blod mot mørket",
      "group": "Vilje",
      "description": "Én gang per økt, når du får kritisk feil på et Gru-kast, kan du miste 1 Blod. Velg da Instinkt eller Skygge i stedet for å rammes av begge. Blodstapet kan ikke flyttes til Pust eller hindres.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "ritualist",
      "name": "Ritualist",
      "group": "Vilje",
      "description": "Når du leder en rite, fyller vanlig suksess 1 ekstra felt på riteklokken. Kritisk feil rammer deg først.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "smertebiter",
      "name": "Smertebiter",
      "group": "Vilje",
      "description": "Én gang per scene kan du ignorere Nede, Utsatt eller en smertebasert hindring for én handling.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "steinro",
      "name": "Steinro",
      "group": "Vilje",
      "description": "Første gang du tar Blod-skade mens du holder en Besvergelse samlet, slipper du å betale 1 Pust for å beholde den.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "fryktet-navn",
      "name": "Fryktet navn",
      "group": "Rang",
      "description": "Første forsøk på å skremme vanlige motstandere i en scene er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "krigsrop",
      "name": "Krigsrop",
      "group": "Rang",
      "description": "Når du feller en fiende, kan én nær alliert gjenvinne 1 Pust.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "hovdingens-rost",
      "name": "Høvdingens røst",
      "group": "Rang",
      "description": "Når du bruker Rang + Skikk for å samle mot, kan en vanlig suksess påvirke opptil to personer blant deg selv og nærstående allierte.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "handelstunge",
      "name": "Handelstunge",
      "group": "Rang",
      "description": "Første Skikk-prøve i en scene for handel, lønn, bestikkelse eller forhandling om pris er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "gjestfrihet",
      "name": "Gjestfrihet",
      "group": "Rang",
      "description": "Der dine klær, språk eller rykte gir mening, kan du alltid finne enkel ly, mat eller et navn å spørre etter uten kast.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "hofftegn",
      "name": "Hofftegn",
      "group": "Rang",
      "description": "Sosiale hindre som bare skyldes rang, etikette eller adgang er aldri Umulige for deg; på det verste er de Vanskelige.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "edsbunden",
      "name": "Edsbunden",
      "group": "Rang",
      "description": "Når du velger en farligere vei for å holde en ed, beskytte et bånd eller følge ære, gjenvinn 1 Pust. Maks én gang per scene.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "kongelig-mine",
      "name": "Kongelig mine",
      "group": "Rang",
      "description": "Når du gir ordre til usikre soldater, tjenere eller håndlangere, må de ha en tydelig grunn for å nekte. Eventuelt Skikk-kast er Lett.",
      "special": false,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "slangedreper",
      "name": "Slangedreper",
      "group": "Kraftig",
      "description": "Første gang i en scene du treffer en enorm slange, et reptil eller slangeting, får angrepet +1 Vold. Gru gjelder fortsatt.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "havulv",
      "name": "Havulv",
      "group": "Kraftig",
      "description": "Dårlig vær, sjøgang og våte dekk gjør ikke alene Ferd-prøver Vanskelige.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "lotusherdet",
      "name": "Lotusherdet",
      "group": "Kraftig",
      "description": "Første gift-, røyk- eller lotusfare i en økt er Lett å motstå.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "monsterblikk",
      "name": "Monsterblikk",
      "group": "Kraftig",
      "description": "Når du lykkes med Mysterier mot Gru, kan du alltid stille ett spørsmål om vesenets svakhet, også ved suksess i Vilje-feltene.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "kongeblod",
      "name": "Kongeblod",
      "group": "Kraftig",
      "description": "Én gang per eventyr kan du kreve audiens, trygg passasje eller midlertidig beskyttelse fra noen som respekterer ætt eller tittel.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "jernvilje",
      "name": "Jernvilje",
      "group": "Kraftig",
      "description": "Når Skygge ville nå Skyggegrensen, får du en siste scene med full kontroll før mørket tar deg.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "skjebnemerket",
      "name": "Skjebnemerket",
      "group": "Kraftig",
      "description": "Én gang per kampanje kan du behandle et Umulig kast som Vanskelig. Hvis kastet feiler, blir konsekvensen legendarisk alvorlig.",
      "special": true,
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    }
  ],
  "secrets": [
    {
      "id": "lotusdrommen",
      "name": "Lotusdrømmen",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "En sovende person svarer på et spørsmål i bilder.",
      "brudd": "Personen våkner med et minne som ikke er sitt eget.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "gravens-stemme",
      "name": "Gravens stemme",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Still et lik ett spørsmål. Svaret kommer som bilde, navn eller tegn.",
      "brudd": "Den døde stiller et krav tilbake.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "askeskrift",
      "name": "Askeskrift",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Skjult, brent eller visket tekst blir synlig et øyeblikk.",
      "brudd": "Teksten endres og nevner trollmannen.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "blodets-retning",
      "name": "Blodets retning",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "En dråpe blod peker mot sin eier, slekt eller kilde.",
      "brudd": "Blodet peker også tilbake.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "hule-oret",
      "name": "Hule øret",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Du hører gjennom dør, stein, jord eller kistelokk i noen åndedrag.",
      "brudd": "Noe på den andre siden hører deg.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "ormens-hvisken",
      "name": "Ormens hvisken",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Du kan stille én slange eller giftig småskapning et enkelt spørsmål.",
      "brudd": "Den krever varme, blod eller et løfte.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "sandens-varsel",
      "name": "Sandens varsel",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Sand, støv eller aske viser ferske spor, skjult passasje eller nær fare.",
      "brudd": "Sporene leder også noe mot deg.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "tredje-skygge",
      "name": "Tredje skygge",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Du ser om en person, ting eller dør er forbannet, besatt eller umenneskelig.",
      "brudd": "Det du ser, ser deg.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "voktertegnet",
      "name": "Voktertegnet",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Merk en dør, grav eller gjenstand; du vet om noen bryter merket før soloppgang.",
      "brudd": "Merket varsler også den som bryter det.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "sarseglet",
      "name": "Sårseglet",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "En blødning stanser til scenen er over, eller stabilisering blir Lett.",
      "brudd": "Såret åpner seg; pasienten mister 1 Blod.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "maskens-sanne-ansikt",
      "name": "Maskens sanne ansikt",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Du ser et glimt av sann form bak maske, forkledning, besettelse eller trolldom.",
      "brudd": "Ansiktet ser ditt sanne begjær.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "knokkelvarsel",
      "name": "Knokkelvarsel",
      "category": "Tegn",
      "cost": "1 Pust",
      "timing": "straks",
      "description": "Kast bein, tenner eller småstein; spillederen sier om neste vei varsler blod, mørke eller løgn.",
      "brudd": "Varselet er sant, men peker mot den farligste tolkningen.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "den-svarte-vinden",
      "name": "Den svarte vinden",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Slukker vanlige flammer og fyller området med støv, aske eller sand; syn gjennom området er Vanskelig.",
      "brudd": "Vinden hvisker trollmannens navn til alle i mørket.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "gravhanden",
      "name": "Gravhånden",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Død jord, røtter eller likhender griper ett mål og gjør det Fastholdt.",
      "brudd": "Hånden griper feil mål, eller slipper ikke etterpå.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "jernslangen",
      "name": "Jernslangen",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Tau, lenke, rem eller kjede vrir seg og binder, trekker eller låser.",
      "brudd": "Den binder eieren eller nærmeste allierte.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "slangens-hud",
      "name": "Slangens hud",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Når Besvergelsen utløses, får du Vern 2 resten av scenen. Har du rustning, bruker du den høyeste Vern-verdien; de legges ikke sammen. Skjold virker som vanlig.",
      "brudd": "Huden sprekker; mist 1 Pust eller få et synlig slangemerke.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "ormens-gave",
      "name": "Ormens gave",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Ett våpen, bitt eller kyss blir giftig; neste treff påfører Gift Styrke 2 mot Blod.",
      "brudd": "Giften lekker inn i bæreren.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "speilets-logn",
      "name": "Speilets løgn",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Et villig mål bærer en annens ansikt resten av scenen; speil og stille vann kan avsløre sannheten.",
      "brudd": "Speilet beholder det falske ansiktet.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "den-dode-kongens-rost",
      "name": "Den døde kongens røst",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Ett menneskelig mål som frykter rang, ed eller forbannelse stanser, nøler eller kneler.",
      "brudd": "Målet hører i stedet trollmannens sanne frykt.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "nattens-slor",
      "name": "Nattens slør",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Et lite område dekkes av unaturlig skygge; skudd og leting gjennom sløret er Vanskelig.",
      "brudd": "Noe annet kan se klart gjennom sløret.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "bloddukkens-trad",
      "name": "Bloddukkens tråd",
      "category": "Besvergelse",
      "cost": "3 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Med blod, hår eller negl kan du tvinge ett mål til ett kort rykk, ord eller blikk.",
      "brudd": "Tråden binder også trollmannens hånd.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "idolets-oye",
      "name": "Idolets øye",
      "category": "Besvergelse",
      "cost": "2 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Et idol, en maske eller en statue peker ut den som lyver, skjuler blodskyld eller bærer forbannelse.",
      "brudd": "Idolet krever at løgnen straffes.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "stjernegudens-siste-dr-m",
      "name": "Stjernegudens siste drøm",
      "category": "Besvergelse",
      "cost": "3 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "En fremmed relikvie viser ett mål en umenneskelig sannhet; målet møter Gru 2 eller blir Utsatt.",
      "brudd": "Trollmannen ser også sin egen endelige skjebne og får 1 Skygge.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "den-torre-torsten",
      "name": "Den tørre tørsten",
      "category": "Besvergelse",
      "cost": "3 Pust",
      "timing": "begynnelsen av neste aktivering",
      "description": "Ett mål eller en liten gruppe mister Pust lik 2 og kjenner ørken, alder og død i kroppen.",
      "brudd": "Trollmannen tørster etter blod eller vann til scenen slutter.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "navnet-som-binder",
      "name": "Navnet som binder",
      "category": "Rite",
      "cost": "Rite 12; sant navn og blod",
      "timing": "Rite 12",
      "description": "Bind en ånd, demon eller død skygge til et sted, menneske eller objekt.",
      "brudd": "Bindingen virker, men vesenet får et krav.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "de-tolv-segl",
      "name": "De tolv segl",
      "category": "Rite",
      "cost": "Rite 12; voks, jern og ed",
      "timing": "Rite 12",
      "description": "Forsegl en dør, grav, kiste eller portal mot vanlige inntrengere.",
      "brudd": "Noe blir forseglet på feil side.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "sand-som-husker",
      "name": "Sand som husker",
      "category": "Rite",
      "cost": "Rite 12; stedets støv eller aske",
      "timing": "Rite 12",
      "description": "Stedet viser én viktig hendelse som skjedde der.",
      "brudd": "Noen fra synet ser tilbake.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "den-dode-konges-rad",
      "name": "Den døde konges råd",
      "category": "Rite",
      "cost": "Rite 12; krone, bein eller navn",
      "timing": "Rite 12",
      "description": "Kall en gammel herskers skygge og still tre spørsmål.",
      "brudd": "Skyggen krever at ett råd følges.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "sjoens-lofte",
      "name": "Sjøens løfte",
      "category": "Rite",
      "cost": "Rite 12; salt, blod og tau",
      "timing": "Rite 12",
      "description": "Bind vind eller strøm til én reise.",
      "brudd": "Havet krever et navn før reisen slutter.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "acherons-speil",
      "name": "Mørkvannets speil",
      "category": "Rite",
      "cost": "Rite 24; sølv, mørkt vann og navn",
      "timing": "Rite 24",
      "description": "Se en navngitt person, gjenstand eller sal i et speil.",
      "brudd": "Den andre siden kan se tilbake.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "porten-under-manen",
      "name": "Porten under månen",
      "category": "Rite",
      "cost": "Rite 24; måneskinn, gravstøv og nøkkel",
      "timing": "Rite 24",
      "description": "Åpne en skjult vei gjennom ruin, fjell, grav eller glemt mur.",
      "brudd": "Veien åpner også for noe som husker den gamle stien.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "slangens-bryllup",
      "name": "Slangens bryllup",
      "category": "Rite",
      "cost": "Rite 24; gift og villig blod",
      "timing": "Rite 24",
      "description": "Gi et villig mål et slangetrekk: hud, blikk, tunge eller bitt.",
      "brudd": "Slangens vilje følger med.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "kongens-forbannelse",
      "name": "Kongens forbannelse",
      "category": "Rite",
      "cost": "Rite 24; navn, jord og brutt ed",
      "timing": "Rite 24",
      "description": "Legg en forbannelse over en hersker, høvding, slekt eller bannerfører.",
      "brudd": "Forbannelsen binder også trollmannen til slekten.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "idolets-appetitt",
      "name": "Idolets appetitt",
      "category": "Rite",
      "cost": "Rite 24; offer og relikvie",
      "timing": "Rite 24",
      "description": "Et idol avslører hvor en skatt, fiende eller hellig ting befinner seg.",
      "brudd": "Idolet krever mer før det tier.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "byens-pestdrom",
      "name": "Byens pestdrøm",
      "category": "Rite",
      "cost": "Rite 60; svart lotus og byens navn",
      "timing": "Rite 60",
      "description": "En leir, bydel eller festning hjemsøkes av feber, mareritt og varsler.",
      "brudd": "Drømmen følger én av deltakerne hjem.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    },
    {
      "id": "den-syvende-port",
      "name": "Den syvende port",
      "category": "Rite",
      "cost": "Rite 60; stjernerett tid og offer",
      "timing": "Rite 60",
      "description": "Åpne, stenge eller forsegle en vei til et sted utenfor menneskenes verden.",
      "brudd": "Noe rekker gjennom før porten lukkes.",
      "auditStatus": "verified",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    }
  ],
  "weaponTags": [
    {
      "key": "skjult",
      "name": "Skjult",
      "text": "Kan bæres uten å vekke vanlig oppmerksomhet."
    },
    {
      "key": "lang",
      "name": "Lang",
      "text": "Holder fiender på avstand og kan brukes fra andre rekke."
    },
    {
      "key": "kastbar",
      "name": "Kastbar",
      "text": "Kan angripes med på kort eller nær avstand før våpenet må hentes."
    },
    {
      "key": "skudd",
      "name": "Skudd",
      "text": "Kan brukes på avstand og har Ammunisjon 6."
    },
    {
      "key": "tung",
      "name": "Tung",
      "text": "Krever to hender og kan ikke kombineres med skjold."
    },
    {
      "key": "langsom",
      "name": "Langsom",
      "text": "Krever en handling for å lades etter bruk."
    },
    {
      "key": "fangende",
      "name": "Fangende",
      "text": "Kan gjøre målet Fastholdt eller trekke det til en nærliggende posisjon i stedet for å gjøre skade."
    },
    {
      "key": "rytter",
      "name": "Rytter",
      "text": "Gir +1 Vold ved et vellykket ridende stormløp."
    },
    {
      "key": "hogg",
      "name": "Hogg",
      "text": "Kritisk effekt kan bryte skjold, tau eller utsatt materiale."
    },
    {
      "key": "stikk",
      "name": "Stikk",
      "text": "Kritisk effekt kan ignorere all rustning mot treffet."
    },
    {
      "key": "knusende",
      "name": "Knusende",
      "text": "Kritisk effekt kan slå ned eller skade harde gjenstander."
    },
    {
      "key": "ublodig",
      "name": "Ublodig",
      "text": "Skaden går normalt til Pust; ved 0 Pust kan den gå til Blod."
    },
    {
      "key": "skj-rt",
      "name": "Skjørt",
      "text": "Våpenet brekker ved kritisk feil, og kan brekke når det blokkerer et hardt treff."
    }
  ],
  "gear": [
    {
      "id": "brod-grot-eller-enkel-gatetallerken",
      "name": "Brød, grøt eller enkel gatetallerken",
      "category": "Mat og proviant",
      "price": "1 bit",
      "load": 0,
      "note": "Ett enkelt måltid.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fersk-proviant-en-dag",
      "name": "Fersk proviant, én dag",
      "category": "Mat og proviant",
      "price": "3 bit",
      "load": 0,
      "note": "Kjøtt, fisk, ost, frukt eller grønnsaker. Forderves raskt.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "godt-maltid",
      "name": "Godt måltid",
      "category": "Mat og proviant",
      "price": "3 bit",
      "load": 0,
      "note": "Vertshusmat eller et godt privat måltid.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "importert-krydder",
      "name": "Importert krydder",
      "category": "Mat og proviant",
      "price": "1 skokk",
      "load": 0,
      "note": "Pepper, nellik, muskat eller lignende.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "krukke-olje-eller-smult",
      "name": "Krukke olje eller smult",
      "category": "Mat og proviant",
      "price": "3 bit",
      "load": 1,
      "note": "Matlaging, lampebruk eller enkel konservering.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sekk-mel-eller-korn-ca-30-pund",
      "name": "Sekk mel eller korn",
      "category": "Mat og proviant",
      "price": "2 mark",
      "load": 3,
      "note": "Råvare til omtrent et dusin enkle dagsrasjoner.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "seks-dagsrasjoner",
      "name": "Seks dagsrasjoner",
      "category": "Mat og proviant",
      "price": "6 bit",
      "load": 1,
      "note": "Salt, røkt eller tørket mat for én person i seks dager.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "saffran-sukker-eller-sjelden-smakstilsetning",
      "name": "Sjelden søtning eller krydder",
      "category": "Mat og proviant",
      "price": "1 krone+",
      "load": 0,
      "note": "Luksusvare for hoff og tempel.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "tungt-maltid-festporsjon",
      "name": "Tungt måltid eller festporsjon",
      "category": "Mat og proviant",
      "price": "6 bit",
      "load": 0,
      "note": "Rikelig kjøtt, vin og tilbehør.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vanlige-urter-og-krydder",
      "name": "Vanlige urter og krydder",
      "category": "Mat og proviant",
      "price": "3 bit",
      "load": 0,
      "note": "Seks mat- eller legebruk.",
      "auditStatus": "verified",
      "sourceTable": 5,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "amfora-med-vin",
      "name": "Amfora med vin",
      "category": "Drikke",
      "price": "1 skokk",
      "load": 2,
      "note": "Omtrent tolv serveringer; prisen varierer sterkt med kvalitet.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "eddik",
      "name": "Eddik",
      "category": "Drikke",
      "price": "1 bit",
      "load": 0,
      "note": "Mat, rens, konservering og enkelte håndverksbruk.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fin-vin",
      "name": "Fin vin",
      "category": "Drikke",
      "price": "1 mark",
      "load": 0,
      "note": "God årgang eller import.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "utmerket-parfymert-vin",
      "name": "Fremmed kryddervin",
      "category": "Drikke",
      "price": "2 mark+",
      "load": 0,
      "note": "Statusvare.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "mjod-eller-vanlig-vin",
      "name": "Mjød eller vanlig vin",
      "category": "Drikke",
      "price": "6 bit",
      "load": 0,
      "note": "Vanlig skjenk eller liten flaske.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vann-smaol-eller-fersk-sider",
      "name": "Vann, småøl eller fersk most",
      "category": "Drikke",
      "price": "1 bit",
      "load": 0,
      "note": "Én kanne eller skjenk.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ol-ale-eller-bitter",
      "name": "Øl, ale eller bitter",
      "category": "Drikke",
      "price": "3 bit",
      "load": 0,
      "note": "Vanlig skjenk.",
      "auditStatus": "verified",
      "sourceTable": 6,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bibliotektilgang",
      "name": "Adgang til arkiv",
      "category": "Tjenester",
      "price": "1 mark per dag",
      "load": 0,
      "note": "Krever normalt Rang, institusjon eller kontakt.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-alvorlig-bestikkelse",
      "name": "Alvorlig bestikkelse",
      "category": "Tjenester",
      "price": "1 skokk eller mer",
      "load": 0,
      "note": "Får en embetsmann, offiser eller dommer til å se en annen vei.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "barberer",
      "name": "Barberer",
      "category": "Tjenester",
      "price": "3 bit",
      "load": 0,
      "note": "Hår, skjegg, enkel årelating eller tannarbeid.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-brod-ol-eller-enkel-gatetallerken",
      "name": "Brød, øl eller enkel gatetallerken",
      "category": "Tjenester",
      "price": "1 bit",
      "load": 0,
      "note": "Raskeste måltid i by eller leir.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-baerer-eller-ufaglaert-arbeider",
      "name": "Bærer eller ufaglært arbeider",
      "category": "Tjenester",
      "price": "3 bit per dag",
      "load": 0,
      "note": "Dagslønn; bærer inntil 6 Last i tillegg til eget utstyr.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "god-losji",
      "name": "God losji",
      "category": "Tjenester",
      "price": "2 mark",
      "load": 0,
      "note": "Privat rom, vask og bedre mat.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-guide-handverker-eller-leiesoldat",
      "name": "Guide, håndverker eller leiesoldat",
      "category": "Tjenester",
      "price": "1 mark per dag",
      "load": 0,
      "note": "Dagslønn for faglært hjelp; se følge-reglene i 10.3.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "jordmor",
      "name": "Jordmor",
      "category": "Tjenester",
      "price": "1 mark per besøk",
      "load": 0,
      "note": "Håndverk-prøve ved fare.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lege",
      "name": "Lege",
      "category": "Tjenester",
      "price": "2 mark per besøk",
      "load": 0,
      "note": "Undersøkelse og enkel behandling; medisiner i tillegg.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-lege-skriver-eller-tolk",
      "name": "Skriver eller tolk",
      "category": "Tjenester",
      "price": "2 mark per dag eller oppdrag",
      "load": 0,
      "note": "Dagslønn for lærd hjelp; materialer i tillegg.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "gravferd",
      "name": "Likvake og enkel gravferd",
      "category": "Tjenester",
      "price": "1 skokk",
      "load": 0,
      "note": "Prest, bål eller grav; å la falne ligge kan koste rykte eller utløse et Gru-kast dersom de døde ikke får ro.",
      "auditStatus": "ny",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "juridisk-bistand",
      "name": "Lovkyndig hjelp",
      "category": "Tjenester",
      "price": "2 mark per fremmøte",
      "load": 0,
      "note": "Vanlig sak; bestikkelser kommer i tillegg.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "laerd-vismann",
      "name": "Lærd rådgiver",
      "category": "Tjenester",
      "price": "2 mark per enkelt emne",
      "load": 0,
      "note": "Svar krever tid og tilgang til relevant kunnskap.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-mindre-bestikkelse",
      "name": "Mindre bestikkelse",
      "category": "Tjenester",
      "price": "1–2 mark",
      "load": 0,
      "note": "Åpner en port, en kø eller en munn.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "maltid-og-vanlig-seng",
      "name": "Måltid og vanlig seng",
      "category": "Tjenester",
      "price": "6 bit",
      "load": 0,
      "note": "Vanlig vertshusstandard.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "offentlig-bad",
      "name": "Offentlig bad",
      "category": "Tjenester",
      "price": "3 bit",
      "load": 0,
      "note": "Felles bad uten kjønnsdeling i mange byer.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "orakelbesok",
      "name": "Orakelbesøk",
      "category": "Tjenester",
      "price": "1 skokk+",
      "load": 0,
      "note": "Svaret er sant, men kommer som tegn eller gåte.",
      "auditStatus": "ny",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-passasje-pa-vanlig-skip",
      "name": "Passasje på vanlig skip",
      "category": "Tjenester",
      "price": "1 mark per reisedag",
      "load": 0,
      "note": "Dekksplass og enkel kost; lugar koster det dobbelte.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "privat-bad",
      "name": "Privat bad",
      "category": "Tjenester",
      "price": "1 mark",
      "load": 0,
      "note": "Eget rom, oppvarmet vann og hjelp.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "privat-rom",
      "name": "Privat rom",
      "category": "Tjenester",
      "price": "1 mark",
      "load": 0,
      "note": "Låsbar dør og egen seng.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "seng-i-fellesrom",
      "name": "Seng i fellesrom",
      "category": "Tjenester",
      "price": "3 bit",
      "load": 0,
      "note": "Trygg, enkel overnatting.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "sexarbeider-selskap",
      "name": "Sexarbeider eller selskap",
      "category": "Tjenester",
      "price": "3 bit per time",
      "load": 0,
      "note": "Pris og trygghet varierer med sted og status.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "skriver",
      "name": "Skriver",
      "category": "Tjenester",
      "price": "1 mark per enkel side",
      "load": 0,
      "note": "Kopierer eller formulerer enkel tekst.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stallplass-og-for",
      "name": "Stallplass og fôr",
      "category": "Tjenester",
      "price": "3 bit per dag",
      "load": 0,
      "note": "For ett vanlig ridedyr.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "herold-utroper",
      "name": "Utroper",
      "category": "Tjenester",
      "price": "1 mark per time",
      "load": 0,
      "note": "Én offentlig beskjed.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "v08-vakt-sjomann-eller-roer",
      "name": "Vakt, sjømann eller roer",
      "category": "Tjenester",
      "price": "6 bit per dag",
      "load": 0,
      "note": "Dagslønn; slåss bare hvis lønn og moral holder.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "vask-og-reparasjon-av-klaer",
      "name": "Vask og reparasjon av klær",
      "category": "Tjenester",
      "price": "3 bit",
      "load": 0,
      "note": "Vanlig bekledning.",
      "auditStatus": "verified",
      "sourceTable": 7,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "brynestein",
      "name": "Brynestein og våpenolje",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Vedlikehold av egg og ringer; forsømt utstyr kan få Skjørt over tid.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "feltseng-av-laer-og-tre",
      "name": "Feltseng av lær og tre",
      "category": "Reise- og leirutstyr",
      "price": "1 skokk",
      "load": 2,
      "note": "Komfortabel, men klumpete.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "firemannstelt-av-hud-eller-lerret",
      "name": "Firemannstelt av hud eller lerret",
      "category": "Reise- og leirutstyr",
      "price": "1 skokk",
      "load": 4,
      "note": "Gruppeutstyr; kan bæres fordelt.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fiskefelle",
      "name": "Fiskefelle",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Arbeider uten tilsyn når den er riktig satt.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fiskesnore-og-kroker",
      "name": "Fiskesnøre og kroker",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Gjør fiske med Jakt mulig.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "flint-og-stal",
      "name": "Flint og stål",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Tenner ild under normale forhold.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hengekoye",
      "name": "Hengekøye",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Trygg hvile over fukt, skadedyr eller ujevnt underlag.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ildbue",
      "name": "Ildbue",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 1,
      "note": "Gjør opptenning uten metall mulig; krever tid.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-jernlenke",
      "name": "Jernlenke",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Tolv favner.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-kappe-og-soveteppe",
      "name": "Kappe og soveteppe",
      "category": "Reise- og leirutstyr",
      "price": "6 bit",
      "load": 1,
      "note": "Vanlig utendørs hvile.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kullbekken",
      "name": "Kullbekken",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Varmer telt uten åpen ild; kull kommer i tillegg.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-lenker-eller-handjern",
      "name": "Lenker eller håndjern",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Fastholder en person.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lett-teppe",
      "name": "Lett teppe",
      "category": "Reise- og leirutstyr",
      "price": "6 bit",
      "load": 1,
      "note": "Vanlig utendørs hvile.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lette-sovepelser",
      "name": "Lette sovepelser",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "God beskyttelse mot kulde.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lite-fiskegarn",
      "name": "Lite fiskegarn",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Fanger mat over tid; kan også brukes som Fangende nett.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lite-tomannstelt",
      "name": "Lite tomannstelt",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Gjør trygg hvile mulig i vanlig dårlig vær.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "liten-feltflaske",
      "name": "Liten feltflaske",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Én dags vann i mildt klima.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lodd-og-line",
      "name": "Lodd og line",
      "category": "Reise- og leirutstyr",
      "price": "6 bit",
      "load": 1,
      "note": "Dybdemåling fra båt; tolv favner line.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laer-eller-trebotte",
      "name": "Lær- eller trebøtte",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Størrelse fra hånd- til brønnbøtte.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laersekk-eller-liten-ryggsekk",
      "name": "Lærsekk eller liten ryggsekk",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Holder løst utstyr samlet; gir ikke ekstra Lastkapasitet.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-las-og-nokkel",
      "name": "Lås og nøkkel",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Vanlig sikkerhet.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "myggnett",
      "name": "Myggnett av gas",
      "category": "Reise- og leirutstyr",
      "price": "6 bit",
      "load": 0,
      "note": "Trygg søvn i sump og elveland.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "oljelampe-seks-fyllinger",
      "name": "Oljelampe, seks fyllinger",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Stabilt lys; en fylling varer omtrent en natt.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "brynjesett",
      "name": "Reparasjonssett for brynje",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Ringer, nagler og tang; seks feltreparasjoner per fylling.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "seks-fakler",
      "name": "Seks fakler",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 1,
      "note": "Seks perioder med lys.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "seks-talglys",
      "name": "Seks talglys",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Seks korte perioder med svakt lys.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "signalroyk",
      "name": "Signalrøykkrukke",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Tykk farget røyk synlig på lang avstand; én bruk.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "snarer",
      "name": "Snarer, seks",
      "category": "Reise- og leirutstyr",
      "price": "6 bit",
      "load": 0,
      "note": "Fanger småvilt over natten; Jakt-prøve når de settes.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "snosko",
      "name": "Snøsko, par",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Ferd i dyp snø uten Vanskelig.",
      "auditStatus": "ny",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-spade-eller-hakke",
      "name": "Spade eller hakke",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 2,
      "note": "Graver og ruiner.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-ryggsekk",
      "name": "Stor ryggsekk",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Kan slippes uten handling når fiksjonen tillater det.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stort-fiskegarn",
      "name": "Stort fiskegarn",
      "category": "Reise- og leirutstyr",
      "price": "1 skokk",
      "load": 2,
      "note": "Krever flere personer eller båt.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stort-vannskinn-fem-gallon",
      "name": "Stort vannskinn",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 3,
      "note": "Leir- eller dyrelast.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tinderboks",
      "name": "Tinderboks",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Seks sikre opptenninger i tørt vær.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-tolv-favner-tau",
      "name": "Tolv favner tau",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Klatring, binding og redning.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tunge-sovepelser",
      "name": "Tunge sovepelser",
      "category": "Reise- og leirutstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Svært varm, men tung og volumøs.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tungt-teppe",
      "name": "Tungt teppe",
      "category": "Reise- og leirutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Tåler kaldere og våtere netter.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-vannskinn",
      "name": "Vannskinn",
      "category": "Reise- og leirutstyr",
      "price": "3 bit",
      "load": 1,
      "note": "Én dags reserve i varmt klima.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "attemannstelt",
      "name": "Åttemannstelt",
      "category": "Reise- og leirutstyr",
      "price": "1 krone",
      "load": 6,
      "note": "Leiraktivum; krever pakkdyr eller flere bærere.",
      "auditStatus": "verified",
      "sourceTable": 9,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "glassbeholder",
      "name": "Glassbeholder",
      "category": "Beholdere og lagring",
      "price": "4 x keramikkpris",
      "load": 0,
      "note": "Skjør; viser innholdet og tåler syre.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "jernbeslatt-kiste",
      "name": "Jernbeslått kiste",
      "category": "Beholdere og lagring",
      "price": "+1 prisnivå",
      "load": 1,
      "note": "Tyngre, mer brannsikker og vanskeligere å bryte.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tonne-hundre-gallon",
      "name": "Kjempetønne",
      "category": "Beholdere og lagring",
      "price": "1 krone",
      "load": 0,
      "note": "Kapasitet 60 Last; krever vogn eller kran.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "liten-kiste-tre-og-laer",
      "name": "Liten kiste, tre og lær",
      "category": "Beholdere og lagring",
      "price": "2 mark",
      "load": 1,
      "note": "Kapasitet 6 Last.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "liten-krukke-flaske-eller-vial",
      "name": "Liten krukke, flaske eller vial",
      "category": "Beholdere og lagring",
      "price": "1 bit",
      "load": 0,
      "note": "Væske, salve, krydder eller reagens.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tonne-tolv-gallon",
      "name": "Liten tønne",
      "category": "Beholdere og lagring",
      "price": "1 mark",
      "load": 1,
      "note": "Kapasitet 6 Last. Lekker hvis den er grov eller uttørket.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "las-til-kiste",
      "name": "Lås til kiste",
      "category": "Beholdere og lagring",
      "price": "1-5 mark",
      "load": 0,
      "note": "Enkel, vanlig eller komplisert; se Tyveri-utstyr.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "middels-kiste-tre-og-laer",
      "name": "Middels kiste, tre og lær",
      "category": "Beholdere og lagring",
      "price": "1 skokk",
      "load": 2,
      "note": "Kapasitet 12 Last.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tonne-tjuefem-gallon",
      "name": "Middels tønne",
      "category": "Beholdere og lagring",
      "price": "2 mark",
      "load": 2,
      "note": "Kapasitet 12 Last.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "amfora-tolv-gallon",
      "name": "Stor amfora",
      "category": "Beholdere og lagring",
      "price": "2 mark",
      "load": 3,
      "note": "Rommer omtrent seks Last væske; laget for skip eller lager.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "stor-kiste-tre-og-laer",
      "name": "Stor kiste, tre og lær",
      "category": "Beholdere og lagring",
      "price": "1 krone",
      "load": 3,
      "note": "Kapasitet 24 Last.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-krukke-eller-flaske",
      "name": "Stor krukke eller flaske",
      "category": "Beholdere og lagring",
      "price": "3 bit",
      "load": 1,
      "note": "Omtrent én gallon.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "keramikkrukke-fem-gallon",
      "name": "Stor leirkrukke",
      "category": "Beholdere og lagring",
      "price": "6 bit",
      "load": 1,
      "note": "Skjør; kritisk feil under transport kan knuse den.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tonne-femti-gallon",
      "name": "Stor tønne",
      "category": "Beholdere og lagring",
      "price": "1 skokk",
      "load": 3,
      "note": "Kapasitet 24 Last.",
      "auditStatus": "verified",
      "sourceTable": 10,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsevekter",
      "name": "Bronsevekter og balanse",
      "category": "Diverse utstyr",
      "price": "1 skokk",
      "load": 1,
      "note": "Brukes til metall, krydder, medisin og presis handel.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "handspeil-i-metall",
      "name": "Håndspeil i metall",
      "category": "Diverse utstyr",
      "price": "2 mark",
      "load": 0,
      "note": "Pleie, signal og titt rundt hjørner.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kart-over-kjent-verden",
      "name": "Kart over kjent verden",
      "category": "Diverse utstyr",
      "price": "2 kroner+",
      "load": 0,
      "note": "Prestisje, propaganda og kunnskap.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kontinentkart",
      "name": "Kontinentkart",
      "category": "Diverse utstyr",
      "price": "1 krone",
      "load": 0,
      "note": "Ofte feilaktig i kantene.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "lite-flagg",
      "name": "Lite flagg",
      "category": "Diverse utstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Signal, fraksjon og identitet.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lokalkart",
      "name": "Lokalkart",
      "category": "Diverse utstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Gjør vanlig orientering mulig i området.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laerkartmappe",
      "name": "Lærkartmappe",
      "category": "Diverse utstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Beskytter kart og brev.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsespeil",
      "name": "Polert bronsespeil",
      "category": "Diverse utstyr",
      "price": "1 skokk",
      "load": 0,
      "note": "Dyrt speil av polert metall; mer robust enn glass.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "regionkart",
      "name": "Regionkart",
      "category": "Diverse utstyr",
      "price": "2 mark",
      "load": 0,
      "note": "Kvaliteten varierer med kartmakeren.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "rikskart",
      "name": "Rikskart",
      "category": "Diverse utstyr",
      "price": "1 skokk",
      "load": 0,
      "note": "Finnes hos hoff, hær eller kjøpmannsgilde.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "spaserstokk",
      "name": "Spaserstokk",
      "category": "Diverse utstyr",
      "price": "3 bit",
      "load": 1,
      "note": "Kan brukes som improvisert Vold 1, Ublodig.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stellborste-og-kam",
      "name": "Stellbørste og kam",
      "category": "Diverse utstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Personlig eller dyrestell.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stort-flagg",
      "name": "Stort flagg",
      "category": "Diverse utstyr",
      "price": "1 krone",
      "load": 2,
      "note": "Leir, skip eller avdeling.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stort-metallspeil",
      "name": "Stort metallspeil",
      "category": "Diverse utstyr",
      "price": "1 krone",
      "load": 0,
      "note": "Hushold eller tempel.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stylter",
      "name": "Stylter",
      "category": "Diverse utstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Vading, arbeid og opptreden; balanse kan bli Vanskelig.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tifots-stang",
      "name": "Tifots stang",
      "category": "Diverse utstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Tester gulv, feller, dybde og avstand uten å risikere hender.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "to-klare-ravterninger",
      "name": "To klare ravterninger",
      "category": "Diverse utstyr",
      "price": "2 mark",
      "load": 0,
      "note": "Statusvare.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "to-laddede-terninger",
      "name": "To laddede terninger",
      "category": "Diverse utstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Tyveri eller Skikk kan avsløre dem.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "to-vanlige-terninger",
      "name": "To vanlige terninger",
      "category": "Diverse utstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Spill og gambling.",
      "auditStatus": "verified",
      "sourceTable": 11,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "blokk-og-talje",
      "name": "Blokk og talje",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 3,
      "note": "Gjør svært tunge løft mulig for en gruppe.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bor-navar-eller-handdrill",
      "name": "Bor, navar eller hånddrill",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Gjør presis boring mulig.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "brekkjern",
      "name": "Brekkjern",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Bedre effekt mot dører, kister og fastsittende deler.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsebor",
      "name": "Bronsebor",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 0,
      "note": "Håndbor eller buebor med bronseegg.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsemeisel",
      "name": "Bronsemeisel",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 0,
      "note": "For myk stein, tre, bein og fint arbeid.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsepinsett",
      "name": "Bronsepinsett og småtenger",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 0,
      "note": "Fint håndverks- og legeutstyr.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsesag",
      "name": "Bronsesag",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 1,
      "note": "Dyrt verktøy for tømmer, bein og presisjonsarbeid.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "borste-og-karde",
      "name": "Børste og karde",
      "category": "Felt- og håndverksverktøy",
      "price": "3 bit",
      "load": 0,
      "note": "Rens, ullarbeid og forberedelse av fiber.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "filsett",
      "name": "Filsett",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Små, middels og stor fil.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hakke",
      "name": "Hakke",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 2,
      "note": "Gruver, hard jord og ruiner.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hakke-og-spade-som-sett",
      "name": "Hakke og spade som sett",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 3,
      "note": "Gruppeutstyr for utgravning.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hakke-lja-eller-sigd",
      "name": "Hakke, ljå eller sigd",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Jordbruk; improvisert Vold 2 ved kamp.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hammer-og-kiler",
      "name": "Hammer og kiler",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Stein, dører, sikring og reparasjon.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hoygaffel",
      "name": "Høygaffel",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 2,
      "note": "Improvisert Vold 2, Lang, Stikk.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "handoks-vedoks",
      "name": "Håndøks / vedøks",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Verktøy; som våpen bruker håndøkslinjen.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernfil",
      "name": "Jernfil",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 0,
      "note": "For låser, beslag, våpenvedlikehold og fint metallarbeid.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernhakke",
      "name": "Jernhakke",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Hard jord, røtter, stein og enkel gruvedrift.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernkile-hammer",
      "name": "Jernkiler og håndslegge",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Splitter tømmer, steinblokker og dører.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "jernlenke-tolv-favner",
      "name": "Jernlenke, tolv favner",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 2,
      "note": "Fastholding, porter og last.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernljaa",
      "name": "Jernljå",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Slå gress, siv og fôr; kan improviseres som Vold 2, Lang.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernplogskjaer",
      "name": "Jernplogskjær",
      "category": "Felt- og håndverksverktøy",
      "price": "2 kroner",
      "load": 2,
      "note": "Gjør tyngre jord mulig å dyrke; reservedel til plog.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "jernsag",
      "name": "Jernsag",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Trearbeid og bein.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernsigden",
      "name": "Jernsigden",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 0,
      "note": "Kornhøsting og skjæring av småvekster.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernspade",
      "name": "Jernspade",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Mer holdbar enn tre- eller bronsebeslått spade.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "jernspiker-ti",
      "name": "Jernspiker, ti",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Forsterkning, klatring eller barrikade.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kiler-ti",
      "name": "Kiler, ti",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Tre, stein og sikring.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "krok-og-knutetau",
      "name": "Krok og knutetau",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Gjør vanskelige bestigninger mulige.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tolvfots-stige",
      "name": "Lang stige",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 3,
      "note": "Gjør en høyde tilgjengelig; svært uhåndterlig.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lett-tau-tolv-favner",
      "name": "Lett tau, tolv favner",
      "category": "Felt- og håndverksverktøy",
      "price": "6 bit",
      "load": 1,
      "note": "Binding og enkel klatring.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "liten-talje-2-1",
      "name": "Liten talje, 2:1",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Dobler praktisk løftekraft ved godt feste.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laerbotter",
      "name": "Lærbøtter, seks",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 2,
      "note": "Brannkjede eller lensing.",
      "auditStatus": "ny",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "maling-eller-hvitkalk-en-gallon",
      "name": "Maling eller hvitkalk, én gallon",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Seks store flater eller mange merker.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "meiselsett",
      "name": "Meiselsett",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Velg tre, kaldjern eller mur/stein.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "malekjede-22-yards",
      "name": "Målekjede",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 2,
      "note": "Omtrent tjue favner; oppmåling av tomt, grav og befestning.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "palisadepaler",
      "name": "Palisadepåler, tolv",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 3,
      "note": "Spissede påler; leirvern reises på én vakt med Håndverk.",
      "auditStatus": "ny",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-plog-bronseskjaer",
      "name": "Plog med bronseskjær",
      "category": "Felt- og håndverksverktøy",
      "price": "1 krone",
      "load": 4,
      "note": "Tidlig plog for okser; vanligvis ikke båret på eventyr.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "rambukkstokk",
      "name": "Rambukkstokk med håndtak",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 4,
      "note": "Fire personer; Knusende mot dører og porter.",
      "auditStatus": "ny",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-shaduf",
      "name": "Shaduf vannløfter",
      "category": "Felt- og håndverksverktøy",
      "price": "2 kroner",
      "load": 8,
      "note": "Motvektet vannløfter for irrigasjon; fast anlegg, ikke reiseutstyr.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "skipstrosse-tolv-favner",
      "name": "Skipstrosse, tolv favner",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 3,
      "note": "Skip, store laster og beleiring.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "smedhammer",
      "name": "Smedhammer",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Kan brukes som improvisert Vold 2, Knusende.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "snekkerens-vinkel",
      "name": "Snekkerens vinkel",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Nøyaktig måling og rett arbeid.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "spade",
      "name": "Spade",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 2,
      "note": "Graving, voller og ruiner.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "standardtau-tolv-favner",
      "name": "Standardtau, tolv favner",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Klatring, binding og redning.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-talje-5-1",
      "name": "Stor talje, 5:1",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 2,
      "note": "Flytter tunge laster; krever feste og tid.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stalsag",
      "name": "Stålsag",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 1,
      "note": "Raskere og mer holdbar enn jernsag.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "syl-og-laernaler",
      "name": "Syl og lærnåler",
      "category": "Felt- og håndverksverktøy",
      "price": "3 bit",
      "load": 0,
      "note": "Lær, seil, seletøy og reparasjon.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tang-og-tenger",
      "name": "Tang og tenger",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 1,
      "note": "Smiing, varme gjenstander og mekanikk.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "trelime-en-krukke",
      "name": "Trelime, én krukke",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 0,
      "note": "Seks reparasjoner.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "trillebar",
      "name": "Trillebår",
      "category": "Felt- og håndverksverktøy",
      "price": "1 skokk",
      "load": 2,
      "note": "Kapasitet 6 Last på jevnt underlag.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tungt-tau-trosser",
      "name": "Tungt tau / trosser",
      "category": "Felt- og håndverksverktøy",
      "price": "2 mark",
      "load": 2,
      "note": "Last, rigg og dyr.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tverroks",
      "name": "Tverrøks",
      "category": "Felt- og håndverksverktøy",
      "price": "1 mark",
      "load": 1,
      "note": "Tømring og grov forming av tre.",
      "auditStatus": "verified",
      "sourceTable": 12,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-alkymisk-ild",
      "name": "Alkymisk ild",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 skokk",
      "load": 0,
      "note": "Kastbar. Ved treff gjør den Vold 3 og antenner målet. Fra neste omgang virker en ildfare: Styrke 2, Rammer Blod, hver omgang til slukket.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "v08-bandasjer-og-urter-seks",
      "name": "Bandasjer og urter, seks",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 mark",
      "load": 1,
      "note": "Etterfyller legeveske.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-beskyttelsesamulett",
      "name": "Beskyttelsesamulett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 skokk",
      "load": 0,
      "note": "Knus den for å forhindre 1 Skygge.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "v08-forkledningssett",
      "name": "Forkledningssett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 1,
      "note": "Seks større forkledninger.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-handverkersett",
      "name": "Håndverkersett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 skokk",
      "load": 2,
      "note": "Velg smed, tømrer, murer eller annen disiplin.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-jakt-og-fiskesett",
      "name": "Jakt- og fiskesett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 mark",
      "load": 1,
      "note": "Feller, slakting og matsanking.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-klatreutstyr",
      "name": "Klatreutstyr",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 1,
      "note": "Kroker, plugger, remmer og tau.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-motgift-en-dose",
      "name": "Motgift, én dose",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 0,
      "note": "Må passe den aktuelle giften.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "v08-navigatorsett",
      "name": "Navigatørsett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 skokk",
      "load": 1,
      "note": "Kart, loddsnor og stjernevinkel.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-ritualsett",
      "name": "Ritualsett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 skokk",
      "load": 1,
      "note": "Røkelse, kritt, skåler og seks reagensbruk.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-roykkrukke",
      "name": "Røykkrukke",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 0,
      "note": "Skaper dekning i et lite område.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-skriver-og-laerdsett",
      "name": "Skriver- og lærdsett",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 1,
      "note": "Blekk, papyrus, voks og måleredskap.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-svart-lotus-en-dose",
      "name": "Svart lotus, én dose",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "1 krone+",
      "load": 0,
      "note": "Rus, gift og portal til mareritt; ulovlig og dødelig.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Forbudt"
    },
    {
      "id": "v08-tyveverktoy",
      "name": "Tyveverktøy",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 1,
      "note": "Låser, små feller og mekanismer.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "v08-vanlig-gift-en-dose",
      "name": "Vanlig gift, én dose",
      "category": "Spesialistverktøy og forbruksvarer",
      "price": "2 mark",
      "load": 0,
      "note": "Virkning bestemmes av gifttypen.",
      "auditStatus": "verified",
      "sourceTable": 13,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Forbudt"
    },
    {
      "id": "baerbar-belg",
      "name": "Bærbar belg",
      "category": "Verkstedaktivum",
      "price": "1 skokk",
      "load": 3,
      "note": "Gjør feltsmiing mulig med passende esse.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "baerbar-esse",
      "name": "Bærbar esse",
      "category": "Verkstedaktivum",
      "price": "3 kroner",
      "load": 0,
      "note": "Kan fraktes på vogn; 12-felts oppsetting.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "dreiebenk",
      "name": "Dreiebenk",
      "category": "Verkstedaktivum",
      "price": "2 kroner",
      "load": 0,
      "note": "Tre, bein og mykt metall.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "former-for-metallstop",
      "name": "Former for metallstøp",
      "category": "Verkstedaktivum",
      "price": "1 mark-1 krone",
      "load": 0,
      "note": "Pris etter størrelse og kompleksitet.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lett-ambolt",
      "name": "Lett ambolt",
      "category": "Verkstedaktivum",
      "price": "2 kroner",
      "load": 0,
      "note": "Verkstedaktivum; kan flyttes med vogn.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "liten-vevstol",
      "name": "Liten vevstol",
      "category": "Verkstedaktivum",
      "price": "1 krone",
      "load": 0,
      "note": "Hushold eller lite verksted.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "pottemakerhjul",
      "name": "Pottemakerhjul",
      "category": "Verkstedaktivum",
      "price": "1 skokk",
      "load": 0,
      "note": "Keramikk og beholdere.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "slipestein",
      "name": "Slipestein",
      "category": "Verkstedaktivum",
      "price": "1 krone",
      "load": 0,
      "note": "Vedlikeholder metallverktøy og våpen.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "spindel",
      "name": "Spindel",
      "category": "Verkstedaktivum",
      "price": "3 bit",
      "load": 0,
      "note": "Tråd og fiber.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "standardambolt",
      "name": "Standardambolt",
      "category": "Verkstedaktivum",
      "price": "5 kroner",
      "load": 0,
      "note": "Full smie; krever fast plass.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "standardesse",
      "name": "Standardesse",
      "category": "Verkstedaktivum",
      "price": "6 kroner",
      "load": 0,
      "note": "Fast smie og skorstein.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stor-belg",
      "name": "Stor belg",
      "category": "Verkstedaktivum",
      "price": "1 krone",
      "load": 0,
      "note": "Fast verkstedutstyr.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stor-vevstol",
      "name": "Stor vevstol",
      "category": "Verkstedaktivum",
      "price": "2 kroner",
      "load": 0,
      "note": "Produksjonsaktivum; krever rom og operatør.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "tung-ambolt",
      "name": "Tung ambolt",
      "category": "Verkstedaktivum",
      "price": "3 kroner",
      "load": 0,
      "note": "Verkstedaktivum.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lt-vannmolle",
      "name": "Vannmølle",
      "category": "Verkstedaktivum",
      "price": "60 kroner+",
      "load": 0,
      "note": "Fast anlegg for maling av korn; krever vannløp og vedlikehold.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "vindespill",
      "name": "Vindespill",
      "category": "Verkstedaktivum",
      "price": "2 kroner",
      "load": 0,
      "note": "Flytter last, port eller anker.",
      "auditStatus": "verified",
      "sourceTable": 14,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "bly-ti-pund",
      "name": "Bly, ti pund",
      "category": "Råmaterialer",
      "price": "2 mark",
      "load": 2,
      "note": "Lodd, beslag og alkymi.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bronse-ti-pund",
      "name": "Bronse, ti pund",
      "category": "Råmaterialer",
      "price": "1 skokk",
      "load": 2,
      "note": "Kvalitetsmetall og statussymbol.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "gull-fem-pund",
      "name": "Gull, fem pund",
      "category": "Råmaterialer",
      "price": "12 kroner+",
      "load": 1,
      "note": "Formue; omsettes i storby eller skattkammer.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "jern-ti-pund",
      "name": "Jern, ti pund",
      "category": "Råmaterialer",
      "price": "1 mark",
      "load": 2,
      "note": "Vanlig råvare til verktøy og våpen.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernnagler",
      "name": "Jernnagler, hundre",
      "category": "Råmaterialer",
      "price": "1 mark",
      "load": 1,
      "note": "Bygg, skip, vogner, beslag og reparasjoner.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "jerntrad-ti-fot",
      "name": "Jerntråd, ti fot",
      "category": "Råmaterialer",
      "price": "1 mark",
      "load": 0,
      "note": "Feller, reparasjon og mekanikk.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kobber-ti-pund",
      "name": "Kobber, ti pund",
      "category": "Råmaterialer",
      "price": "2 mark",
      "load": 2,
      "note": "Kar, beslag og legering.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "solv-fem-pund",
      "name": "Sølv, fem pund",
      "category": "Råmaterialer",
      "price": "1 krone",
      "load": 1,
      "note": "Mynt, smykke og okkult materiale.",
      "auditStatus": "verified",
      "sourceTable": 15,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "and",
      "name": "And",
      "category": "Dyr og buskap",
      "price": "6 bit",
      "load": 0,
      "note": "Egg og kjøtt. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "okse-bull",
      "name": "Avlsokse",
      "category": "Dyr og buskap",
      "price": "3 kroner",
      "load": 0,
      "note": "Verdifullt avls- eller offerdyr. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "esel-pakkdyr",
      "name": "Esel eller pakkdyr",
      "category": "Dyr og buskap",
      "price": "1 krone",
      "load": 0,
      "note": "Ikke egnet i kamp. Kapasitet: 12 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "12 Last"
    },
    {
      "id": "geit",
      "name": "Geit",
      "category": "Dyr og buskap",
      "price": "2 mark",
      "load": 0,
      "note": "Melk, kjøtt og robusthet. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "gris",
      "name": "Gris",
      "category": "Dyr og buskap",
      "price": "1 skokk",
      "load": 0,
      "note": "Matdyr. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "gas",
      "name": "Gås",
      "category": "Dyr og buskap",
      "price": "1 mark",
      "load": 0,
      "note": "Vakthold, fjær og kjøtt. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "hone",
      "name": "Høne",
      "category": "Dyr og buskap",
      "price": "3 bit",
      "load": 0,
      "note": "Egg og kjøtt. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "kalv",
      "name": "Kalv",
      "category": "Dyr og buskap",
      "price": "1 krone",
      "load": 0,
      "note": "Ungdyr. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "kapplopskamel",
      "name": "Kappløpskamel",
      "category": "Dyr og buskap",
      "price": "5 kroner",
      "load": 0,
      "note": "Avlet for fart. Kapasitet: Rytter + 6 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "Sjelden",
      "capacityText": "Rytter + 6 Last"
    },
    {
      "id": "ku",
      "name": "Ku",
      "category": "Dyr og buskap",
      "price": "2 kroner",
      "load": 0,
      "note": "Melk, kjøtt og avl. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lam",
      "name": "Lam",
      "category": "Dyr og buskap",
      "price": "2 mark",
      "load": 0,
      "note": "Ungdyr. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lett-krigshest",
      "name": "Lett krigshest",
      "category": "Dyr og buskap",
      "price": "5 kroner",
      "load": 0,
      "note": "Trenet for stormløp. Kapasitet: Rytter + 6 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "Rytter + 6 Last"
    },
    {
      "id": "lett-ridehest",
      "name": "Lett ridehest",
      "category": "Dyr og buskap",
      "price": "2 kroner",
      "load": 0,
      "note": "Kan skremmes i kamp. Kapasitet: Rytter + 6 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "Rytter + 6 Last"
    },
    {
      "id": "middels-ridehest",
      "name": "Middels ridehest",
      "category": "Dyr og buskap",
      "price": "3 kroner",
      "load": 0,
      "note": "Bedre utholdenhet og last. Kapasitet: Rytter + 8 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "Rytter + 8 Last"
    },
    {
      "id": "muldyr",
      "name": "Muldyr",
      "category": "Dyr og buskap",
      "price": "2 kroner",
      "load": 0,
      "note": "Pålitelig i ulendt terreng. Kapasitet: 12 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "12 Last"
    },
    {
      "id": "okse",
      "name": "Okse",
      "category": "Dyr og buskap",
      "price": "3 kroner",
      "load": 0,
      "note": "Sakte, svært sterk. Kapasitet: 18 Last / trekk.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "18 Last / trekk"
    },
    {
      "id": "pattegris",
      "name": "Pattegris",
      "category": "Dyr og buskap",
      "price": "2 mark",
      "load": 0,
      "note": "Festmat eller avl. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "ponni",
      "name": "Ponni",
      "category": "Dyr og buskap",
      "price": "1 krone",
      "load": 0,
      "note": "Mindre rytter eller lett last. Kapasitet: Rytter + 4 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "Rytter + 4 Last"
    },
    {
      "id": "ridekamel",
      "name": "Ridekamel",
      "category": "Dyr og buskap",
      "price": "2 kroner",
      "load": 0,
      "note": "Egnet i ørken. Kapasitet: Rytter + 12 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "Rytter + 12 Last"
    },
    {
      "id": "sau-fin-ull",
      "name": "Sau, fin ull",
      "category": "Dyr og buskap",
      "price": "1 krone",
      "load": 0,
      "note": "Verdifull avl.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "By"
    },
    {
      "id": "sau-grov-ull",
      "name": "Sau, grov ull",
      "category": "Dyr og buskap",
      "price": "1 skokk",
      "load": 0,
      "note": "Ull, melk og kjøtt. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stor-krigshest",
      "name": "Stor krigshest",
      "category": "Dyr og buskap",
      "price": "8 kroner",
      "load": 0,
      "note": "Elitedyr. Kapasitet: Rytter + 8 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "Sjelden",
      "capacityText": "Rytter + 8 Last"
    },
    {
      "id": "svane",
      "name": "Svane",
      "category": "Dyr og buskap",
      "price": "1 skokk",
      "load": 0,
      "note": "Luksus- og statusdyr. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "trekk-kamel",
      "name": "Trekk-kamel",
      "category": "Dyr og buskap",
      "price": "2 kroner",
      "load": 0,
      "note": "Trekk- eller pakkdyr. Kapasitet: 18 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "18 Last"
    },
    {
      "id": "trenet-elefant",
      "name": "Trenet elefant",
      "category": "Dyr og buskap",
      "price": "12 kroner",
      "load": 0,
      "note": "Stor skapning med flere Blodringer. Kapasitet: 24 Last + fører.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "Sjelden",
      "capacityText": "24 Last + fører"
    },
    {
      "id": "tung-ridehest",
      "name": "Tung ridehest",
      "category": "Dyr og buskap",
      "price": "4 kroner",
      "load": 0,
      "note": "Langsommere, sterk og kostbar. Kapasitet: Rytter + 10 Last.",
      "auditStatus": "verified",
      "sourceTable": 16,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "Rytter + 10 Last"
    },
    {
      "id": "bissel-og-hodelag",
      "name": "Bissel og hodelag",
      "category": "Seletøy og dyreutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Nødvendig for sikker ridning.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "howdah",
      "name": "Elefantsete (howdah)",
      "category": "Seletøy og dyreutstyr",
      "price": "2 kroner",
      "load": 0,
      "note": "Plattform for tre personer på elefant.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "Sjelden"
    },
    {
      "id": "fire-krigshestsko",
      "name": "Fire krigshestsko",
      "category": "Seletøy og dyreutstyr",
      "price": "6 bit",
      "load": 0,
      "note": "Kraftigere beslag.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fire-vanlige-hestesko",
      "name": "Fire vanlige hestesko",
      "category": "Seletøy og dyreutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Reduserer problemer på hard vei.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-jernbissel",
      "name": "Jernbissel",
      "category": "Seletøy og dyreutstyr",
      "price": "2 mark",
      "load": 0,
      "note": "Bedre kontroll på ride- eller trekkdyr.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-kamelpakksal",
      "name": "Kamelpakksal",
      "category": "Seletøy og dyreutstyr",
      "price": "1 skokk",
      "load": 1,
      "note": "Pakk- eller ridesal for ørkenhandel.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kjorepisk",
      "name": "Kjørepisk",
      "category": "Seletøy og dyreutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Vogn- og spannkontroll.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "krigssal",
      "name": "Krigssal",
      "category": "Seletøy og dyreutstyr",
      "price": "1 krone",
      "load": 2,
      "note": "Holder rytteren under stormløp og vold.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "middels-salvesker",
      "name": "Middels salvesker",
      "category": "Seletøy og dyreutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Kapasitet 4 Last.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "okseak",
      "name": "Okseåk",
      "category": "Seletøy og dyreutstyr",
      "price": "2 mark",
      "load": 3,
      "note": "For ett oksespann.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "pakkesal",
      "name": "Pakkesal",
      "category": "Seletøy og dyreutstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Lar et dyr bruke full oppgitt Lastkapasitet.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ridepisk",
      "name": "Ridepisk",
      "category": "Seletøy og dyreutstyr",
      "price": "6 bit",
      "load": 0,
      "note": "Status og kontroll; ikke et effektivt våpen.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ridesal",
      "name": "Ridesal",
      "category": "Seletøy og dyreutstyr",
      "price": "1 skokk",
      "load": 2,
      "note": "Vanlig ridning og lange reiser.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "salteppe",
      "name": "Salteppe",
      "category": "Seletøy og dyreutstyr",
      "price": "6 bit",
      "load": 1,
      "note": "Beskytter dyr og sal.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sma-salvesker",
      "name": "Små salvesker",
      "category": "Seletøy og dyreutstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Kapasitet 2 Last.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "store-salvesker",
      "name": "Store salvesker",
      "category": "Seletøy og dyreutstyr",
      "price": "1 skokk",
      "load": 1,
      "note": "Kapasitet 6 Last.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "trekksele",
      "name": "Trekksele",
      "category": "Seletøy og dyreutstyr",
      "price": "1 krone",
      "load": 3,
      "note": "Vogn, plog eller tung last.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-ak-plogsele",
      "name": "Åk og plogsele",
      "category": "Seletøy og dyreutstyr",
      "price": "2 mark",
      "load": 2,
      "note": "Lar okser eller trekkdyr dra plog eller tung vogn.",
      "auditStatus": "verified",
      "sourceTable": 17,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bat-ca-20-fot",
      "name": "Båt",
      "category": "Kjøretøy og båter",
      "price": "5 kroner",
      "load": 0,
      "note": "Kyst og rolig hav. Kapasitet: 60 Last / 8 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "60 Last / 8 personer"
    },
    {
      "id": "dekket-slede",
      "name": "Dekket slede",
      "category": "Kjøretøy og båter",
      "price": "2 kroner",
      "load": 0,
      "note": "Krever trekkdyr. Kapasitet: 24 Last.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "24 Last"
    },
    {
      "id": "lt-firehjuls-vogn",
      "name": "Firehjuls lastvogn",
      "category": "Kjøretøy og båter",
      "price": "8 kroner",
      "load": 0,
      "note": "Tung vogn for handelsvarer eller leirfølge.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "handelsskip",
      "name": "Handelsskip",
      "category": "Kjøretøy og båter",
      "price": "60 kroner+",
      "load": 0,
      "note": "Større aktivum; bruker delklokker i kamp og krever mannskap og vedlikehold.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "By"
    },
    {
      "id": "hundekjerre",
      "name": "Hundekjerre",
      "category": "Kjøretøy og båter",
      "price": "1 krone",
      "load": 0,
      "note": "Rask og lett; krever trent hund. Kapasitet: 1 person + 6 Last.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "1 person + 6 Last"
    },
    {
      "id": "hundeslede",
      "name": "Hundeslede",
      "category": "Kjøretøy og båter",
      "price": "2 kroner",
      "load": 0,
      "note": "Snø og is; krever hundespann. Kapasitet: 24 Last.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "24 Last"
    },
    {
      "id": "kano",
      "name": "Kano",
      "category": "Kjøretøy og båter",
      "price": "2 kroner",
      "load": 0,
      "note": "Elv og kyst. Kapasitet: 24 Last.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "24 Last"
    },
    {
      "id": "kjerre",
      "name": "Kjerre",
      "category": "Kjøretøy og båter",
      "price": "2 kroner",
      "load": 0,
      "note": "Krever trekkdyr. Kapasitet: 24 Last.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "24 Last"
    },
    {
      "id": "lt-klinkbygd-bat",
      "name": "Klinkbygd båt",
      "category": "Kjøretøy og båter",
      "price": "12 kroner",
      "load": 0,
      "note": "Plankebåt med klinkede bord; robust kyst- og elvefartøy.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "langbat-ca-30-fot",
      "name": "Langbåt",
      "category": "Kjøretøy og båter",
      "price": "12 kroner",
      "load": 0,
      "note": "Bruker delklokker i kamp. Kapasitet: 60 Last / 16 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "60 Last / 16 personer"
    },
    {
      "id": "lt-lett-stridsvogn",
      "name": "Lett stridsvogn",
      "category": "Kjøretøy og båter",
      "price": "12 kroner",
      "load": 0,
      "note": "Rask tohjulet vogn for kamp, jakt og status; krever trente hester.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "liten-bat-ca-10-fot",
      "name": "Liten båt",
      "category": "Kjøretøy og båter",
      "price": "2 kroner",
      "load": 0,
      "note": "Elv og kyst. Kapasitet: 24 Last / 4 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "24 Last / 4 personer"
    },
    {
      "id": "liten-vogn-to-hester",
      "name": "Liten vogn, to hester",
      "category": "Kjøretøy og båter",
      "price": "4 kroner",
      "load": 0,
      "note": "Reise- og handelsvogn. Kapasitet: 36 Last + 2 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "36 Last + 2 personer"
    },
    {
      "id": "lukket-baerestol",
      "name": "Lukket bærestol",
      "category": "Kjøretøy og båter",
      "price": "3 kroner",
      "load": 0,
      "note": "Krever bærere eller trekkdyr. Kapasitet: 2 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "2 personer"
    },
    {
      "id": "mast-og-seil",
      "name": "Mast og seil",
      "category": "Kjøretøy og båter",
      "price": "1 krone",
      "load": 0,
      "note": "Oppgradering til egnet båt. Kapasitet: -.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "ponnivogn",
      "name": "Ponnivogn",
      "category": "Kjøretøy og båter",
      "price": "2 kroner",
      "load": 0,
      "note": "Lett vogn. Kapasitet: 2 personer + 12 Last.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "2 personer + 12 Last"
    },
    {
      "id": "lt-sivbat",
      "name": "Sivbåt eller buntflåte",
      "category": "Kjøretøy og båter",
      "price": "2 mark",
      "load": 0,
      "note": "Enkel elvebåt av siv eller buntet plantemateriale.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "coracle",
      "name": "Skinnbåt",
      "category": "Kjøretøy og båter",
      "price": "1 krone",
      "load": 0,
      "note": "Lett, kortreist båt. Kapasitet: 12 Last / 3 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "12 Last / 3 personer"
    },
    {
      "id": "stridsvogn",
      "name": "Stridsvogn",
      "category": "Kjøretøy og båter",
      "price": "5 kroner",
      "load": 0,
      "note": "Rask på egnet underlag. Kapasitet: 12 Last + 2 personer.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "12 Last + 2 personer"
    },
    {
      "id": "are-eller-padleare",
      "name": "Åre eller padleåre",
      "category": "Kjøretøy og båter",
      "price": "1 mark",
      "load": 0,
      "note": "Drift og styring. Kapasitet: 2.",
      "auditStatus": "verified",
      "sourceTable": 18,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "capacityText": "2"
    },
    {
      "id": "arkansk-bok",
      "name": "Arkansk bok",
      "category": "Skriverutstyr og bøker",
      "price": "5 kroner+",
      "load": 2,
      "note": "Ofte forbudt; kan lære en Hemmelighet.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "balanse-og-vekter",
      "name": "Balanse og vekter",
      "category": "Skriverutstyr og bøker",
      "price": "2 mark",
      "load": 1,
      "note": "Mynter, alkymi og små handelsvarer.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bokbinderlim-og-omslag",
      "name": "Bokbinderlim og omslag",
      "category": "Skriverutstyr og bøker",
      "price": "1 mark",
      "load": 1,
      "note": "Seks reparasjoner eller én enkel bok.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "baerbart-skriversett",
      "name": "Bærbart skriversett",
      "category": "Skriverutstyr og bøker",
      "price": "1 skokk",
      "load": 1,
      "note": "Blekk, penner, voks, linjal og seks forbruk.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "farget-blekk",
      "name": "Farget blekk",
      "category": "Skriverutstyr og bøker",
      "price": "1 mark",
      "load": 0,
      "note": "Kart, rubrikker og illuminasjon.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "gullblad-ett-ark",
      "name": "Gullblad, ett ark",
      "category": "Skriverutstyr og bøker",
      "price": "1 skokk",
      "load": 0,
      "note": "Illuminasjon, kult og luksus.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "horn-eller-tinnblekkhus",
      "name": "Horn- eller tinnblekkhus",
      "category": "Skriverutstyr og bøker",
      "price": "6 bit",
      "load": 0,
      "note": "Robust beholder.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kritt-ti-stykker",
      "name": "Kritt, ti stykker",
      "category": "Skriverutstyr og bøker",
      "price": "1 bit",
      "load": 0,
      "note": "Merking, undervisning og riter.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-leirtavler-bunt",
      "name": "Leirtavler, bunt",
      "category": "Skriverutstyr og bøker",
      "price": "3 bit",
      "load": 1,
      "note": "Rå eller tørkede tavler til regnskap, brev og avtaler.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laerd-bok",
      "name": "Lærd bok",
      "category": "Skriverutstyr og bøker",
      "price": "2 kroner+",
      "load": 2,
      "note": "Historie, lov, medisin eller matematikk.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "papyrusrull",
      "name": "Papyrusrull",
      "category": "Skriverutstyr og bøker",
      "price": "1 krone+",
      "load": 1,
      "note": "Importvare; innholdet bestemmer sluttprisen.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "pergamentark",
      "name": "Pergamentark",
      "category": "Skriverutstyr og bøker",
      "price": "6 bit",
      "load": 0,
      "note": "Ett stort ark.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "pergamentrull",
      "name": "Pergamentrull",
      "category": "Skriverutstyr og bøker",
      "price": "1 krone+",
      "load": 1,
      "note": "Innhold bestemmer sluttpris.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "personlig-segl-bronse",
      "name": "Personlig segl, bronse",
      "category": "Skriverutstyr og bøker",
      "price": "2 mark",
      "load": 0,
      "note": "Identitet og myndighet.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "personlig-segl-gull",
      "name": "Personlig segl, gull",
      "category": "Skriverutstyr og bøker",
      "price": "5 kroner",
      "load": 0,
      "note": "Fyrstelig eller tempelverdi.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "personlig-segl-solv",
      "name": "Personlig segl, sølv",
      "category": "Skriverutstyr og bøker",
      "price": "1 krone",
      "load": 0,
      "note": "Høy status.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "regnebrett-og-jetonger",
      "name": "Regnebrett og jetonger",
      "category": "Skriverutstyr og bøker",
      "price": "1 mark",
      "load": 1,
      "note": "Regnskap, spill og handel.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "religios-bok",
      "name": "Religiøs bok",
      "category": "Skriverutstyr og bøker",
      "price": "1 krone+",
      "load": 2,
      "note": "Ofte institusjonseid.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "skifertavle-og-griffel",
      "name": "Skifertavle og griffel",
      "category": "Skriverutstyr og bøker",
      "price": "1 mark",
      "load": 1,
      "note": "Robust, gjenbrukbar tekstflate.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "svart-blekk",
      "name": "Svart blekk",
      "category": "Skriverutstyr og bøker",
      "price": "3 bit",
      "load": 0,
      "note": "Seks større tekster.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-sylindersegl",
      "name": "Sylindersegl",
      "category": "Skriverutstyr og bøker",
      "price": "1 skokk",
      "load": 0,
      "note": "Rulles i leire for eierskap, lager og kontrakter.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "solvblekkhus",
      "name": "Sølvblekkhus",
      "category": "Skriverutstyr og bøker",
      "price": "1 skokk",
      "load": 0,
      "note": "Statusvare.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vellumark",
      "name": "Vellumark",
      "category": "Skriverutstyr og bøker",
      "price": "1 mark",
      "load": 0,
      "note": "Finere og mer holdbart.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vokstavle-og-stylus",
      "name": "Vokstavle og stylus",
      "category": "Skriverutstyr og bøker",
      "price": "2 mark",
      "load": 0,
      "note": "Kan slettes og gjenbrukes.",
      "auditStatus": "verified",
      "sourceTable": 19,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "alkymi-og-giftsett",
      "name": "Alkymi- og giftsett",
      "category": "Alkymi og gift",
      "price": "1 skokk",
      "load": 2,
      "note": "Kjente blandinger, identifikasjon og seks reagensbruk.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "glassbeger",
      "name": "Glassbeger",
      "category": "Alkymi og gift",
      "price": "2 mark",
      "load": 0,
      "note": "Måling og oppvarming; knuses lett.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "konsentrert-syre-halv-pint",
      "name": "Konsentrert syre, liten flaske",
      "category": "Alkymi og gift",
      "price": "10 kroner",
      "load": 0,
      "note": "Syrefare: Styrke 2, Rammer Blod, Tid straks, Varighet én gang; kan etse ubeskyttede gjenstander.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "liten-bronsebrenner",
      "name": "Liten bronsebrenner",
      "category": "Alkymi og gift",
      "price": "1 skokk",
      "load": 1,
      "note": "Som over; status og korrosjonsbestandighet.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "liten-jernbrenner",
      "name": "Liten jernbrenner",
      "category": "Alkymi og gift",
      "price": "2 mark",
      "load": 1,
      "note": "Varme, røkelse og små blandinger.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "morter-og-stoter",
      "name": "Morter og støter",
      "category": "Alkymi og gift",
      "price": "1 mark",
      "load": 1,
      "note": "Medisin, krydder, gift og mineraler.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "seks-glassvialer",
      "name": "Seks glassvialer",
      "category": "Alkymi og gift",
      "price": "1 skokk",
      "load": 0,
      "note": "Knuses lett; tåler syre og alkymi bedre enn keramikk.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "seks-keramikkvialer",
      "name": "Seks keramikkvialer",
      "category": "Alkymi og gift",
      "price": "1 mark",
      "load": 0,
      "note": "Små væsker og prøver.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sterk-syre-halv-pint",
      "name": "Sterk syre, liten flaske",
      "category": "Alkymi og gift",
      "price": "3 kroner",
      "load": 0,
      "note": "Syrefare: Styrke 1, Rammer Blod, Tid straks, Varighet én gang; farlig å frakte.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "stor-bronsebrenner",
      "name": "Stor bronsebrenner",
      "category": "Alkymi og gift",
      "price": "2 kroner",
      "load": 2,
      "note": "Kult- eller laboratorieaktivum.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-jernbrenner",
      "name": "Stor jernbrenner",
      "category": "Alkymi og gift",
      "price": "1 krone",
      "load": 3,
      "note": "Fast laboratorium eller tempel.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "styrkedrikk",
      "name": "Styrkedrikk",
      "category": "Alkymi og gift",
      "price": "1 skokk",
      "load": 0,
      "note": "Gjenvinn inntil 3 Pust straks, én gang per scene; drikken tapper 1 Blod.",
      "auditStatus": "ny",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "svak-syre-halv-pint",
      "name": "Svak syre, liten flaske",
      "category": "Alkymi og gift",
      "price": "1 krone",
      "load": 0,
      "note": "Etser organisk materiale eller mykt metall over en 12-klokke.",
      "auditStatus": "verified",
      "sourceTable": 20,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "alterduk-enkel",
      "name": "Alterduk, enkel",
      "category": "Kultutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Tempel eller rite.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "alterduk-ornate",
      "name": "Alterduk, ornate",
      "category": "Kultutstyr",
      "price": "1 krone",
      "load": 1,
      "note": "Status; ofte bestillingsvare.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "aspergill-bronse",
      "name": "Aspergill, bronse",
      "category": "Kultutstyr",
      "price": "2 mark",
      "load": 1,
      "note": "Rituell stenkning.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "aspergill-gull",
      "name": "Aspergill, gull",
      "category": "Kultutstyr",
      "price": "12 kroner",
      "load": 1,
      "note": "Fyrstelig kultgjenstand.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "aspergill-solv",
      "name": "Aspergill, sølv",
      "category": "Kultutstyr",
      "price": "2 kroner",
      "load": 1,
      "note": "Høy kultstatus.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "blodskal",
      "name": "Blodskål",
      "category": "Kultutstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Bronse eller leire; samler offerblod til riter.",
      "auditStatus": "ny",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bonnekjede",
      "name": "Bønnekjede",
      "category": "Kultutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Rituell eller personlig gjenstand.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "forbannelsestavle",
      "name": "Forbannelsestavle av bly",
      "category": "Kultutstyr",
      "price": "2 mark",
      "load": 0,
      "note": "Risses med navn og senkes i brønn eller grav; fyller riteklokker, ikke Vold.",
      "auditStatus": "ny",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "gravrokelse",
      "name": "Gravrøkelse, seks bruk",
      "category": "Kultutstyr",
      "price": "6 bit",
      "load": 0,
      "note": "Roer sørgende og skjuler liklukt.",
      "auditStatus": "ny",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hellig-ring-embetsring",
      "name": "Hellig ring / embetsring",
      "category": "Kultutstyr",
      "price": "5 kroner+",
      "load": 0,
      "note": "Autoritet og symbolverdi.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hellig-symbol",
      "name": "Hellig symbol",
      "category": "Kultutstyr",
      "price": "3 bit-1 krone",
      "load": 0,
      "note": "Pris etter materiale og status.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kalk-enkel",
      "name": "Kalk, enkel",
      "category": "Kultutstyr",
      "price": "1 mark",
      "load": 1,
      "note": "Rituell drikk eller offer.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kalk-ornate",
      "name": "Kalk, ornate",
      "category": "Kultutstyr",
      "price": "1 krone",
      "load": 1,
      "note": "Statusvare.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "offerkniv",
      "name": "Offerkniv",
      "category": "Kultutstyr",
      "price": "1 skokk",
      "load": 0,
      "note": "Rituelt blad (Vold 2, Stikk). Vanlig bruk kan krenke kulten.",
      "auditStatus": "ny",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "relikvieskrin",
      "name": "Relikvieskrin",
      "category": "Kultutstyr",
      "price": "5 kroner",
      "load": 2,
      "note": "For hellige levninger.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "renselsessalt",
      "name": "Renselsessalt, seks bruk",
      "category": "Kultutstyr",
      "price": "3 bit",
      "load": 0,
      "note": "Strøs i ring; gjør Samle mot Lett på forbannet sted.",
      "auditStatus": "ny",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "rokelse-seks-bruk",
      "name": "Røkelse, seks bruk",
      "category": "Kultutstyr",
      "price": "1 mark",
      "load": 0,
      "note": "Etterfyller ritualsett.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "rokelseskar",
      "name": "Røkelseskar",
      "category": "Kultutstyr",
      "price": "1 skokk",
      "load": 1,
      "note": "Riter og kult.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "slokkeklokke",
      "name": "Slokkeklokke",
      "category": "Kultutstyr",
      "price": "6 bit",
      "load": 0,
      "note": "Lys og røkelse.",
      "auditStatus": "verified",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "votivfigur",
      "name": "Votivfigur",
      "category": "Kultutstyr",
      "price": "3 bit+",
      "load": 0,
      "note": "Offergave i leire, tre eller bronse; dyrere figur gir bedre inntrykk.",
      "auditStatus": "ny",
      "sourceTable": 21,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bjelle-eller-rangle",
      "name": "Bjelle eller rangle",
      "category": "Musikkinstrumenter",
      "price": "3 bit",
      "load": 0,
      "note": "Varsel, musikk eller ritual.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "cymbaler",
      "name": "Cymbaler",
      "category": "Musikkinstrumenter",
      "price": "2 mark",
      "load": 1,
      "note": "Musikk og signal.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "harpe",
      "name": "Harpe",
      "category": "Musikkinstrumenter",
      "price": "1 krone",
      "load": 2,
      "note": "Krever begge hender og en stol.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "jakthorn",
      "name": "Jakthorn",
      "category": "Musikkinstrumenter",
      "price": "1 mark",
      "load": 1,
      "note": "Signal over lang avstand.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kjeltrommer",
      "name": "Kjeltrommer",
      "category": "Musikkinstrumenter",
      "price": "1 krone",
      "load": 0,
      "note": "Krever vogn eller fast plass.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lutt",
      "name": "Lutt",
      "category": "Musikkinstrumenter",
      "price": "1 krone",
      "load": 1,
      "note": "Reisemusikerens vanligste følgesvenn.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "lyre",
      "name": "Lyre",
      "category": "Musikkinstrumenter",
      "price": "1 skokk",
      "load": 1,
      "note": "Vanlig hoff- og bardinstrument.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "okarina-eller-panfloyte",
      "name": "Okarina eller panfløyte",
      "category": "Musikkinstrumenter",
      "price": "6 bit",
      "load": 0,
      "note": "Lite blåseinstrument.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-harpe",
      "name": "Stor harpe",
      "category": "Musikkinstrumenter",
      "price": "2 kroner",
      "load": 0,
      "note": "Fast instrument.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "tempelklokke",
      "name": "Tempelklokke",
      "category": "Musikkinstrumenter",
      "price": "2 kroner+",
      "load": 0,
      "note": "Fast installasjon.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "trexylofon",
      "name": "Trexylofon",
      "category": "Musikkinstrumenter",
      "price": "1 krone",
      "load": 3,
      "note": "Stor og uhåndterlig.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "triangel",
      "name": "Triangel",
      "category": "Musikkinstrumenter",
      "price": "6 bit",
      "load": 0,
      "note": "Lite signal- og musikkverktøy.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tromme",
      "name": "Tromme",
      "category": "Musikkinstrumenter",
      "price": "1 mark",
      "load": 1,
      "note": "Musikk, signal eller marsj.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vindspill-klokkespill",
      "name": "Vindspill / klokkespill",
      "category": "Musikkinstrumenter",
      "price": "1 mark",
      "load": 1,
      "note": "Leir, hjem eller tempel.",
      "auditStatus": "verified",
      "sourceTable": 22,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "arbeidsklaer-og-solide-sko",
      "name": "Arbeidsklær og solide sko",
      "category": "Klær og tekstil",
      "price": "1 mark",
      "load": 1,
      "note": "Lærforkle, grov tunika eller arbeidsstøvler.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "belteveske",
      "name": "Belteveske",
      "category": "Klær og tekstil",
      "price": "3 bit",
      "load": 0,
      "note": "Små gjenstander og mynter.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fine-klaer",
      "name": "Fine klær",
      "category": "Klær og tekstil",
      "price": "2 mark",
      "load": 1,
      "note": "Nødvendig ved enkelte hoff.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "hettekappe",
      "name": "Hettekappe",
      "category": "Klær og tekstil",
      "price": "1 mark",
      "load": 1,
      "note": "Vær og anonymitet.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kappe-eller-ullkappe",
      "name": "Kappe eller ullkappe",
      "category": "Klær og tekstil",
      "price": "6 bit",
      "load": 1,
      "note": "Vanlig reiseklær.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laerfrakk-eller-tung-lintunika",
      "name": "Lærfrakk eller tung lintunika",
      "category": "Klær og tekstil",
      "price": "2 mark",
      "load": 1,
      "note": "Arbeid, vær og lett beskyttelse mot rusk.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ornert-religios-kappe",
      "name": "Ornert religiøs kappe",
      "category": "Klær og tekstil",
      "price": "1 krone",
      "load": 1,
      "note": "Seremoni og status.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "pelsforet-kappe",
      "name": "Pelsforet kappe",
      "category": "Klær og tekstil",
      "price": "2 mark",
      "load": 1,
      "note": "Kulde og status.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "religios-kappe-fin",
      "name": "Religiøs kappe, fin",
      "category": "Klær og tekstil",
      "price": "2 mark",
      "load": 1,
      "note": "Høyere embete.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "religios-kappe-grov",
      "name": "Religiøs kappe, grov",
      "category": "Klær og tekstil",
      "price": "1 mark",
      "load": 1,
      "note": "Kult- eller ordensdrakt.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ride-eller-marsjstovler",
      "name": "Ride- eller marsjstøvler",
      "category": "Klær og tekstil",
      "price": "2 mark",
      "load": 1,
      "note": "Lange reiser.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sverdbelte",
      "name": "Sverdbelte",
      "category": "Klær og tekstil",
      "price": "1 mark",
      "load": 0,
      "note": "Bærer slire og tilbehør.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "svaert-fine-eksotiske-klaer",
      "name": "Svært fine / eksotiske klær",
      "category": "Klær og tekstil",
      "price": "1 skokk+",
      "load": 1,
      "note": "Silke, import eller omfattende søm.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sysett",
      "name": "Sysett",
      "category": "Klær og tekstil",
      "price": "1 mark",
      "load": 0,
      "note": "Nåler, tråd, pinner og saks; seks reparasjoner.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "solv-eller-gullspenne",
      "name": "Sølv- eller gullspenne",
      "category": "Klær og tekstil",
      "price": "1 skokk / 2 kroner",
      "load": 0,
      "note": "Status; ingen kampbonus.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "toyrull-fin-eksotisk",
      "name": "Tøyrull, fin / eksotisk",
      "category": "Klær og tekstil",
      "price": "2-5 kroner",
      "load": 4,
      "note": "Silke, purpur eller fremmed vev.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "toyrull-grov",
      "name": "Tøyrull, grov",
      "category": "Klær og tekstil",
      "price": "1 skokk",
      "load": 4,
      "note": "Råvare til mange plagg.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "toyrull-normal",
      "name": "Tøyrull, normal",
      "category": "Klær og tekstil",
      "price": "1 krone",
      "load": 4,
      "note": "Råvare til mange plagg.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vanlige-klaer-og-sandaler",
      "name": "Vanlige klær og sandaler",
      "category": "Klær og tekstil",
      "price": "6 bit",
      "load": 0,
      "note": "Hverdagsklær.",
      "auditStatus": "verified",
      "sourceTable": 23,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-bronsegryte",
      "name": "Bronsegryte",
      "category": "Koking og servering",
      "price": "1 krone",
      "load": 2,
      "note": "Kokekar for husstand, skip eller krigsfølge.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "baerbart-grillspyd",
      "name": "Bærbart grillspyd",
      "category": "Koking og servering",
      "price": "2 mark",
      "load": 2,
      "note": "Leirslakt og matlaging.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "enkelt-kokekar",
      "name": "Enkelt kokekar",
      "category": "Koking og servering",
      "price": "1 mark",
      "load": 1,
      "note": "Kjele eller panne til én til fire personer.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fast-stekespidd",
      "name": "Fast stekespidd",
      "category": "Koking og servering",
      "price": "1 krone",
      "load": 0,
      "note": "Kjøkkenaktivum.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "feltkokersett",
      "name": "Feltkokersett",
      "category": "Koking og servering",
      "price": "2 mark",
      "load": 1,
      "note": "Kjele, panne, skje og liten rist.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "glass-eller-krystallbeger",
      "name": "Glass- eller krystallbeger",
      "category": "Koking og servering",
      "price": "1 krone+",
      "load": 0,
      "note": "Skjør statusvare.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "gullbestikk-og-skal-per-person",
      "name": "Gullbestikk og skål, per person",
      "category": "Koking og servering",
      "price": "1 krone+",
      "load": 0,
      "note": "Prangende og mykt.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-jernkjele-koking-og-servering",
      "name": "Kjempekjele av jern",
      "category": "Koking og servering",
      "price": "2 kroner+",
      "load": 0,
      "note": "Tempel, bryggeri eller storkjøkken.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "liten-jernkjele",
      "name": "Liten jernkjele",
      "category": "Koking og servering",
      "price": "1 krone",
      "load": 0,
      "note": "Fast kjøkken eller brygging.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stor-jernkjele",
      "name": "Stor jernkjele",
      "category": "Koking og servering",
      "price": "1 skokk",
      "load": 2,
      "note": "Leir eller hushold.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "solvbestikk-og-skal-per-person",
      "name": "Sølvbestikk og skål, per person",
      "category": "Koking og servering",
      "price": "1 skokk",
      "load": 0,
      "note": "Hoff- og statusvare.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tinnbestikk-og-skal-per-person",
      "name": "Tinnbestikk og skål, per person",
      "category": "Koking og servering",
      "price": "1 mark",
      "load": 0,
      "note": "Vertshus- og borgerstandard.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "trebestikk-og-skal-per-person",
      "name": "Trebestikk og skål, per person",
      "category": "Koking og servering",
      "price": "3 bit",
      "load": 0,
      "note": "Vanlig hushold.",
      "auditStatus": "verified",
      "sourceTable": 24,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bokhylle-eller-bokstativ",
      "name": "Bokhylle eller bokstativ",
      "category": "Hushold og innredning",
      "price": "1-2 mark",
      "load": 0,
      "note": "Hushold eller scriptorium.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "bord-eller-benk",
      "name": "Bord eller benk",
      "category": "Hushold og innredning",
      "price": "1 mark-1 skokk",
      "load": 0,
      "note": "Pris etter størrelse.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "enkel-seng",
      "name": "Enkel seng",
      "category": "Hushold og innredning",
      "price": "1 mark",
      "load": 0,
      "note": "Treverk og halm.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "fjaermadrass",
      "name": "Fjærmadrass",
      "category": "Hushold og innredning",
      "price": "2 mark",
      "load": 0,
      "note": "Komfort og status.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "glassrute-liten",
      "name": "Glassrute, liten",
      "category": "Hushold og innredning",
      "price": "1 krone",
      "load": 0,
      "note": "Finnes bare i storby.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "Sjelden"
    },
    {
      "id": "god-seng",
      "name": "God seng",
      "category": "Hushold og innredning",
      "price": "1 skokk",
      "load": 0,
      "note": "Større ramme og bedre underlag.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "halmseng-en-uke",
      "name": "Halmseng, én uke",
      "category": "Hushold og innredning",
      "price": "1 bit",
      "load": 0,
      "note": "Enkel og utskiftbar.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "kandelaber-bronse-eller-tinn",
      "name": "Kandelaber, bronse eller tinn",
      "category": "Hushold og innredning",
      "price": "1 skokk",
      "load": 1,
      "note": "Fast belysning med status.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "kandelaber-solv",
      "name": "Kandelaber, sølv",
      "category": "Hushold og innredning",
      "price": "2 kroner",
      "load": 1,
      "note": "Statusvare.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kandelaber-tre",
      "name": "Kandelaber, tre",
      "category": "Hushold og innredning",
      "price": "1 mark",
      "load": 1,
      "note": "Flere lys.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "laken-og-sengetoy",
      "name": "Laken og sengetøy",
      "category": "Hushold og innredning",
      "price": "1-2 mark",
      "load": 1,
      "note": "Ull eller lin.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lysekrone-bronse",
      "name": "Lysekrone, bronse",
      "category": "Hushold og innredning",
      "price": "3 kroner",
      "load": 0,
      "note": "Fast installasjon.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lysekrone-tre",
      "name": "Lysekrone, tre",
      "category": "Hushold og innredning",
      "price": "1 krone",
      "load": 0,
      "note": "Fast installasjon.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "lt-roterende-handkvern",
      "name": "Roterende håndkvern",
      "category": "Hushold og innredning",
      "price": "1 krone",
      "load": 4,
      "note": "Mer effektiv enn eldre sadelkvern; tungt husholdsutstyr.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sengegardiner",
      "name": "Sengegardiner",
      "category": "Hushold og innredning",
      "price": "1 skokk-2 kroner",
      "load": 0,
      "note": "Varme, privatliv og status.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "statsseng",
      "name": "Statsseng",
      "category": "Hushold og innredning",
      "price": "2 kroner+",
      "load": 0,
      "note": "Ornert, stor og vanskelig å flytte.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "stol-eller-krakk",
      "name": "Stol eller krakk",
      "category": "Hushold og innredning",
      "price": "3 bit-2 mark",
      "load": 0,
      "note": "Pris etter kvalitet.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "teppe-fint",
      "name": "Teppe, fint",
      "category": "Hushold og innredning",
      "price": "1 krone",
      "load": 3,
      "note": "Vevd mønster; like mye vegg- som gulvpryd.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "teppe-grovt",
      "name": "Teppe, grovt",
      "category": "Hushold og innredning",
      "price": "1 mark",
      "load": 3,
      "note": "Hjem eller telt.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "trebadekar",
      "name": "Trebadekar",
      "category": "Hushold og innredning",
      "price": "1 skokk",
      "load": 0,
      "note": "Omtrent 25 gallon.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "vannklokke",
      "name": "Vannklokke",
      "category": "Hushold og innredning",
      "price": "5 kroner+",
      "load": 0,
      "note": "Presisjonsmekanisme; måler timer uten sol.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false,
      "availability": "Sjelden"
    },
    {
      "id": "veggteppe",
      "name": "Veggteppe",
      "category": "Hushold og innredning",
      "price": "1 skokk-5 kroner",
      "load": 0,
      "note": "Pris etter kvalitet og motiv.",
      "auditStatus": "verified",
      "sourceTable": 25,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "amputasjonssag",
      "name": "Amputasjonssag",
      "category": "Legekunst",
      "price": "2 mark",
      "load": 1,
      "note": "Gjør amputasjon mulig; krever tid, hjelp og Håndverk.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bandasjer-og-lin-seks",
      "name": "Bandasjer og lin, seks",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 1,
      "note": "Etterfyller legeveske.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "brekkmiddel",
      "name": "Brekkmiddel",
      "category": "Legekunst",
      "price": "3 bit",
      "load": 0,
      "note": "Gis raskt etter svelget gift: motstandskastet blir Lett.",
      "auditStatus": "ny",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "bronse-og-tarmsproyte",
      "name": "Bronse- og tarmsprøyte",
      "category": "Legekunst",
      "price": "1 skokk",
      "load": 1,
      "note": "Væske, klyster eller medisin.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "eksotisk-kur",
      "name": "Eksotisk kur",
      "category": "Legekunst",
      "price": "1 krone+",
      "load": 0,
      "note": "Må passe den aktuelle lidelsen.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "elfenbensprotese",
      "name": "Elfenbensprotese",
      "category": "Legekunst",
      "price": "1 krone+",
      "load": 2,
      "note": "Statusvare og fint håndverk.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "feberbark",
      "name": "Feberbark, seks doser",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "Gjør motstandskast mot feber og sykdom Lett.",
      "auditStatus": "ny",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fodselstol",
      "name": "Fødselstol",
      "category": "Legekunst",
      "price": "2 mark",
      "load": 2,
      "note": "Jordmorutstyr; normalt ikke båret.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "iglene-omtrent-femti",
      "name": "Igler, omtrent femti",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "Forbruksvare; historisk behandling.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kadaver-til-forskning",
      "name": "Kadaver til forskning",
      "category": "Legekunst",
      "price": "1 krone+",
      "load": 0,
      "note": "Vanligvis ulovlig eller sosialt farlig.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "loadText": "–",
      "loadApplicable": false
    },
    {
      "id": "kirurgisk-kniv",
      "name": "Kirurgisk kniv",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "Presist snitt; kan brukes som kniv i nød.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kirurgisk-krok-bronse",
      "name": "Kirurgisk krok, bronse",
      "category": "Legekunst",
      "price": "2 mark",
      "load": 0,
      "note": "Spesialistverktøy.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kirurgisk-krok-stal",
      "name": "Kirurgisk krok, stål",
      "category": "Legekunst",
      "price": "1 skokk",
      "load": 0,
      "note": "Finere og mer holdbar.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-kirurgiske-jerninstrumenter",
      "name": "Kirurgiske jerninstrumenter",
      "category": "Legekunst",
      "price": "1 skokk",
      "load": 0,
      "note": "Skalpeller, sonder, kroker og småtenger for avansert behandling.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "klassisk-legebok",
      "name": "Klassisk legebok",
      "category": "Legekunst",
      "price": "2 kroner",
      "load": 2,
      "note": "Gjør avansert behandling mulig med passende tid.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "krykker",
      "name": "Krykker",
      "category": "Legekunst",
      "price": "3 bit",
      "load": 1,
      "note": "Lar en skadet figur bevege seg forsiktig.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "legeveske",
      "name": "Legeveske",
      "category": "Legekunst",
      "price": "2 mark",
      "load": 1,
      "note": "Seks behandlinger; stabiliserer med Håndverk.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "moderne-fremmed-legebok",
      "name": "Moderne / fremmed legebok",
      "category": "Legekunst",
      "price": "3 kroner+",
      "load": 2,
      "note": "Ny eller mistenkelig kunnskap.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "opiat",
      "name": "Smertedempende opiat, én dose",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "Smerte gjør ikke alene handlinger Vanskelige denne scenen; finarbeid og vakthold er Vanskelig.",
      "auditStatus": "ny",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sovedraper",
      "name": "Søvndråper, én dose",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "I mat eller drikke. Bruker Søvndråper-linjen i regelbokas gifttabell (7.5): Styrke 2 mot Pust.",
      "auditStatus": "ny",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "sutursett",
      "name": "Sutursett",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "Nål og tråd til seks sår.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tang-sonde-og-saks",
      "name": "Tang, sonde og saks",
      "category": "Legekunst",
      "price": "2 mark",
      "load": 1,
      "note": "Kirurgiske instrumenter.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "tanntang",
      "name": "Tanntang",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 1,
      "note": "Trekker tann; smerte og komplikasjoner avgjøres i fiksjonen.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "treprotese",
      "name": "Treprotese",
      "category": "Legekunst",
      "price": "2 mark",
      "load": 2,
      "note": "Trebens- eller armprotese.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "urtemiddel-en-dose",
      "name": "Urtemiddel, én dose",
      "category": "Legekunst",
      "price": "1 mark",
      "load": 0,
      "note": "Pris varierer med sykdom; ofte lindring fremfor kur.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "arelatingsskal-og-lansett",
      "name": "Årelatingsskål og lansett",
      "category": "Legekunst",
      "price": "6 bit",
      "load": 1,
      "note": "Gjør historisk legepraksis mulig; ikke alltid klokt.",
      "auditStatus": "verified",
      "sourceTable": 26,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "blendepulver",
      "name": "Blendepulver, tre poser",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 0,
      "note": "Kalk eller aske; treff gjør målet Utsatt til øynene er renset.",
      "auditStatus": "ny",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "darlige-dirker",
      "name": "Dårlige dirker",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 0,
      "note": "Gjør en enkel lås mulig; gode låser blir Vanskelige.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "enkel-hengelas",
      "name": "Enkel hengelås",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 0,
      "note": "Bærbar lås.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "enkel-las",
      "name": "Enkel lås",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 1,
      "note": "Vanlig Tyveri-prøve.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "falskt-seglavtrykk",
      "name": "Falskt seglavtrykk",
      "category": "Tyveri og spionasje",
      "price": "2 mark",
      "load": 0,
      "note": "Kopi av ett bestemt segl; Vanskelig å avsløre uten originalen.",
      "auditStatus": "ny",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fine-dirker",
      "name": "Fine dirker",
      "category": "Tyveri og spionasje",
      "price": "1 skokk",
      "load": 1,
      "note": "Fjerner ulempe fra dårlig verktøy.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "forfalskersett",
      "name": "Forfalskersett",
      "category": "Tyveri og spionasje",
      "price": "1 skokk",
      "load": 1,
      "note": "Etterligning av segl og håndskrift; forbruk for seks forsøk.",
      "auditStatus": "ny",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "fotangler-tjue",
      "name": "Fotangler, tjue",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 1,
      "note": "Gjør et lite område farlig; Ferd-prøve eller Nede/Presset.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "garotte",
      "name": "Garotte",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 0,
      "note": "Snikmordersnor; krever grep bakfra på et uvitende mål.",
      "auditStatus": "ny",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "gjeldsbrev",
      "name": "Gjeldsbrev eller pantelapp",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 0,
      "note": "Skrevet krav; verdt det noen er villige til å håndheve.",
      "auditStatus": "ny",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "rosin",
      "name": "Harpiks",
      "category": "Tyveri og spionasje",
      "price": "3 bit",
      "load": 0,
      "note": "Bedrer grep for hender, såler og tau.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kaldmeisel",
      "name": "Kaldmeisel",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 1,
      "note": "Brutalt alternativ til låspicking.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "klatrekrok",
      "name": "Klatrekrok",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 1,
      "note": "Klatring og innbrudd.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "knokejern",
      "name": "Knokejern",
      "category": "Tyveri og spionasje",
      "price": "6 bit",
      "load": 0,
      "note": "Neveslag: Vold 2, Knusende, Ublodig.",
      "auditStatus": "ny",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "komplisert-hengelas",
      "name": "Komplisert hengelås",
      "category": "Tyveri og spionasje",
      "price": "1 skokk",
      "load": 1,
      "note": "Krever fine dirker eller tid.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "komplisert-las",
      "name": "Komplisert lås",
      "category": "Tyveri og spionasje",
      "price": "1 skokk",
      "load": 1,
      "note": "Vanskelig selv med vanlig utstyr.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "liten-metallfil",
      "name": "Liten metallfil",
      "category": "Tyveri og spionasje",
      "price": "1 mark",
      "load": 0,
      "note": "Lenker, gitter og små låsdeler.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "lt-romersk-hengelas",
      "name": "Romersk hengelås",
      "category": "Tyveri og spionasje",
      "price": "1 skokk",
      "load": 0,
      "note": "Bærbar lås med nøkkel; Vanskeligere enn enkel trelås.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "stor-metallfil",
      "name": "Stor metallfil",
      "category": "Tyveri og spionasje",
      "price": "2 mark",
      "load": 1,
      "note": "Tyngre arbeid.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "usynlig-blekk",
      "name": "Usynlig blekk",
      "category": "Tyveri og spionasje",
      "price": "2 mark",
      "load": 0,
      "note": "Seks korte meldinger; varme eller kjemi avslører teksten.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "vanlig-hengelas",
      "name": "Vanlig hengelås",
      "category": "Tyveri og spionasje",
      "price": "2 mark",
      "load": 0,
      "note": "Bedre sikkerhet.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vanlig-las",
      "name": "Vanlig lås",
      "category": "Tyveri og spionasje",
      "price": "2 mark",
      "load": 1,
      "note": "Tyveri blir Vanskelig uten gode dirker.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vanlige-dirker",
      "name": "Vanlige dirker",
      "category": "Tyveri og spionasje",
      "price": "2 mark",
      "load": 1,
      "note": "Standard tyveverktøy.",
      "auditStatus": "verified",
      "sourceTable": 27,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "armbrost",
      "name": "Armbrøst",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 2,
      "note": "Lett å lære; må lades mellom skudd.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 5,
      "tags": [
        "Skudd",
        "Langsom"
      ],
      "ammoMax": 6
    },
    {
      "id": "blaseror",
      "name": "Blåserør",
      "category": "Våpen",
      "price": "1 mark",
      "load": 0,
      "note": "Gjør ingen direkte skade og kan ikke få +Vold; et vellykket treff leverer én dose gift på målet.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 0,
      "tags": [
        "Skjult",
        "Skudd"
      ],
      "ammoMax": 6
    },
    {
      "id": "harpun",
      "name": "Harpun",
      "category": "Våpen",
      "price": "2 mark",
      "load": 2,
      "note": "Mothaker og line; laget for storfisk og sjødyr.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Kastbar",
        "Fangende"
      ]
    },
    {
      "id": "handoks",
      "name": "Håndøks",
      "category": "Våpen",
      "price": "2 mark",
      "load": 1,
      "note": "Lett øks som også kan kastes.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Kastbar",
        "Hogg"
      ]
    },
    {
      "id": "improvisert-vapen",
      "name": "Improvisert våpen",
      "category": "Våpen",
      "price": "-",
      "load": 1,
      "note": "Løst bordbein, flaske, stol eller tilsvarende.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 2,
      "tags": [
        "Skjørt"
      ]
    },
    {
      "id": "kastespyd",
      "name": "Kastespyd",
      "category": "Våpen",
      "price": "1 mark",
      "load": 1,
      "note": "Lett spyd for jakt og trefning.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 2,
      "tags": [
        "Kastbar",
        "Stikk"
      ]
    },
    {
      "id": "kastkniver-seks",
      "name": "Kastkniver eller kastdarter, seks",
      "category": "Våpen",
      "price": "2 mark",
      "load": 1,
      "note": "Belte eller hylster med seks blad eller darter.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 2,
      "tags": [
        "Skjult",
        "Kastbar"
      ]
    },
    {
      "id": "kastnett",
      "name": "Kastnett",
      "category": "Våpen",
      "price": "1 mark",
      "load": 1,
      "note": "Fanger i stedet for å skade; vektet arenautgave koster 2 mark.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 0,
      "tags": [
        "Kastbar",
        "Fangende"
      ]
    },
    {
      "id": "klubbe-eller-kolle",
      "name": "Klubbe eller kølle",
      "category": "Våpen",
      "price": "3 bit",
      "load": 1,
      "note": "Trekølle, kampstav eller tung kjepp.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 2,
      "tags": [
        "Knusende"
      ]
    },
    {
      "id": "kniv-eller-dolk",
      "name": "Kniv eller dolk",
      "category": "Våpen",
      "price": "1 mark",
      "load": 0,
      "note": "Hverdagskniv, dirk eller smal dolk. Bronse- og jernutgaver har samme linje.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 2,
      "tags": [
        "Skjult",
        "Stikk"
      ]
    },
    {
      "id": "komposittbue",
      "name": "Komposittbue",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 1,
      "note": "Horn og sene; bevegelse fra et ridedyr gjør ikke alene skuddet Vanskelig.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Skudd"
      ],
      "ammoMax": 6
    },
    {
      "id": "kort-sverd",
      "name": "Kort sverd",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 1,
      "note": "Kort, tett kampblad; vanlig soldatvåpen i bronse eller jern.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Stikk",
        "Hogg"
      ]
    },
    {
      "id": "kortbue",
      "name": "Kortbue",
      "category": "Våpen",
      "price": "2 mark",
      "load": 1,
      "note": "Jakt- og trefningsbue.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Skudd"
      ],
      "ammoMax": 6
    },
    {
      "id": "krigsbue",
      "name": "Krigsbue",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 2,
      "note": "Krever styrke og år med trening.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 4,
      "tags": [
        "Skudd",
        "Tung"
      ],
      "ammoMax": 6
    },
    {
      "id": "langkniv",
      "name": "Langkniv",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 1,
      "note": "Lang enegget kniv eller svært kort sverd.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Hogg",
        "Stikk"
      ]
    },
    {
      "id": "lanse",
      "name": "Lanse",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 2,
      "note": "Bygget for stormløp fra hesteryggen.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Lang",
        "Rytter"
      ]
    },
    {
      "id": "lasso",
      "name": "Lasso",
      "category": "Våpen",
      "price": "6 bit",
      "load": 1,
      "note": "Krever tid og plass til å svinge.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 0,
      "tags": [
        "Kastbar",
        "Fangende"
      ]
    },
    {
      "id": "neve",
      "name": "Neve, spark, grep",
      "category": "Våpen",
      "price": "-",
      "load": 0,
      "note": "Ubevæpnet nærkamp.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 1,
      "tags": [
        "Ublodig"
      ]
    },
    {
      "id": "pike-eller-langspyd",
      "name": "Pike eller langspyd",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 2,
      "note": "Formasjonsvåpen; nesten ubrukelig i trengsel.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 5,
      "tags": [
        "Tung",
        "Lang"
      ]
    },
    {
      "id": "pisk",
      "name": "Pisk",
      "category": "Våpen",
      "price": "1 mark",
      "load": 1,
      "note": "Rekker langt; flerreimede utgaver mangler Lang.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 1,
      "tags": [
        "Ublodig",
        "Lang",
        "Fangende"
      ]
    },
    {
      "id": "sandfylt-kolle",
      "name": "Sandfylt kølle",
      "category": "Våpen",
      "price": "1 mark",
      "load": 0,
      "note": "Slår ut uten å drepe; populær blant vakter og bortførere.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 1,
      "tags": [
        "Skjult",
        "Knusende",
        "Ublodig"
      ]
    },
    {
      "id": "slynge",
      "name": "Slynge",
      "category": "Våpen",
      "price": "6 bit",
      "load": 0,
      "note": "Billig og lett å skjule; stein finnes overalt.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 2,
      "tags": [
        "Skudd"
      ],
      "ammoMax": 6
    },
    {
      "id": "spyd",
      "name": "Spyd",
      "category": "Våpen",
      "price": "2 mark",
      "load": 2,
      "note": "Verdens vanligste våpen; bronse- eller jernspiss på treask.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Lang",
        "Stikk"
      ]
    },
    {
      "id": "storoks",
      "name": "Storøks",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 2,
      "note": "Tohåndsøks; lange krumme huggljåer bruker samme linje.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 5,
      "tags": [
        "Tung",
        "Hogg"
      ]
    },
    {
      "id": "stridskolle",
      "name": "Stridskølle",
      "category": "Våpen",
      "price": "2 mark",
      "load": 1,
      "note": "Metall- eller steinhode på skaft; laget for kamp, ikke arbeid.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Knusende"
      ]
    },
    {
      "id": "sverd",
      "name": "Sverd, sabel eller krumsabel",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 1,
      "note": "Rette og krumme blad; fremoverbuede huggblad og lengre ryttersverd bruker samme linje.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Hogg",
        "Stikk"
      ]
    },
    {
      "id": "tohandssverd",
      "name": "Tohåndssverd",
      "category": "Våpen",
      "price": "1 krone",
      "load": 2,
      "note": "Krever plass og begge hender.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 5,
      "tags": [
        "Tung",
        "Hogg",
        "Stikk"
      ]
    },
    {
      "id": "trefork",
      "name": "Trefork",
      "category": "Våpen",
      "price": "2 mark",
      "load": 2,
      "note": "Fiske- og arenavåpen.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Lang",
        "Fangende"
      ]
    },
    {
      "id": "tungt-kastespyd",
      "name": "Tungt kastespyd",
      "category": "Våpen",
      "price": "1 skokk",
      "load": 2,
      "note": "Militært kastespyd med tung spiss.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Kastbar",
        "Stikk"
      ]
    },
    {
      "id": "villsvinspyd",
      "name": "Villsvinspyd",
      "category": "Våpen",
      "price": "2 mark",
      "load": 2,
      "note": "Tverrpinne bak spissen; +1 Vold mot et stormløp som møtes med beredskap.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Lang",
        "Stikk"
      ]
    },
    {
      "id": "oks",
      "name": "Øks",
      "category": "Våpen",
      "price": "2 mark",
      "load": 1,
      "note": "Arbeids- og kampøks; jern gir hardere egg enn bronse, samme linje.",
      "auditStatus": "kanonisk",
      "sourceTable": 28,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "violence": 3,
      "tags": [
        "Hogg"
      ]
    },
    {
      "id": "ammunisjonsfylling",
      "name": "Ammunisjonsfylling",
      "category": "Våpentilbehør",
      "price": "6 bit",
      "load": 1,
      "note": "Fyller Ammunisjon 6 for bue, slynge eller armbrøst; spisser av bronse eller jern koster det samme.",
      "auditStatus": "verified",
      "sourceTable": 29,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "kogger",
      "name": "Kogger",
      "category": "Våpentilbehør",
      "price": "1 mark",
      "load": 1,
      "note": "Holder én ammunisjonsfylling klar.",
      "auditStatus": "verified",
      "sourceTable": 29,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "ornert-slire",
      "name": "Ornert slire",
      "category": "Våpentilbehør",
      "price": "1 skokk+",
      "load": 0,
      "note": "Status; ingen kampfordel.",
      "auditStatus": "verified",
      "sourceTable": 29,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "vanlig-slire",
      "name": "Vanlig slire",
      "category": "Våpentilbehør",
      "price": "1 mark",
      "load": 0,
      "note": "Til dolk eller sverd.",
      "auditStatus": "verified",
      "sourceTable": 29,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "arm-benskinner",
      "name": "Arm- eller benskinner, par",
      "category": "Rustning",
      "price": "2 mark",
      "load": 1,
      "note": "Gir ikke Vern alene; hjelm, skinner og brystdel kan sammen telle som lett rustning.",
      "auditStatus": "kanonisk",
      "sourceTable": 30,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Kroppsrustning",
      "armor": 0
    },
    {
      "id": "lett-rustning",
      "name": "Lett rustning",
      "category": "Rustning",
      "price": "1 skokk",
      "load": 1,
      "note": "Vattert, lær eller herdet skinn; kan skjules under tunge klær. Naglet eller forsterket utgave veier Last 2 uten bedre Vern.",
      "auditStatus": "kanonisk",
      "sourceTable": 30,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Kroppsrustning",
      "armor": 1
    },
    {
      "id": "middels-rustning",
      "name": "Middels rustning",
      "category": "Rustning",
      "price": "1 krone",
      "load": 2,
      "note": "Brynje, skjell, bånd, lameller eller brystplate i bronse eller jern; samme linje. Praktarbeid koster 2–5 kroner.",
      "auditStatus": "kanonisk",
      "sourceTable": 30,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Kroppsrustning",
      "armor": 2
    },
    {
      "id": "tung-rustning",
      "name": "Tung rustning",
      "category": "Rustning",
      "price": "2 kroner",
      "load": 3,
      "note": "Tung brynje med plater. Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig.",
      "auditStatus": "kanonisk",
      "sourceTable": 30,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Kroppsrustning",
      "armor": 3
    },
    {
      "id": "kamphjelm",
      "name": "Kamphjelm",
      "category": "Rustning",
      "price": "1 skokk",
      "load": 1,
      "note": "Forsterket lær eller metall med kinnplater; kan bulkes to ganger før den må repareres.",
      "auditStatus": "kanonisk",
      "sourceTable": 31,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Hjelmer",
      "armor": 0
    },
    {
      "id": "laerhjelm",
      "name": "Lærhjelm",
      "category": "Rustning",
      "price": "2 mark",
      "load": 1,
      "note": "Kan bulkes for å annullere kritisk tilleggseffekt; må repareres etterpå.",
      "auditStatus": "kanonisk",
      "sourceTable": 31,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Hjelmer",
      "armor": 0
    },
    {
      "id": "prakthjelm",
      "name": "Prakthjelm",
      "category": "Rustning",
      "price": "1 krone+",
      "load": 1,
      "note": "Bronse eller jern med kam, hestehår eller innlegg; status og kommando.",
      "auditStatus": "kanonisk",
      "sourceTable": 31,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Hjelmer",
      "armor": 0
    },
    {
      "id": "vattert-hette",
      "name": "Vattert hette",
      "category": "Rustning",
      "price": "1 mark",
      "load": 1,
      "note": "Enkleste hodevern; kan inngå i lett rustning.",
      "auditStatus": "kanonisk",
      "sourceTable": 31,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Hjelmer",
      "armor": 0
    },
    {
      "id": "lite-skjold",
      "name": "Lite skjold",
      "category": "Rustning",
      "price": "1 mark",
      "load": 1,
      "note": "Halvmåne-, mål- eller trefningsskjold. Som vanlig skjold, men Blokkering er ikke Lett mot Skudd-angrep.",
      "auditStatus": "kanonisk",
      "sourceTable": 32,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Skjold",
      "armor": 1
    },
    {
      "id": "stort-skjold",
      "name": "Stort skjold",
      "category": "Rustning",
      "price": "1 skokk",
      "load": 2,
      "note": "Linje- og murskjold. Som vanlig skjold, og gir dekning til én nær alliert mot ett synlig avstandsangrep.",
      "auditStatus": "kanonisk",
      "sourceTable": 32,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Skjold",
      "armor": 1
    },
    {
      "id": "vanlig-skjold",
      "name": "Vanlig skjold",
      "category": "Rustning",
      "price": "2 mark",
      "load": 1,
      "note": "Rund- eller ovalskjold, gjerne med metallbule. +1 Vern mot synlige angrep; Blokkering er Lett, også mot Skudd; kan knuses for å stoppe ett treff.",
      "auditStatus": "kanonisk",
      "sourceTable": 32,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Skjold",
      "armor": 1
    },
    {
      "id": "veggskjold",
      "name": "Veggskjold",
      "category": "Rustning",
      "price": "1 krone",
      "load": 3,
      "note": "Som stort skjold, men kan dekke to tettstående; krevende å flytte.",
      "auditStatus": "kanonisk",
      "sourceTable": 32,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Skjold",
      "armor": 1
    },
    {
      "id": "dyre-hodevern",
      "name": "Hode- og halsvern av lær",
      "category": "Rustning",
      "price": "1 krone",
      "load": 0,
      "note": "Kan ødelegges for å annullere en kritisk tilleggseffekt mot dyret.",
      "auditStatus": "kanonisk",
      "sourceTable": 33,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Dyrepanser",
      "loadText": "–",
      "loadApplicable": false,
      "armor": 0
    },
    {
      "id": "laerbarding",
      "name": "Lærbarding",
      "category": "Rustning",
      "price": "3 kroner",
      "load": 0,
      "note": "Vern 1 til dyrets kropp; reduserer dyrets lastkapasitet med 6.",
      "auditStatus": "kanonisk",
      "sourceTable": 33,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "subcategory": "Dyrepanser",
      "loadText": "–",
      "loadApplicable": false,
      "armor": 1
    },
    {
      "id": "armring-gull",
      "name": "Armring av gull",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 krone+",
      "load": 0,
      "note": "Statusgave og formue i bærbar form.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "armring-solv",
      "name": "Armring av sølv",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 skokk",
      "load": 0,
      "note": "Smykke og betalingsmiddel; kan hugges opp og betales etter vekt.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "beger-solv",
      "name": "Beger av sølv",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 skokk",
      "load": 0,
      "note": "Vanlig plyndringsgods; brukt selges det for halv pris.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "elfenben",
      "name": "Elfenben, stykke",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 skokk",
      "load": 1,
      "note": "Råvare for utskjæring.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "Sjelden"
    },
    {
      "id": "kohl-henna",
      "name": "Kohl og henna, etui",
      "category": "Plyndringsgods og handelsvarer",
      "price": "2 mark",
      "load": 0,
      "note": "Sminke og seremoni; lett omsettelig.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "krydderpakke",
      "name": "Krydderpakke for videresalg",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 krone",
      "load": 1,
      "note": "Dobler verdien i rett by; markedstilstand avgjør (10.2).",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "parfymeolje",
      "name": "Parfymeolje, liten flaske",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 skokk",
      "load": 0,
      "note": "Høy verdi per Last.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "availability": "By"
    },
    {
      "id": "beger-gull",
      "name": "Praktbeger av gull",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 krone+",
      "load": 0,
      "note": "Hoffvare; vekker spørsmål i feil hender.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "rav",
      "name": "Rav, pose",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 skokk",
      "load": 0,
      "note": "Nordlig handelsvare; verdifull sørpå.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "relikvie",
      "name": "Relikvie eller kultgjenstand",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 krone+",
      "load": 0,
      "note": "Verd mest for rett kjøper; feil kjøper stiller spørsmål.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "saltblokk",
      "name": "Saltblokk",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1 mark",
      "load": 1,
      "note": "Byttevare som holder verdien overalt; deles lett.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "smykkeskrin",
      "name": "Smykkeskrin med innhold",
      "category": "Plyndringsgods og handelsvarer",
      "price": "1–3 kroner",
      "load": 1,
      "note": "Spillederens valg; tyvegods selges for en fjerdedel.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    },
    {
      "id": "toyrull-silke",
      "name": "Tøyrull av silke eller purpurull",
      "category": "Plyndringsgods og handelsvarer",
      "price": "2 kroner",
      "load": 1,
      "note": "Statusvare; fargen er verdt mer enn stoffet.",
      "auditStatus": "ny",
      "sourceTable": 34,
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf"
    }
  ],
  "actions": [
    {
      "id": "angrip",
      "name": "Angrip",
      "roll": "Stål + Strid",
      "text": "Slå Stål + Strid. Ved suksess gjør våpenet sin Vold.",
      "auditStatus": "verified"
    },
    {
      "id": "manover",
      "name": "Manøver",
      "roll": "passende",
      "text": "Slå et passende kast, vanligvis Stål + Strid i nærkamp. Ved suksess gjør du ingen vanlig skade, men påfører én passende tilstand fra 6.3.",
      "auditStatus": "verified"
    },
    {
      "id": "hold-vakt",
      "name": "Hold vakt",
      "roll": "-",
      "text": "Få én ekstra forsvarsreaksjon som varer til din neste aktivering. Den kan brukes til å Blokkere for en nær alliert.",
      "auditStatus": "verified"
    },
    {
      "id": "trekk-pusten",
      "name": "Trekk pusten",
      "roll": "-",
      "text": "Gjenvinn 2 Pust dersom du ikke er i nærkamp eller under direkte press.",
      "auditStatus": "verified"
    },
    {
      "id": "bruk-utstyr",
      "name": "Bruk utstyr",
      "roll": "passende",
      "text": "Drikk, kast, tenn, reparer, stabiliser eller bruk et verktøy.",
      "auditStatus": "verified"
    },
    {
      "id": "trolldom",
      "name": "Trolldom",
      "roll": "Vilje + Mysterier",
      "text": "Utfør et Tegn straks eller start en Besvergelse som utløses ved begynnelsen av din neste aktivering.",
      "auditStatus": "verified"
    },
    {
      "id": "beredskap",
      "name": "Beredskap",
      "roll": "-",
      "text": "Erklær en konkret utløser. Handlingen skjer rett før utløseren senere i omgangen; ellers går den tapt.",
      "auditStatus": "verified"
    }
  ],
  "ruleArticles": [
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ekko",
        "kritisk",
        "fummel",
        "suksess"
      ],
      "related": [
        "grunnkast",
        "vanskelighet"
      ],
      "pageRefs": [
        "s. 6"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Kritisk lesning",
          "bullets": [
            "Hovedkast 1: slå én ekstra T12. Er ekkoet lik eller under samlet mål, er utfallet kritisk suksess. Ellers er det vanlig suksess.",
            "Hovedkast 12: slå én ekstra T12. Er ekkoet over samlet mål, er utfallet kritisk feil. Ellers er det vanlig feil.",
            "På Lett og Vanskelig er det bare den beholdte terningen som kan utløse ekko.",
            "Triviell lykkes med mindre 12 bekreftes som kritisk feil. Umulig lykkes bare når 1 bekreftes som kritisk suksess."
          ]
        }
      ],
      "id": "ekko",
      "title": "Ekko og kritiske utfall",
      "group": "Grunnregler",
      "summary": "Bare hovedkast på beholdt 1 eller 12 utløser ekko. Ekkokast utløser aldri nytt ekko."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "kast",
        "klokke",
        "ferdighet",
        "t12"
      ],
      "related": [
        "ekko",
        "vanskelighet",
        "rene-egenskapskast",
        "ferdigheter"
      ],
      "pageRefs": [
        "s. 6"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Les klokken",
          "bullets": [
            "Egenskapen fyller sektorene fra 1 til egenskapsverdien.",
            "Ferdigheten fortsetter fra neste sektor og fyller like mange nye felt som ferdighetsverdien.",
            "Et ordinært resultat lik eller under samlet mål lykkes.",
            "Sektor 12 er alltid mislykket, selv om ressursklokker kan ha kapasitet 12."
          ]
        },
        {
          "title": "Eksempel",
          "bullets": [
            "Stål 5 og Strid 3 fyller sektor 1-8. Resultat 1-8 lykkes, 9-11 feiler, og 12 er alltid feil.",
            "Ferdigheter kobles ikke fritt til egenskaper fra kast til kast. Hver ferdighet har én fast egenskap."
          ]
        }
      ],
      "id": "grunnkast",
      "title": "Handlingskast og ferdighetsklokke",
      "group": "Grunnregler",
      "summary": "En ferdighetsklokke er én sammenhengende suksessbue fra 1: først egenskapsfelt, deretter ferdighetsfelt."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "hurtigreferanse",
        "oppslag",
        "v0.49"
      ],
      "related": [
        "spill-pa-ett-minutt",
        "grunnkast",
        "vanskelighet",
        "rene-egenskapskast",
        "kamp",
        "farer",
        "magi",
        "klokkene",
        "soner-forflytning"
      ],
      "pageRefs": [
        "v0.49 s. 32–35"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Hurtigreferanse",
          "columns": [
            "Tema",
            "Regel"
          ],
          "rows": [
            [
              "Handlingskast",
              "T12. Mål = fast egenskap + ferdighet; 1-mål lykkes, og 12 mislykkes alltid."
            ],
            [
              "Rene egenskapskast",
              "Bare når ingen ferdighet tydelig dekker handlingen. Hvis en ferdighet passer, brukes den selv om den er lav. Slå mot egenskapen alene, ett trinn lettere: Normal 2T12 lavest; Vanskelig 1T12; Lett 3T12 lavest."
            ],
            [
              "12",
              "Alltid feil på handlingskast."
            ],
            [
              "1 + ekko",
              "Kritisk suksess dersom ekkoet er lik eller under målet."
            ],
            [
              "12 + ekko",
              "Kritisk feil dersom ekkoet er over målet."
            ],
            [
              "Triviell / Lett / Normal / Vanskelig / Umulig",
              "Triviell feiler bare på bekreftet kritisk feil; Lett 2T12 lavest; Normal 1T12; Vanskelig 2T12 høyest; Umulig lykkes bare på bekreftet kritisk suksess."
            ],
            [
              "Pust",
              "Stål + List; starter full. Overskytende tvunget Pust-tap går til Blod; Pust som betales som kostnad gjør ikke det uten uttrykkelig regel. Kort pause krever faktisk trygghet."
            ],
            [
              "Blod",
              "Stål + Vilje; starter full; 0 betyr nedkjempet og døende. Overskytende Blod-tap ved 0 og nytt Blod-tap mens figuren er døende gir dødsmerker. Første tidsbaserte dødsmerke kommer ved slutten av omgangen etter fallet, eller ved slutten av neste scene utenfor kamp (se 5.2)."
            ],
            [
              "Skygge / Skyggegrense",
              "Skygge starter på 0. Skyggegrense = List + Vilje. Ved halv Skyggegrense er figuren Merket: Gru-kast er Lette, men merket synes. Når Skygge når Skyggegrensen, er rollepersonen tapt og spilleren lager en ny."
            ],
            [
              "Initiativ",
              "Rolleperson: 1T6 + List. SLP eller skapning: 1T6 + Ini per initiativmarkør. Rull hver omgang og tell 12 → 1. En gruppe småfiender bruker én markør; hvert medlem handler på gruppens time."
            ],
            [
              "Treff",
              "Våpenets Vold mot Blod etter eventuell forsvarsreaksjon."
            ],
            [
              "Rustning",
              "Flytt inntil Vern skade fra Blod til Pust."
            ],
            [
              "Farer",
              "Farer beskrives med Styrke, Rammer, Tid og Varighet. Fall bruker Stål + Ferd. Passive farer bruker motstandskast mot Pust, Blod eller Skyggegrense; Håndverk kan hjelpe mot gift og sykdom."
            ],
            [
              "Kritisk treff",
              "+1 Vold, ignorer 1 Vern, våpentagg eller tilstand."
            ],
            [
              "Magi",
              "Betal Pust; slå Vilje + Mysterier. Tegn virker straks. Hold én Besvergelse til neste aktivering, eller løs den straks for 2 ekstra Pust. Vanlig feil på Tegn/Besvergelse kan tvinges gjennom for 1 Skygge + Bakslag; kritisk feil og ritekast kan ikke. Ritekast binder betalt Pust til klokken fullføres/tømmes (8.3)."
            ],
            [
              "Gru (fare)",
              "Slå et Mysterier-kast (Vilje + Mysterier), ikke vanlig motstandskast. Feil gir Instinkt eller Skygge; suksess i Mysterier-feltene kan avsløre binding, svakhet eller sannhet."
            ],
            [
              "Stor fiende",
              "Flere Blodringer og flere initiativmarkører."
            ],
            [
              "Penger",
              "12 bit = 1 mark; 5 mark = 1 skokk; 12 mark = 1 krone."
            ],
            [
              "Startkapital",
              "1 krone + Rang mark + 6 bit; vanlige klær, enkel pung og ett personlig minne er gratis. Kjøp resten i Appendiks A."
            ],
            [
              "Tilstander",
              "Nede, Avvæpnet, Presset, Fastholdt og Utsatt er standard kamp-tilstander; se 6.3."
            ],
            [
              "Forsvarsreaksjon",
              "Én per omgang, koster 1 Pust, mål høyst 6: Dukke unna med Stål + Ferd; Blokkere med Stål + Strid. Ved feil kan Vern ikke flytte skaden."
            ],
            [
              "Last",
              "Tynget når Last er høyere enn gjeldende Pust; sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
            ],
            [
              "Spillederverktøy",
              "Kast når utfallet er usikkert og konsekvensen interessant. Feil endrer posisjon, tid, ressurser, fare, rykte eller kontroll. Bruk klokker 6, 12, 24, 60 og 144 for press."
            ],
            [
              "Erfaring",
              "Standard: tre vurderinger fra 1-4, summer, del på 3 og avrund. Alternativ: 1 erfaring for deltakelse; +1 for Rollefasthet, +1 for Meningsfullt valg og +1 for Samspill."
            ],
            [
              "Heling",
              "Naturlig heling gir 1 Blod per dag dersom figuren tar det med ro. Behandlet heling: suksess gir 2 Blod, kritisk suksess 4 Blod, feil gir ingen heling, og kritisk feil gjør at pasienten mister 2 Blod."
            ],
            [
              "Særpreg",
              "To startvalg er gratis. Etter start teller Særpreg og Hemmeligheter på samme progressive spor: 6, 12, 24, 48 erfaring."
            ],
            [
              "Slitt og Ødelagt",
              "Slitt utstyr mister en fordel etter 11.3; ny skade gjør det Ødelagt. Reparasjon krever alltid Vilje + Håndverk og er Vanskelig uten riktig verktøy eller under press."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Kjerne",
          "bullets": [
            "12 er alltid feil på handlingskast.",
            "Pust er det du kan bruke; Blod er det volden har gjort; Skygge viser hvor mørket har fått tak.",
            "Rollepersoner bruker List til initiativ; SLP-er og skapninger bruker Ini.",
            "Ved 0 Blod gir overskytende og nytt Blod-tap dødsmerker. Tidsbaserte merker begynner først neste omgang eller scene.",
            "Tegn virker straks, Besvergelser utløses ved begynnelsen av neste aktivering, og riter binder betalt Pust."
          ]
        }
      ],
      "id": "hurtigreferanse",
      "title": "Hurtigreferanse",
      "group": "Grunnregler",
      "summary": "Kompakt regeloversikt for bordbruk etter v0.49."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "vanskelighet",
        "grunnkast"
      ],
      "pageRefs": [
        "v0.49 kap. 3.4"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Retningslinje",
          "bullets": [
            "En enkel handling bør bare slås når en bekreftet katastrofe ville være spennende.",
            "En nesten umulig handling bør bare slås når en kritisk suksess faktisk kan endre scenen.",
            "Godt verktøy gjør ofte en handling mulig eller Lett; det gir ikke automatisk bonusfelt."
          ]
        }
      ],
      "id": "nar-skal-det-kastes",
      "title": "Når det skal kastes",
      "group": "Grunnregler",
      "summary": "Kast bare når utfallet er usikkert og konsekvensen er interessant."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "egenskap",
        "rent kast",
        "3T12",
        "2T12",
        "vanskelighet"
      ],
      "related": [
        "vanskelighet",
        "egenskap-stal",
        "egenskap-list",
        "egenskap-vilje",
        "egenskap-rang"
      ],
      "pageRefs": [
        "s. 7"
      ],
      "examples": [
        "En ren Normal Stål-prøve slås som 2T12 lavest. En ren Vanskelig Vilje-prøve slås som 1T12."
      ],
      "tables": [
        {
          "name": "Rent egenskapskast",
          "columns": [
            "Situasjon",
            "Kast",
            "Bruk"
          ],
          "rows": [
            [
              "Triviell",
              "Som vanlig",
              "Bare bekreftet kritisk feil ødelegger handlingen."
            ],
            [
              "Lett",
              "3T12, behold laveste",
              "Gunstige forhold, god posisjon eller enkel motstand."
            ],
            [
              "Normal",
              "2T12, behold laveste",
              "Vanlig usikker handling uten passende ferdighet."
            ],
            [
              "Vanskelig",
              "1T12",
              "Alvorlig hinder, press eller svak posisjon."
            ],
            [
              "Umulig",
              "Som vanlig",
              "Bare bekreftet kritisk suksess lykkes."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Begrenset bruk",
          "bullets": [
            "Hvis en ferdighet passer, brukes ferdigheten selv om den er lav.",
            "Klatring er Stål + Ferd, kamp er Stål + Strid, sniking er List + Tyveri og overtalelse er Rang + Skikk.",
            "Bruk rene egenskapskast for rå kraft, instinkt, vilje, nærvær eller utholdenhet når ingen ferdighet passer.",
            "Bare beholdt terning kan utløse ekko."
          ]
        }
      ],
      "id": "rene-egenskapskast",
      "title": "Rene egenskapskast",
      "group": "Grunnregler",
      "summary": "Rene egenskapskast brukes bare når ingen ferdighet passer, og behandles ett trinn lettere enn situasjonen ellers ville vært."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "intro",
        "kjerne",
        "t12",
        "blod og bronse"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "rene-egenskapskast",
        "sekundaere",
        "kamp",
        "farer",
        "magi",
        "klokkene",
        "soner-forflytning"
      ],
      "pageRefs": [
        "s. 2"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Hurtig kjerne",
          "columns": [
            "Tema",
            "Kort regel"
          ],
          "rows": [
            [
              "Kast",
              "T12 mot fast klokke; 12 feiler alltid."
            ],
            [
              "Lett",
              "2T12, behold laveste."
            ],
            [
              "Vanskelig",
              "2T12, behold høyeste."
            ],
            [
              "Ren egenskap",
              "Bruk bare uten passende ferdighet; ett trinn lettere."
            ],
            [
              "Magi",
              "Hemmeligheter koster Pust og bruker Vilje + Mysterier."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Kjernen",
          "bullets": [
            "Slå T12 mot en fast ferdighetsklokke. Egenskapen fyller først, ferdigheten fortsetter, og 12 er alltid feil.",
            "Lett er 2T12 og behold laveste. Vanskelig er 2T12 og behold høyeste. Bare den beholdte terningen kan utløse ekko.",
            "Rene egenskapskast brukes bare når ingen ferdighet passer, og behandles ett trinn lettere enn situasjonen ellers ville vært.",
            "Pust = Stål + List, Blod = Stål + Vilje, Skyggegrense = List + Vilje.",
            "Rollepersoner ruller initiativ med 1T6 + List; SLP-er bruker 1T6 + Ini. Klokken telles fra 12 ned til 1.",
            "Ved 0 Blod er figuren døende. Overskytende og nytt Blod-tap gir dødsmerker; første tidsmerke kommer ved slutten av neste omgang eller scene.",
            "Et Tegn eller en Besvergelse med vanlig feil kan tvinges gjennom for 1 Skygge og Bakslag. Kritisk feil og ritekast kan ikke tvinges gjennom."
          ]
        }
      ],
      "id": "spill-pa-ett-minutt",
      "title": "Spillet på ett minutt",
      "group": "Grunnregler",
      "summary": "Skokk T12: Blod & Bronse bruker faste klokker, få tall, dødelig vold og farlig trolldom."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "intro",
        "rollespill",
        "scene",
        "kamp",
        "omgang"
      ],
      "related": [
        "spill-pa-ett-minutt",
        "klokkene",
        "kamp"
      ],
      "pageRefs": [
        "s. 5"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Tid i spillet",
          "columns": [
            "Tid i spillet"
          ],
          "rows": [
            [
              "Økt: Ett spillemøte rundt bordet. Et eventyr er én sammenhengende historie eller oppgave. Scene: Et sammenhengende spillforløp med samme umiddelbare mål eller press. Spillederen avgjør når scenen skifter. Et kort avbrudd eller det å gå ut og inn av et rom begynner ikke en ny scene. Kamp: Ett sammenhengende voldsoppgjør, normalt innenfor én scene. Omgang: Én full nedtelling fra initiativtime 12 til 1. Deretter begynner en ny omgang, og virkninger som kan brukes én gang per omgang blir tilgjengelige igjen. Initiativtime: Ett felt på initiativklokken. Det angir rekkefølgen i kampen og betyr ikke seksti minutter."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Hva er rollespill?",
          "bullets": [
            "Spillederen beskriver verden, menneskene og farene. Hver spiller fører én rolleperson og beskriver hva denne forsøker å gjøre.",
            "Når utfallet er usikkert og noe står på spill, brukes reglene og terningene. Ellers beskriver spillederen hva som skjer.",
            "En scene har samme umiddelbare mål eller press. En kamp er ett sammenhengende voldsoppgjør, normalt innenfor én scene."
          ]
        }
      ],
      "id": "hva-er-rollespill",
      "title": "Hva er rollespill?",
      "group": "Grunnregler",
      "summary": "Kort innføring i samtalen rundt bordet og forskjellen på økt, scene, kamp, omgang og initiativtime."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "grunnkast",
        "riter",
        "klokkene"
      ],
      "pageRefs": [
        "v0.49 kap. 1"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Tall og funksjon",
          "columns": [
            "Tall",
            "Funksjon i spillet"
          ],
          "rows": [
            [
              "6",
              "Øvre verdi for grunnegenskaper; små ressurser og korte delskalaer."
            ],
            [
              "12",
              "Hovedterning, ferdighetsklokke, ressursklokke og kampens initiativklokke."
            ],
            [
              "24",
              "Døgn, reiser, mindre riter og to omløp av en tolvdelt skive."
            ],
            [
              "60",
              "Store riter, ekspedisjoner, kultplaner og fem tolvdeler."
            ],
            [
              "144",
              "T12 × T12: ekkokast, orakler og kosmiske kombinasjoner."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Designbruk",
          "bullets": [
            "6 er menneskelig øvre grense for grunnegenskaper.",
            "12 er hovedterning, klokke og initiativklokke.",
            "24 og 60 brukes når tid, reise, riter eller store planer trenger lengre klokker.",
            "144 oppstår når T12-kastet får T12-ekko."
          ]
        }
      ],
      "id": "tallene",
      "title": "Tallene 6, 12, 24, 60 og 144",
      "group": "Grunnregler",
      "summary": "Skokk bruker få faste tall som skala for mennesker, klokker, riter og kosmiske kombinasjoner."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "klokke",
        "regellesing",
        "ressurs"
      ],
      "related": [
        "tallene",
        "grunnkast",
        "sekundaere",
        "initiativ"
      ],
      "pageRefs": [
        "v0.49 Slik leser du boka",
        "v0.49 Klokkene i spillet"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Klokketyper",
          "columns": [
            "Klokke",
            "Bruk"
          ],
          "rows": [
            [
              "6 felt",
              "Små ressurser, korte delskalaer og stramme nedtellinger."
            ],
            [
              "12 felt",
              "T12-kast, ressursklokker, ferdigheter og initiativ."
            ],
            [
              "24/60/144 felt",
              "Reiser, riter, ekspedisjoner, kultplaner og kosmiske kombinasjoner."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Slik leser du reglene",
          "bullets": [
            "Reglene er skrevet som korte prosedyrer. Når noe er usikkert, finn først klokke, kast og konsekvens.",
            "Eksempler viser normal bruk, ikke ekstra unntak.",
            "SL kan hoppe til oppslagene for kamp, farer, magi og utstyr etter behov."
          ]
        },
        {
          "title": "Klokker",
          "bullets": [
            "En klokke er en skive med faste felt som viser ressurser, fremdrift eller press.",
            "Pust og Blod tømmes; Skygge fylles.",
            "Initiativklokken telles fra 12 ned til 1."
          ]
        }
      ],
      "id": "klokkene",
      "title": "Slik leser du boka og klokkene i spillet",
      "group": "Grunnregler",
      "summary": "v0.49 presiserer hvordan boka leses og hvordan klokker brukes som ressurser, press og initiativ."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ordliste",
        "oppslag"
      ],
      "related": [
        "klokkene",
        "sekundaer-blod",
        "sekundaer-skygge",
        "gru",
        "kamp"
      ],
      "pageRefs": [
        "v0.49 Ordliste"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Ordliste",
          "columns": [
            "Begrep",
            "Forklaring"
          ],
          "rows": [
            [
              "Bakslag",
              "Det som skjer ved kritisk feil, eller når et Tegn eller en Besvergelse med vanlig feil tvinges gjennom."
            ],
            [
              "Besvergelse",
              "Hemmelighet som normalt startes på din aktivering og utløses ved begynnelsen av din neste aktivering."
            ],
            [
              "Dødsmerker",
              "Fyller tapte felt i Blod-klokken. Overskytende Blod-tap ved 0 og nytt Blod-tap mens figuren er døende gir merker. Full dødsklokke er død."
            ],
            [
              "Gru",
              "Særskilt fare som prøves med et Mysterier-kast (Vilje + Mysterier). Feil gir Instinkt eller Skygge."
            ],
            [
              "Ini",
              "SLP-ens og skapningens tillegg til 1T6 på initiativklokken."
            ],
            [
              "Instinkt",
              "Reaksjonen på et feilet Gru-kast: Frys, Flykt, Raseri eller Søk ly."
            ],
            [
              "Vern",
              "Rustningens evne til å flytte skade fra Blod til Pust."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Kjernen",
          "bullets": [
            "Pust er det du kan bruke. Blod er det volden har gjort med deg. Skygge viser hvor langt mørket har fått tak i deg.",
            "Når Skygge når Skyggegrensen, er rollepersonen tapt.",
            "Klokken viser når du handler; Dukke unna og Blokkere avgjør om stålet når frem, og 12 er alltid farlig."
          ]
        }
      ],
      "id": "ordliste",
      "title": "Ordliste",
      "group": "Grunnregler",
      "summary": "Korte definisjoner for de viktigste begrepene i v0.49."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "lett",
        "vanskelig",
        "triviell",
        "umulig",
        "normal"
      ],
      "related": [
        "grunnkast",
        "ekko",
        "rene-egenskapskast"
      ],
      "pageRefs": [
        "s. 6"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Vanskelighetsgrader",
          "columns": [
            "Grad",
            "Kast",
            "Bruk"
          ],
          "rows": [
            [
              "Triviell",
              "1T12; bare kritisk feil stopper deg",
              "Handlingen lykkes med mindre hovedkast 12 og ekko over målet bekrefter kritisk feil."
            ],
            [
              "Lett",
              "2T12, behold laveste",
              "Tydelig overtak, godt verktøy, hjelp eller et svært stort mål."
            ],
            [
              "Normal",
              "1T12",
              "Vanlig farlig eller usikker handling."
            ],
            [
              "Vanskelig",
              "2T12, behold høyeste",
              "Alvorlig hinder, press, mørke, svak posisjon eller lite mål."
            ],
            [
              "Umulig",
              "1T12; bare kritisk suksess lykkes",
              "Handlingen lykkes bare på hovedkast 1 og ekko lik eller under målet."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Når brukes de?",
          "bullets": [
            "Kast bare når utfallet har interessant konsekvens.",
            "Triviell brukes når handlingen nesten sikkert lykkes, men katastrofe fortsatt er dramatisk mulig.",
            "Umulig brukes når bare et mirakel fortsatt kan lykkes.",
            "Et godt verktøy gjør ofte handlingen mulig eller Lett; det gir ikke automatisk bonusfelt.",
            "Ved enkel motstand gjør motpartens posisjon handlingen Lett eller Vanskelig i stedet for at begge alltid ruller."
          ]
        }
      ],
      "id": "vanskelighet",
      "title": "Vanskelighetsgrader",
      "group": "Grunnregler",
      "summary": "Triviell, Lett, Normal, Vanskelig og Umulig endrer hvordan kastet leses. Lett og Vanskelig opphever hverandre."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "egenskap",
        "List"
      ],
      "related": [
        "grunnkast",
        "ferdigheter",
        "ferdighet-jakt",
        "ferdighet-tyveri"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Grunnegenskaper",
          "columns": [
            "Egenskap",
            "Betydning"
          ],
          "rows": [
            [
              "Stål",
              "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
            ],
            [
              "List",
              "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
            ],
            [
              "Vilje",
              "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
            ],
            [
              "Rang",
              "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Hva den dekker",
          "bullets": [
            "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
          ]
        },
        {
          "title": "Faste ferdigheter",
          "bullets": [
            "Jakt: Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering.",
            "Tyveri: Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
          ]
        }
      ],
      "id": "egenskap-list",
      "title": "List",
      "group": "Grunnegenskaper",
      "summary": "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "egenskap",
        "Rang"
      ],
      "related": [
        "grunnkast",
        "ferdigheter",
        "ferdighet-skikk",
        "ferdighet-laere"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Grunnegenskaper",
          "columns": [
            "Egenskap",
            "Betydning"
          ],
          "rows": [
            [
              "Stål",
              "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
            ],
            [
              "List",
              "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
            ],
            [
              "Vilje",
              "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
            ],
            [
              "Rang",
              "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Hva den dekker",
          "bullets": [
            "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
          ]
        },
        {
          "title": "Faste ferdigheter",
          "bullets": [
            "Skikk: Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning.",
            "Lære: Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
          ]
        }
      ],
      "id": "egenskap-rang",
      "title": "Rang",
      "group": "Grunnegenskaper",
      "summary": "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "egenskap",
        "Stål"
      ],
      "related": [
        "grunnkast",
        "ferdigheter",
        "ferdighet-strid",
        "ferdighet-ferd"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Grunnegenskaper",
          "columns": [
            "Egenskap",
            "Betydning"
          ],
          "rows": [
            [
              "Stål",
              "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
            ],
            [
              "List",
              "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
            ],
            [
              "Vilje",
              "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
            ],
            [
              "Rang",
              "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Hva den dekker",
          "bullets": [
            "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
          ]
        },
        {
          "title": "Faste ferdigheter",
          "bullets": [
            "Strid: Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold.",
            "Ferd: Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
          ]
        }
      ],
      "id": "egenskap-stal",
      "title": "Stål",
      "group": "Grunnegenskaper",
      "summary": "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "egenskap",
        "Vilje"
      ],
      "related": [
        "grunnkast",
        "ferdigheter",
        "ferdighet-handverk",
        "ferdighet-mysterier"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Grunnegenskaper",
          "columns": [
            "Egenskap",
            "Betydning"
          ],
          "rows": [
            [
              "Stål",
              "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
            ],
            [
              "List",
              "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
            ],
            [
              "Vilje",
              "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
            ],
            [
              "Rang",
              "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Hva den dekker",
          "bullets": [
            "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
          ]
        },
        {
          "title": "Faste ferdigheter",
          "bullets": [
            "Håndverk: Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid.",
            "Mysterier: Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
          ]
        }
      ],
      "id": "egenskap-vilje",
      "title": "Vilje",
      "group": "Grunnegenskaper",
      "summary": "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Ferd",
        "Stål"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-stal"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "Stål: Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-ferd",
      "title": "Ferd",
      "group": "Ferdigheter",
      "summary": "Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "ferdighet-strid",
        "ferdighet-ferd",
        "ferdighet-jakt",
        "ferdighet-tyveri",
        "ferdighet-handverk",
        "ferdighet-mysterier",
        "ferdighet-skikk",
        "ferdighet-laere"
      ],
      "pageRefs": [
        "v0.49 kap. 2.2"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Ferdigheter og styrende egenskap",
          "columns": [
            "Egenskap",
            "Ferdighet",
            "Dekker"
          ],
          "rows": [
            [
              "Stål",
              "Strid",
              "Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold."
            ],
            [
              "Stål",
              "Ferd",
              "Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
            ],
            [
              "List",
              "Jakt",
              "Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering."
            ],
            [
              "List",
              "Tyveri",
              "Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
            ],
            [
              "Vilje",
              "Håndverk",
              "Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid."
            ],
            [
              "Vilje",
              "Mysterier",
              "Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
            ],
            [
              "Rang",
              "Skikk",
              "Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning."
            ],
            [
              "Rang",
              "Lære",
              "Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Fast kobling",
          "bullets": [
            "Hver grunnegenskap styrer nøyaktig to ferdigheter.",
            "Koblingen er en del av kjernesystemet og endres ikke fra kast til kast.",
            "Strid dekker også buer, armbrøster og kastevåpen når selve angrepet rulles.",
            "Klikk ferdighet for Normal slag; høyreklikk for vanskelighet og regelhjelp."
          ]
        }
      ],
      "id": "ferdigheter",
      "title": "Ferdigheter samlet",
      "group": "Ferdigheter",
      "summary": "Åtte brede ferdigheter er fast koblet til grunnegenskaper."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Håndverk",
        "Vilje"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-vilje"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "Vilje: Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-handverk",
      "title": "Håndverk",
      "group": "Ferdigheter",
      "summary": "Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Jakt",
        "List"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-list"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "List: Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-jakt",
      "title": "Jakt",
      "group": "Ferdigheter",
      "summary": "Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Lære",
        "Rang"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-rang"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "Rang: Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-laere",
      "title": "Lære",
      "group": "Ferdigheter",
      "summary": "Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Mysterier",
        "Vilje"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-vilje"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "Vilje: Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-mysterier",
      "title": "Mysterier",
      "group": "Ferdigheter",
      "summary": "Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Skikk",
        "Rang"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-rang"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "Rang: Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-skikk",
      "title": "Skikk",
      "group": "Ferdigheter",
      "summary": "Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Strid",
        "Stål"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-stal"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold.",
            "Buer, armbrøster og kastevåpen bruker Strid for selve skuddet eller kastet. List brukes når bakhold, posisjon eller skjul er hovedsaken."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "Stål: Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-strid",
      "title": "Strid",
      "group": "Ferdigheter",
      "summary": "Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ferdighet",
        "Tyveri",
        "List"
      ],
      "related": [
        "grunnkast",
        "vanskelighet",
        "egenskap-list"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når brukes denå",
          "bullets": [
            "Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
          ]
        },
        {
          "title": "Styrende egenskap",
          "bullets": [
            "List: Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
          ]
        },
        {
          "title": "Resultatbruk",
          "bullets": [
            "Resultat i egenskapsfelt viser rå kapasitet; resultat i ferdighetsfelt viser teknikk og erfaring.",
            "Ekstra gode resultater kan gi posisjon, tempo, informasjon eller redusert kostnad når fiksjonen støtter det."
          ]
        }
      ],
      "id": "ferdighet-tyveri",
      "title": "Tyveri",
      "group": "Ferdigheter",
      "summary": "Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "blod",
        "skade",
        "heling",
        "håndverk"
      ],
      "related": [
        "sekundaere",
        "angrep-og-skade",
        "ferdighet-handverk",
        "farer",
        "reaksjoner"
      ],
      "pageRefs": [
        "s. 11"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Døende",
          "bullets": [
            "Når Blod når 0, er figuren nede og døende. Overskytende Blod-tap blir straks dødsmerker.",
            "I kamp kommer første tidsbaserte dødsmerke ved slutten av omgangen etter fallet; deretter kommer ett ved slutten av hver omgang.",
            "Utenfor kamp kommer første tidsbaserte dødsmerke ved slutten av neste scene; deretter kommer ett per scene.",
            "Mens figuren er døende, gir hvert nytt poeng Blod-tap ett dødsmerke.",
            "For flere Blodringer brukes bare siste ring som dødsklokke. Tidligere brutte ringer teller ikke."
          ]
        },
        {
          "title": "Stabilisering og heling",
          "bullets": [
            "Stabilisering stanser tidsbaserte dødsmerker, men ikke merker fra nytt Blod-tap.",
            "Minst 1 gjenvunnet Blod fjerner alle dødsmerker. Figuren kan handle fra neste initiativtime, men er fortsatt Nede.",
            "Naturlig heling gir 1 Blod per døgn med ro.",
            "Behandlet heling gjenoppretter 2 Blod ved suksess. Kritisk suksess gjenoppretter 4 Blod. Feil gir ingen heling, og kritisk feil gjør at pasienten mister 2 Blod.",
            "Behandlet heling kan bare forsøkes én gang per figur per døgn."
          ]
        },
        {
          "title": "Dødsstøt",
          "bullets": [
            "Å drepe en hjelpeløs figur i kaldt blod krever et Vilje-kast. Ved feil nøler du og kan ikke forsøke igjen i samme scene.",
            "Selve angrepet krever ikke kast etter et vellykket Vilje-kast. SL kan gjøre Vilje-kastet Lett, Vanskelig eller unødvendig ut fra ed, bakgrunn og forhold."
          ]
        }
      ],
      "id": "sekundaer-blod",
      "title": "Blod, skade og heling",
      "group": "Sekundære verdier",
      "summary": "Blod er faktisk skade. Ved 0 Blod er figuren døende og får dødsmerker til den stabiliseres eller får Blod tilbake."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "pust",
        "ressurs",
        "rustning",
        "trolldom"
      ],
      "related": [
        "sekundaere",
        "reaksjoner",
        "sekundaer-last",
        "magi",
        "farer"
      ],
      "pageRefs": [
        "s. 11"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Regelbruk",
          "bullets": [
            "Pust kan aldri gå under 0.",
            "Når en figur blir tvunget til å miste mer Pust enn den har igjen, går det overskytende tapet til Blod.",
            "Pust som betales som en kostnad går ikke videre til Blod eller Skygge med mindre regelen uttrykkelig tillater det.",
            "Rustning kan flytte skade fra Blod til Pust, men bare så langt det finnes Pust igjen.",
            "Trekk pusten gir 2 Pust dersom du ikke står i nærkamp eller under direkte press. En trygg kort pause fyller normalt Pust."
          ]
        }
      ],
      "id": "sekundaer-pust",
      "title": "Pust",
      "group": "Sekundære verdier",
      "summary": "Pust er kampstilling, utholdenhet, konsentrasjon og tilgjengelig kraft. Maks Pust = Stål + List."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "pust",
        "blod",
        "skygge",
        "ressurs"
      ],
      "related": [
        "sekundaer-pust",
        "sekundaer-blod",
        "sekundaer-skygge",
        "farer"
      ],
      "pageRefs": [
        "s. 5",
        "s. 11"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Avledede klokker",
          "columns": [
            "Klokke",
            "Formel",
            "Retning",
            "Betydning"
          ],
          "rows": [
            [
              "Pust",
              "Stål + List",
              "Starter full og tømmes",
              "Utholdenhet, kampstilling, raske anstrengelser, trolldom og skade rustning gjør om til utmattelse."
            ],
            [
              "Blod",
              "Stål + Vilje",
              "Starter full og tømmes",
              "Faktiske sår og hvor mye vold kroppen tåler før den går ned."
            ],
            [
              "Skygge",
              "Grense = List + Vilje",
              "Starter på 0 og fylles",
              "Vedvarende okkult påvirkning, forbannelser og det mørket tar fra deg."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Avledede klokker",
          "bullets": [
            "Pust = Stål + List. Blod = Stål + Vilje. Skyggegrense = List + Vilje.",
            "Pust og Blod kan ha kapasitet 12 selv om 12 alltid er feil på handlingskast.",
            "Når teksten sier Skygge, menes fylte felt. Når den sier Skyggegrense, menes maksimumsverdien.",
            "Skygge fjernes ikke av vanlig søvn. Når Skygge når grensen, er rollepersonen tapt."
          ]
        }
      ],
      "id": "sekundaere",
      "title": "Pust, Blod og Skygge",
      "group": "Sekundære verdier",
      "summary": "Pust og Blod starter fulle og tømmes; Skygge starter på 0 og fylles mot Skyggegrensen."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "skygge",
        "magi",
        "gru",
        "forbannelse"
      ],
      "related": [
        "sekundaere",
        "magi",
        "gru",
        "forbannede-steder"
      ],
      "pageRefs": [
        "s. 11"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Merket av mørket",
          "bullets": [
            "Skygge starter på 0 og fjernes ikke av vanlig søvn.",
            "Skyggegrense = List + Vilje.",
            "Når Skygge er lik eller over halvparten av Skyggegrensen, rundet opp, er figuren Merket.",
            "Gru-kast er Lette for den Merkede, men merket synes: dyr skyr figuren, barn gråter, og første sosiale kast mot fremmede i en scene kan være Vanskelig der merket er synlig."
          ]
        },
        {
          "title": "Tap av rolleperson",
          "bullets": [
            "Når Skygge når grensen, er rollepersonen tapt. Spilleren lager en ny rolleperson.",
            "Den tapte figuren kan senere vende tilbake som fiende, varsel, kultredskap eller tragisk etterspill."
          ]
        }
      ],
      "id": "sekundaer-skygge",
      "title": "Skygge",
      "group": "Sekundære verdier",
      "summary": "Skygge fylles av forbudt magi, kosmisk gru og forbannelser. Halv grense gjør figuren Merket; full grense gjør den tapt."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "angrep",
        "skade",
        "vold",
        "vern",
        "rustning",
        "skjold"
      ],
      "related": [
        "vapen-rustning",
        "reaksjoner",
        "sekundaer-blod",
        "sekundaer-pust",
        "tilstander"
      ],
      "pageRefs": [
        "v0.49 s. 15–18"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Vold",
          "columns": [
            "Vold",
            "Typisk våpen"
          ],
          "rows": [
            [
              "1",
              "Neve, spark, grep og andre Ublodige angrep."
            ],
            [
              "2",
              "Kniv, kølle, improvisert våpen, kastespyd, slynge, kastkniv og mindre bitt."
            ],
            [
              "3",
              "Sverd, håndøks, spyd, stridskølle, kortbue og vanlige væpnede angrep."
            ],
            [
              "4",
              "Krigsbue, ridende lansestøt, løveangrep og andre kraftige angrep."
            ],
            [
              "5",
              "Storøks, tohåndssverd, pike eller hellebard, armbrøst og svært kraftig monsterangrep."
            ],
            [
              "6",
              "Beleiringsvåpen, kolossalt angrep eller særskilt destruktiv magi."
            ]
          ]
        },
        {
          "name": "Rustning",
          "columns": [
            "Rustning",
            "Vern",
            "Regel"
          ],
          "rows": [
            [
              "Lær, polstring, skinn",
              "1",
              "Kan flytte inntil 1 skade fra Blod til Pust."
            ],
            [
              "Brynje, skjell, brystplate",
              "2",
              "Kan flytte inntil 2 skade fra Blod til Pust."
            ],
            [
              "Tung brynje og plater",
              "3",
              "Kan flytte inntil 3 skade. Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Treff",
          "bullets": [
            "Angriperen slår normalt ett angrepskast. Forsvarer slår bare når en forsvarsreaksjon brukes.",
            "Vellykket Strid gjør våpenets Vold mot Blod.",
            "Legg sammen relevante tillegg, men endelig Vold er alltid 1–6.",
            "Mislykket forsvarsreaksjon lar ikke Vern flytte skade fra treffet.",
            "Kritisk treff gjør vanlig skade og gir ett tillegg: +1 Vold, ignorer 1 Vern, påfør en passende tilstand, eller bruk den kritiske effekten til Hogg, Stikk eller Knusende.",
            "Skudd mot et mål på nær avstand er Vanskelig hvis målet verken er Nede eller Utsatt."
          ]
        },
        {
          "title": "Rustning",
          "bullets": [
            "Vern flytter skade fra Blod til Pust så langt det finnes Pust igjen, med mindre en forsvarsreaksjon feilet.",
            "Hjelm kan bulkes for å annullere én kritisk tilleggseffekt.",
            "Skjold gir +1 Vern mot synlige angrep, gjør Blokkering Lett og kan knuses for å stoppe gjenværende Blod-skade."
          ]
        }
      ],
      "id": "angrep-og-skade",
      "title": "Angrep og skade",
      "group": "Konflikt",
      "summary": "Vellykket angrep gjør våpenets Vold mot Blod. Endelig Vold er alltid 1–6; Vern kan flytte skade til Pust når forsvaret ikke har feilet."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "reaksjon",
        "dukke unna",
        "blokkere",
        "skjold",
        "pust"
      ],
      "related": [
        "kamp",
        "sekundaer-pust",
        "ferdighet-ferd",
        "ferdighet-strid",
        "vapen-rustning"
      ],
      "pageRefs": [
        "s. 13"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Forsvarsreaksjoner",
          "columns": [
            "Reaksjon",
            "Kast",
            "Regel"
          ],
          "rows": [
            [
              "Dukke unna",
              "Stål + Ferd, mål høyst 6",
              "Ved suksess unngår du hele treffet og må straks vike til en nærliggende posisjon. Ved feil virker treffet fullt mot Blod, og Vern kan ikke flytte skaden. Ved kritisk feil blir du i tillegg Nede eller Utsatt."
            ],
            [
              "Blokkere",
              "Stål + Strid, mål høyst 6",
              "Krever trukket våpen eller skjold. Ved suksess tar Pust hele treffets skade etter reaksjonsprisen. Skade du ikke har Pust til går til Blod. Ved feil virker treffet fullt mot Blod, og Vern kan ikke flytte skaden."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Felles regel",
          "bullets": [
            "Reaksjonen brukes etter at et synlig angrep har truffet, men før skade fordeles.",
            "Betal 1 Pust, marker reaksjonen brukt, og slå kastet i tabellen.",
            "Målet for en forsvarsreaksjon er høyst 6. Er egenskap + ferdighet høyere enn 6, brukes 6 som mål, også for ekkokast.",
            "En mislykket forsvarsreaksjon er kostbar: treffet virker fullt mot Blod, og Vern kan ikke flytte skaden fra det treffet.",
            "Reaksjon mot kritisk treff er Vanskelig.",
            "Blokkering med skjold er Lett og kan brukes mot synlige Skudd-angrep.",
            "Hold vakt gir i praksis to forsvarsreaksjoner denne omgangen."
          ]
        }
      ],
      "id": "reaksjoner",
      "title": "Dukke unna og blokkere",
      "group": "Konflikt",
      "summary": "Viktige figurer har én forsvarsreaksjon per omgang. Målet er høyst 6, og mislykket forsvar lar ikke Vern flytte skade."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "initiativ",
        "list",
        "stål",
        "vilje",
        "rang",
        "1T6"
      ],
      "related": [
        "kamp",
        "egenskap-list",
        "egenskap-stal",
        "egenskap-vilje",
        "egenskap-rang"
      ],
      "pageRefs": [
        "s. 12"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Initiativ-egenskaper",
          "columns": [
            "Egenskap",
            "Når den kan brukes"
          ],
          "rows": [
            [
              "List",
              "Standard initiativ: reaksjon, årvåkenhet og timing."
            ],
            [
              "Stål",
              "Varslet stormløp, fysisk eksplosiv start eller brå voldelig fremrykning."
            ],
            [
              "Vilje",
              "Når alle handler under lammende gru, panikk eller overnaturlig press."
            ],
            [
              "Rang",
              "Organisert enhet som følger en leder eller kommando."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Hvem ruller hva?",
          "bullets": [
            "Rolleperson: 1T6 + List. SLP eller skapning: 1T6 + Ini for hver initiativmarkør.",
            "En gruppe småfiender ruller én gang med gruppens Ini og deler én markør. Hvert medlem handler på gruppens time og fører eget Pust og Blod.",
            "Initiativ rulles ved starten av hver omgang. På sin time kan en figur utsette til en lavere ledig time som ikke er passert."
          ]
        },
        {
          "title": "Situasjonsregel for rollepersoner",
          "bullets": [
            "List er standard. SL kan bruke Stål ved varslet stormløp, Vilje under lammende gru eller Rang for en organisert enhet som følger en leder.",
            "SLP-er bruker normalt alltid den faste Ini-verdien i profilen."
          ]
        },
        {
          "title": "Time 1 og Overrasket",
          "bullets": [
            "Ved kampstart plasseres en Overrasket figur på time 1 i stedet for å rulle.",
            "Figuren er Overrasket til den har handlet på time 1. Fra neste omgang ruller den normalt."
          ]
        }
      ],
      "id": "initiativ",
      "title": "Initiativklokken",
      "group": "Konflikt",
      "summary": "Rollepersoner bruker 1T6 + List; SLP-er og skapninger bruker 1T6 + Ini per initiativmarkør. Klokken telles fra 12 til 1."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "kamp",
        "runde",
        "handling",
        "avstand"
      ],
      "related": [
        "initiativ",
        "reaksjoner",
        "angrep-og-skade",
        "tilstander",
        "vapen-rustning",
        "soner-forflytning"
      ],
      "pageRefs": [
        "s. 12"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Handlinger i kamp",
          "columns": [
            "Handling",
            "Kort regel"
          ],
          "rows": [
            [
              "Angrip",
              "Slå Stål + Strid. Ved suksess gjør våpenet sin Vold."
            ],
            [
              "Manøver",
              "Slå et passende kast, vanligvis Stål + Strid i nærkamp. Ved suksess gjør du ingen vanlig skade, men påfører én passende tilstand fra 6.3."
            ],
            [
              "Hold vakt",
              "Få én ekstra forsvarsreaksjon som varer til din neste aktivering. Den kan brukes til å Blokkere for en nær alliert."
            ],
            [
              "Trekk pusten",
              "Gjenvinn 2 Pust dersom du ikke er i nærkamp eller under direkte press."
            ],
            [
              "Bruk utstyr",
              "Drikk, kast, tenn, reparer, stabiliser eller bruk et verktøy."
            ],
            [
              "Trolldom",
              "Utfør et Tegn straks eller start en Besvergelse som utløses ved begynnelsen av din neste aktivering."
            ],
            [
              "Beredskap",
              "Erklær en konkret utløser. Handlingen skjer rett før utløseren senere i omgangen; ellers går den tapt."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Omgang",
          "bullets": [
            "Rull initiativ ved starten av hver kampomgang.",
            "Lik time kan behandles som samtidige handlinger.",
            "På sin time kan en figur flytte inntil 2 meter og utføre én handling. Handlingen kan byttes mot inntil 12 meter bevegelse.",
            "En gruppe småfiender deler initiativmarkør, men hvert medlem før én handling og fører egne ressurser.",
            "Ved ny omgang får viktige figurer forsvarsreaksjonen tilbake."
          ]
        },
        {
          "title": "Trolldom i kamp",
          "bullets": [
            "Tegn utføres straks. En Besvergelse som startes nå, utløses ved begynnelsen av trollmannens neste aktivering."
          ]
        }
      ],
      "id": "kamp",
      "title": "Kamp og runder",
      "group": "Konflikt",
      "summary": "Kamp bruker initiativklokken fra 12 ned til 1, én handling per aktivering og sonene nær, kort og lang."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "moral",
        "småfiender",
        "kastmål",
        "gruppe"
      ],
      "related": [
        "kamp",
        "initiativ",
        "sl-slp-monster"
      ],
      "pageRefs": [
        "s. 14"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Når slås moral?",
          "bullets": [
            "Slå når lederen faller, halvparten er ute eller en overnaturlig trussel bryter inn.",
            "Slå 1T12 mot gruppens faktiske Kastmål. For en blandet gruppe brukes Kastmålet til den vanligste typen fiende.",
            "Feil betyr flukt, overgivelse eller tapt neste handling. Kritisk feil betyr panikk og oppløsning."
          ]
        }
      ],
      "id": "moral-og-smafiender",
      "title": "Moral og småfiender",
      "group": "Konflikt",
      "summary": "Småfiender deler initiativmarkør, men handler og fører Pust og Blod hver for seg; moral slås mot gruppens faktiske Kastmål."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "soner",
        "forflytning",
        "kamp",
        "avstand"
      ],
      "related": [
        "kamp",
        "initiativ",
        "reaksjoner",
        "last"
      ],
      "pageRefs": [
        "v0.49 kap. 6.2"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Soner",
          "columns": [
            "Sone",
            "Omtrent",
            "Bruk"
          ],
          "rows": [
            [
              "Nær",
              "Inntil 2 meter",
              "Armlengde, nærkamp, tett dekning eller en nær alliert."
            ],
            [
              "Kort",
              "Inntil 12 meter",
              "Samme rom, smug, gårdsplass, dekk eller tydelig skuddhold."
            ],
            [
              "Lang",
              "Inntil 24-36 meter",
              "Over gate, hall, skråning eller slaglinje."
            ],
            [
              "Utenfor scenen",
              "Lengre enn lang",
              "Krever egen forflytning, jakt eller ny sceneavklaring."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Forflytning",
          "bullets": [
            "Fri bevegelse er inntil 2 meter. En handling brukt på bevegelse gir inntil 12 meter.",
            "Sprint med Stål + Ferd gir inntil 24 meter ved suksess og 12 meter ved feil. På rutenett er én rute 2 meter.",
            "Farlig terreng, press eller Tynget gjør sprint Vanskelig.",
            "Å forlate nærkamp med en kampklar fiende gir fienden ett Lett angrep, med mindre Stål + Ferd lykkes."
          ]
        },
        {
          "title": "Forfølgelse",
          "bullets": [
            "Hver rolleperson får egen markør på sporet: innhentet – nær – kort – lang – unnsluppet. Start normalt på kort.",
            "SLP-en slår ikke. Rollepersonen slår et passende kast, vanligvis Stål + Ferd, mot vanskeligheten fra fart, terreng og situasjon.",
            "En flyktende rolleperson flytter mot unnsluppet ved suksess og mot innhentet ved feil; en jagende rolleperson gjør motsatt.",
            "Kritisk utfall flytter to steg. En suksess kan brukes til å flytte en allierts markør når handlingen faktisk hjelper."
          ]
        }
      ],
      "id": "soner-forflytning",
      "title": "Soner og forflytning",
      "group": "Konflikt",
      "summary": "Kampavstand er nær, kort og lang. Med kart er fri bevegelse 2 meter, en handling 12 meter og sprint opptil 24 meter."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "kamp",
        "vapen-rustning",
        "initiativ"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Arbeidsflyt",
          "bullets": [
            "Velg handling, våpen og eventuell rustning.",
            "Appen foreslår ferdighet, skade, vern og regeltekst.",
            "Resultatet kan rulles eller logges som konfliktjournal."
          ]
        }
      ],
      "id": "konflikt-assistent",
      "title": "Konfliktassistenten",
      "group": "Konflikt",
      "summary": "Konfliktfanen hjelper med handling, våpen, rustning, tilstand og logg uten å bli en full tracker."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "kamp",
        "angrep-og-skade",
        "vapen-rustning"
      ],
      "pageRefs": [
        "v0.49 s. 25"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Store skapninger: skala",
          "columns": [
            "Skala",
            "Blod",
            "Initiativmarkører"
          ],
          "rows": [
            [
              "Menneskelig",
              "Én avledet Blod-klokke",
              "1"
            ],
            [
              "Stor",
              "12 + 12",
              "2"
            ],
            [
              "Enorm",
              "12 + 12 + 12",
              "2–3"
            ],
            [
              "Kolossal",
              "Opptil fem ringer, totalt 60",
              "2–3"
            ]
          ]
        },
        {
          "name": "Krigselefant",
          "columns": [
            "Trekk",
            "Regel"
          ],
          "rows": [
            [
              "Blod",
              "12 | 12"
            ],
            [
              "Initiativ",
              "To markører: Støt og Tramp."
            ],
            [
              "Støt",
              "Vold 3, Lang, Pressende."
            ],
            [
              "Tramp",
              "Vold 3 mot flere tettstående mål."
            ],
            [
              "Tykk hud",
              "Våpen med Vold 1 gjør ikke Blod-skade uten kritisk treff eller et utsatt svakt punkt."
            ],
            [
              "Første Brudd",
              "Mister én markør, blir blind på én side, mister kontrollen eller får bevegelsen svekket."
            ],
            [
              "Andre Brudd",
              "Faller, flykter eller blir dødelig såret."
            ]
          ]
        },
        {
          "name": "Skip og byggverk",
          "columns": [
            "Del",
            "Når klokken brytes"
          ],
          "rows": [
            [
              "Rigg",
              "Skipet kan ikke seile eller unnslippe normalt."
            ],
            [
              "Mannskap",
              "Skipet overgir seg, mister angrep eller kan bordes."
            ],
            [
              "Ror",
              "Skipet kan ikke snu eller ramme kontrollert."
            ],
            [
              "Skrog, første ring",
              "Kraftig lekkasje og tap av fart."
            ],
            [
              "Skrog, andre ring",
              "Skipet synker eller blir vrak."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Flere Blodringer",
          "bullets": [
            "Store skapninger har flere Blodringer og kan ha flere initiativmarkører.",
            "Når en ring brytes, brukes den oppgitte Brudd-effekten før neste ring skades."
          ]
        },
        {
          "title": "Dødsklokke",
          "bullets": [
            "Bare den siste Blodringen brukes som dødsklokke. Tidligere brutte ringer teller ikke.",
            "Dødsmerker fyller bare tapte felt i den siste ringen; dødsklokken har normalt 12 felt.",
            "Når siste ring når 0, blir overskytende og senere Blod-tap dødsmerker etter de vanlige reglene."
          ]
        },
        {
          "title": "Beleiringsvåpen",
          "bullets": [
            "Når et beleiringsvåpen kan skade en levende skapning direkte, gjør det Vold 6."
          ]
        }
      ],
      "id": "store-skapninger",
      "title": "Store skapninger, skip og byggverk",
      "group": "Konflikt",
      "summary": "Store ting bruker flere Blodringer eller delklokker i stedet for bare menneskelig Blod."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "tilstand",
        "nede",
        "avvæpnet",
        "presset",
        "fastholdt",
        "utsatt"
      ],
      "related": [
        "kamp",
        "angrep-og-skade",
        "reaksjoner"
      ],
      "pageRefs": [
        "s. 13"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Tilstander",
          "columns": [
            "Tilstand",
            "Regel"
          ],
          "rows": [
            [
              "Nede",
              "Du ligger, kneler eller har mistet fotfestet. Å reise seg krever bevegelsen din. Angrep mot deg i nærkamp er Lett til du reiser deg."
            ],
            [
              "Avvæpnet",
              "Du mister våpenet, eller det havner ute av klar bruk. Å hente, trekke nytt eller få kontroll på det krever handling eller passende bevegelse."
            ],
            [
              "Presset",
              "Du mister rom, dekning eller initiativ. Din neste handling som krever ro, sikte eller konsentrasjon er Vanskelig."
            ],
            [
              "Fastholdt",
              "Du kan ikke flytte deg fritt. Dukke unna er umulig, og handlinger som krever bevegelse er Vanskelige eller umulige. Å bryte seg selv eller en nær alliert fri krever en handling og et passende kast, vanligvis Stål + Ferd. Ved suksess fjernes Fastholdt."
            ],
            [
              "Utsatt",
              "Du har mistet balanse, dekning, retning eller kampstilling. Det neste angrepet eller den neste manøveren mot deg før din neste aktivering er Lett. Deretter fjernes Utsatt. Hvis ingen utnytter tilstanden før din neste aktivering, fjernes den da."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Bruk",
          "bullets": [
            "En manøver gjør normalt ingen vanlig skade, men påfører én tilstand.",
            "Et kritisk treff kan også gi en tilstand som tilleggseffekt.",
            "Tilstander varer til de utnyttes, fjernes av handling eller ikke lenger gir mening i fiksjonen."
          ]
        }
      ],
      "id": "tilstander",
      "title": "Tilstander i kamp",
      "group": "Konflikt",
      "summary": "Manøvre og kritiske effekter kan påføre konkrete tilstander i stedet for eller i tillegg til skade."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "fall",
        "ferd",
        "blod",
        "nede"
      ],
      "related": [
        "farer",
        "ferdighet-ferd",
        "tilstander",
        "sekundaer-last"
      ],
      "pageRefs": [
        "s. 17"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Fallverdi",
          "columns": [
            "Høyde",
            "Eksempel",
            "Fallverdi"
          ],
          "rows": [
            [
              "1-2 m",
              "Lav mur, bord, vogn",
              "1"
            ],
            [
              "3-4 m",
              "Hest i fart, lav balkong, hustak",
              "2"
            ],
            [
              "5-8 m",
              "Ruinmur, mast, høy terrasse",
              "4"
            ],
            [
              "9-12 m",
              "Tårn, klippeavsats, tempeltrapp",
              "6"
            ],
            [
              "13-24 m",
              "Høyt tårn, bymur, fjellhylle",
              "8"
            ],
            [
              "25+ m",
              "Avgrunn, stup, fjellside",
              "12 eller Umulig"
            ]
          ]
        },
        {
          "name": "Fallutfall",
          "columns": [
            "Utfall",
            "Virkning"
          ],
          "rows": [
            [
              "Kritisk suksess",
              "Ingen skade ved Fallverdi 1-2; ellers halv skade. Figuren lander kontrollert."
            ],
            [
              "Suksess",
              "Halv Fallverdi i Blod, rund opp. Figuren er Nede."
            ],
            [
              "Feil",
              "Full Fallverdi i Blod. Figuren er Nede."
            ],
            [
              "Kritisk feil",
              "Full Fallverdi +2 i Blod, og noe brekker, mistes eller setter seg fast."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Regel",
          "bullets": [
            "Bestem Fallverdi når en figur faller langt nok til at det er farlig.",
            "Hvis figuren kan gripe tak, rulle med fallet, lande mykt eller dempe slaget, slå Stål + Ferd.",
            "Rustning hjelper ikke mot fall.",
            "Tung rustning, bundne hender eller høy Last gjør kastet Vanskelig.",
            "Tau, vann, sand, snø, markise eller bevisst hopp kan redusere Fallverdien ett trinn."
          ]
        }
      ],
      "id": "fall",
      "title": "Fall",
      "group": "Farer",
      "summary": "Fall bruker Fallverdi og, hvis figuren kan dempe slaget, Stål + Ferd."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "fare",
        "styrke",
        "rammer",
        "tid",
        "varighet"
      ],
      "related": [
        "motstandskast",
        "fall",
        "ild-rok-og-kvelning",
        "gift-og-sykdom",
        "sult-torst-kulde-hete",
        "gru",
        "forbannede-steder"
      ],
      "pageRefs": [
        "s. 16"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Faretrekk",
          "columns": [
            "Trekk",
            "Forklaring"
          ],
          "rows": [
            [
              "Styrke",
              "Hvor hardt faren rammer. Vanligvis 1-4."
            ],
            [
              "Rammer",
              "Hva faren skader eller fyller: Pust, Blod eller Skygge."
            ],
            [
              "Tid",
              "Når faren virker: straks, hver omgang, hver scene, hver time eller hver dag."
            ],
            [
              "Varighet",
              "Hvor lenge faren varer: én gang, til behandlet, til slukket, til unnsluppet eller til klokken fylles."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Fire trekk",
          "bullets": [
            "Styrke viser hvor hardt faren rammer, vanligvis 1–4.",
            "Rammer viser hva faren skader eller fyller: Pust, Blod eller Skygge.",
            "Tid viser når faren virker, og Varighet viser om den virker én gang eller gjentakende.",
            "Fall bruker vanligvis Stål + Ferd. Gru bruker et Mysterier-kast (Vilje + Mysterier), ikke vanlig motstandskast."
          ]
        }
      ],
      "id": "farer",
      "title": "Farer",
      "group": "Farer",
      "summary": "Farer dekker skade og press som ikke er vanlige våpenangrep: fall, ild, røyk, drukning, gift, sykdom, sult, kulde, hete, forbannelser og gru."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "forbannelse",
        "sted",
        "skygge",
        "stedsklokke"
      ],
      "related": [
        "farer",
        "motstandskast",
        "sekundaer-skygge",
        "magi"
      ],
      "pageRefs": [
        "s. 18"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Stedsklokke",
          "bullets": [
            "Styrke er vanligvis 1-3.",
            "Stedsklokken kan ha 6, 12 eller 24 felt.",
            "Vanlige utløsere er hvile på stedet, natt, blodutgytelse, brudd på tabu eller magibruk.",
            "Ved feil på motstandskast mot Skyggegrense får figuren Skygge lik Styrke, eller stedet markerer felt på sin klokke.",
            "Når klokken fylles, skjer stedets varsel: døde våkner, porter åpnes, kulten varsles eller terrenget forandres."
          ]
        }
      ],
      "id": "forbannede-steder",
      "title": "Forbannede steder",
      "group": "Farer",
      "summary": "Et forbannet sted har Styrke og en stedsklokke. Utløsere markerer klokken eller gir Skygge."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "gift",
        "sykdom",
        "svart lotus",
        "pest",
        "håndverk"
      ],
      "related": [
        "farer",
        "motstandskast",
        "ferdighet-handverk",
        "sekundaer-blod",
        "sekundaer-skygge"
      ],
      "pageRefs": [
        "s. 17-18"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Gifter",
          "columns": [
            "Gift",
            "Styrke",
            "Rammer",
            "Tid",
            "Varighet"
          ],
          "rows": [
            [
              "Svak sårgift",
              "1",
              "Blod",
              "Straks",
              "Én gang"
            ],
            [
              "Slangegift",
              "2",
              "Blod",
              "Straks; deretter hver time",
              "Gjentakende"
            ],
            [
              "Søvndråper",
              "2",
              "Pust",
              "Etter én scene",
              "Én gang; ved 0 Pust sovner offeret"
            ],
            [
              "Svart lotus",
              "3",
              "Pust",
              "Straks",
              "Ved feil også 1 Skygge"
            ],
            [
              "Demonblod",
              "2",
              "Skygge",
              "Straks",
              "Én gang; kritisk feil gir 2 ekstra Skygge"
            ]
          ]
        },
        {
          "name": "Sykdommer",
          "columns": [
            "Sykdom",
            "Styrke",
            "Klokke",
            "Motstand",
            "Symptom"
          ],
          "rows": [
            [
              "Sumpfeber",
              "1",
              "6",
              "Blod",
              "Mist 1 Pust; naturlig heling stanser det døgnet."
            ],
            [
              "Rød hoste",
              "2",
              "6",
              "Blod",
              "Mist 1 Blod; kamp og hard reise er Vanskelig neste døgn."
            ],
            [
              "Ørkenråte",
              "2",
              "12",
              "Blod",
              "Mist 1 Blod og 1 Pust."
            ],
            [
              "Gravpest",
              "3",
              "12",
              "Blod",
              "Mist 2 Pust og få 1 Skygge."
            ],
            [
              "Slangegudens merke",
              "2",
              "12",
              "Skyggegrense",
              "Få 1 Skygge; ved krise få 2 Skygge."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Gift",
          "bullets": [
            "Når giften virker, slå motstandskast mot giftens motstandsklokke.",
            "Gjentakende gift bruker en Giftklokke 6. Etter første virkning virker den igjen ved hvert intervall oppgitt under Tid.",
            "Marker 1 felt hver gang giften virker. Når klokken fylles, har giften gått sin gang.",
            "Vellykket behandling kan stoppe neste virkning; kritisk suksess avslutter giften."
          ]
        },
        {
          "title": "Sykdom",
          "bullets": [
            "Vanlig sykdom har klokke 6. Pest, forbannelser og demonisk smitte har klokke 12.",
            "Ved smitte slås motstandskast, vanligvis mot Blod. Feil markerer sykdomsklokken med Styrke.",
            "Deretter slås ett sykdomskast per døgn. Full hvile kan fjerne felt ved suksess.",
            "Når sykdomsklokken fylles, kommer krisen: figuren mister Blod lik Styrke og naturlig heling stanser."
          ]
        }
      ],
      "id": "gift-og-sykdom",
      "title": "Gift og sykdom",
      "group": "Farer",
      "summary": "Gift har Styrke, Rammer, Tid og Varighet. Sykdom bruker sykdomsklokke og døgnkast."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "gru",
        "instinkt",
        "skygge",
        "mysterier",
        "samle mot"
      ],
      "related": [
        "farer",
        "sekundaer-skygge",
        "ferdighet-mysterier",
        "ferdighet-skikk",
        "magi"
      ],
      "pageRefs": [
        "s. 18"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Gruverdier",
          "columns": [
            "Gru",
            "Eksempel"
          ],
          "rows": [
            [
              "1",
              "Vandrende lik, grotesk ritual, unaturlig stemme eller tydelig forbannelse."
            ],
            [
              "2",
              "Demon, levende statue, enorm menneskeetende slange eller umulig forvandling."
            ],
            [
              "3",
              "Utenomjordisk vesen, gammel gud eller en åpenbaring som bryter virkeligheten."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Når rulles Gru?",
          "bullets": [
            "Gru prøves ved første sanne åpenbaring, en ny umulig kraft eller en ny kosmisk sannhet; ikke automatisk hver omgang.",
            "Et bestått Gru-kast mot samme kilde gjelder resten av scenen til noe vesentlig nytt avslåres.",
            "Har figuren Mysterier 0, er målet lik Vilje. Mysterier gir kunnskap og fotfeste, ikke mot i seg selv."
          ]
        },
        {
          "title": "Utfall",
          "bullets": [
            "Suksess i Vilje-feltene: behold kontrollen og handle normalt uten kostnad.",
            "Suksess i Mysterier-feltene: behold kontrollen og still ett spørsmål om vesenets natur, binding eller svakhet.",
            "Kritisk suksess: som over, og styrk en alliert eller avslør en konkret svakhet.",
            "Feil: velg Instinkt eller Skygge. Kritisk feil gir begge.",
            "Instinkt: mist Pust lik Gru og velg Frys, Flykt, Raseri eller Søk ly. Skygge: handle fritt, men få 1 Skygge; ved Gru 3 får du 2.",
            "Figurer som er Merket av mørket slår Gru Lett, men merket gir sosialt ubehag når det synes."
          ]
        }
      ],
      "id": "gru",
      "title": "Gru og mørk påvirkning",
      "group": "Farer",
      "summary": "Gru er en særskilt fare og bruker et Mysterier-kast (Vilje + Mysterier), ikke vanlig motstandskast."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "ild",
        "røyk",
        "drukning",
        "kvelning",
        "syre"
      ],
      "related": [
        "farer",
        "motstandskast",
        "sekundaer-pust",
        "sekundaer-blod",
        "ferdighet-ferd"
      ],
      "pageRefs": [
        "v0.49 s. 19–20"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Ildstyrke",
          "columns": [
            "Styrke",
            "Eksempel"
          ],
          "rows": [
            [
              "1",
              "Glør, fakkel, svak syre."
            ],
            [
              "2",
              "Bål, kokende olje, alkymisk ild."
            ],
            [
              "3",
              "Husbrann, sterk syre, smeltet metall."
            ],
            [
              "4",
              "Magisk ild, demonisk flamme eller annen legendarisk fare."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Ild og etsende stoff",
          "bullets": [
            "Ild, syre og alkymisk ild har Styrke 1–4 og Rammer Blod.",
            "Faren virker straks og deretter hver omgang til den slukkes, vaskes bort eller fjernes.",
            "Når alkymisk ild treffer som våpen, erstatter Vold 3 den første farevirkningen; Styrke 2 virker fra neste omgang."
          ]
        },
        {
          "title": "Røyk, drukning og kvelning",
          "bullets": [
            "Når en figur ikke får puste, har faren Styrke 1–3 og Rammer Pust.",
            "Slå motstandskast hvert passende intervall.",
            "Overskytende tvunget Pust-tap går til Blod etter regelen for Pust."
          ]
        }
      ],
      "id": "ild-rok-og-kvelning",
      "title": "Ild, røyk og kvelning",
      "group": "Farer",
      "summary": "Ild og syre rammer Blod; røyk, drukning og kvelning rammer Pust."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "motstand",
        "pust",
        "blod",
        "skyggegrense",
        "fare"
      ],
      "related": [
        "farer",
        "sekundaer-pust",
        "sekundaer-blod",
        "sekundaer-skygge",
        "ferdighet-handverk"
      ],
      "pageRefs": [
        "s. 16"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Motstandsklokke",
          "columns": [
            "Fare",
            "Motstandsklokke"
          ],
          "rows": [
            [
              "Røyk, drukning, kvelning, bedøvelse, utmattelse",
              "Pust"
            ],
            [
              "Ild, syre, gift, feber, infeksjon, blodtap",
              "Blod"
            ],
            [
              "Forbannelse, lotusdrøm, demonisk smitte",
              "Skyggegrense"
            ]
          ]
        },
        {
          "name": "Utfall",
          "columns": [
            "Utfall",
            "Virkning"
          ],
          "rows": [
            [
              "Kritisk suksess",
              "Faren brytes eller unngås helt."
            ],
            [
              "Suksess",
              "Ingen virkning nå."
            ],
            [
              "Feil",
              "Faren virker normalt."
            ],
            [
              "Kritisk feil",
              "Faren virker dobbelt, eller virker én ekstra gang straks."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Lesning",
          "bullets": [
            "Når en fare angriper kroppen eller sjelen uten at rollepersonen aktivt bruker en ferdighet, slås motstandskast mot maksimumsverdien til riktig klokke.",
            "Faren skader gjeldende verdi dersom den virker.",
            "12 er alltid feil på kastet.",
            "Behandling, riktig utstyr, motgift, rent vann, varme, hvile eller dekning kan gjøre kastet Lett.",
            "Sult, kulde, skitt, hard reise, panikk eller manglende behandling kan gjøre kastet Vanskelig."
          ]
        }
      ],
      "id": "motstandskast",
      "title": "Motstandskast mot farer",
      "group": "Farer",
      "summary": "Motstandskast mot farer slås mot maksimumsverdien til riktig klokke, ikke mot gjeldende Pust eller Blod."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "sult",
        "tørst",
        "kulde",
        "hete",
        "reise"
      ],
      "related": [
        "farer",
        "motstandskast",
        "sekundaer-pust",
        "sekundaer-blod"
      ],
      "pageRefs": [
        "s. 18"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Styrke",
          "columns": [
            "Styrke",
            "Eksempel"
          ],
          "rows": [
            [
              "1",
              "Sulten, kald natt, lang dag uten hvile."
            ],
            [
              "2",
              "Tørst i ørken, vinterstorm, hard marsj uten mat."
            ],
            [
              "3",
              "Dødelig hete, isstorm, flere dager uten vann."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Over tid",
          "bullets": [
            "Feil gir tap av Pust lik Styrke; kritisk feil gir også 1 Blod.",
            "Naturlig heling stanser til figuren får hvile, mat, vann eller vern.",
            "Trygg hvile, mat, vann, varme eller ly kan gjøre neste kast Lett eller fjerne faren."
          ]
        }
      ],
      "id": "sult-torst-kulde-hete",
      "title": "Sult, tørst, kulde og hete",
      "group": "Farer",
      "summary": "Når mat, vann, varme eller ly mangler over tid, slås ett motstandskast per døgn mot Pust eller Blod."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "magi",
        "saerpreg"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Alle Hemmeligheter",
          "columns": [
            "Hemmelighet",
            "Kategori",
            "Pris / tid",
            "Virkning",
            "Bakslag"
          ],
          "rows": [
            [
              "Lotusdrømmen",
              "Tegn",
              "1 Pust / straks",
              "En sovende person svarer på et spørsmål i bilder.",
              "Personen våkner med et minne som ikke er sitt eget."
            ],
            [
              "Gravens stemme",
              "Tegn",
              "1 Pust / straks",
              "Still et lik ett spørsmål. Svaret kommer som bilde, navn eller tegn.",
              "Den døde stiller et krav tilbake."
            ],
            [
              "Askeskrift",
              "Tegn",
              "1 Pust / straks",
              "Skjult, brent eller visket tekst blir synlig et øyeblikk.",
              "Teksten endres og nevner trollmannen."
            ],
            [
              "Blodets retning",
              "Tegn",
              "1 Pust / straks",
              "En dråpe blod peker mot sin eier, slekt eller kilde.",
              "Blodet peker også tilbake."
            ],
            [
              "Hule øret",
              "Tegn",
              "1 Pust / straks",
              "Du hører gjennom dør, stein, jord eller kistelokk i noen åndedrag.",
              "Noe på den andre siden hører deg."
            ],
            [
              "Ormens hvisken",
              "Tegn",
              "1 Pust / straks",
              "Du kan stille én slange eller giftig småskapning et enkelt spørsmål.",
              "Den krever varme, blod eller et løfte."
            ],
            [
              "Sandens varsel",
              "Tegn",
              "1 Pust / straks",
              "Sand, støv eller aske viser ferske spor, skjult passasje eller nær fare.",
              "Sporene leder også noe mot deg."
            ],
            [
              "Tredje skygge",
              "Tegn",
              "1 Pust / straks",
              "Du ser om en person, ting eller dør er forbannet, besatt eller umenneskelig.",
              "Det du ser, ser deg."
            ],
            [
              "Voktertegnet",
              "Tegn",
              "1 Pust / straks",
              "Merk en dør, grav eller gjenstand; du vet om noen bryter merket før soloppgang.",
              "Merket varsler også den som bryter det."
            ],
            [
              "Sårseglet",
              "Tegn",
              "1 Pust / straks",
              "En blødning stanser til scenen er over, eller stabilisering blir Lett.",
              "Såret åpner seg; pasienten mister 1 Blod."
            ],
            [
              "Maskens sanne ansikt",
              "Tegn",
              "1 Pust / straks",
              "Du ser et glimt av sann form bak maske, forkledning, besettelse eller trolldom.",
              "Ansiktet ser ditt sanne begjær."
            ],
            [
              "Knokkelvarsel",
              "Tegn",
              "1 Pust / straks",
              "Kast bein, tenner eller småstein; spillederen sier om neste vei varsler blod, mørke eller løgn.",
              "Varselet er sant, men peker mot den farligste tolkningen."
            ],
            [
              "Den svarte vinden",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Slukker vanlige flammer og fyller området med støv, aske eller sand; syn gjennom området er Vanskelig.",
              "Vinden hvisker trollmannens navn til alle i mørket."
            ],
            [
              "Gravhånden",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Død jord, røtter eller likhender griper ett mål og gjør det Fastholdt.",
              "Hånden griper feil mål, eller slipper ikke etterpå."
            ],
            [
              "Jernslangen",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Tau, lenke, rem eller kjede vrir seg og binder, trekker eller låser.",
              "Den binder eieren eller nærmeste allierte."
            ],
            [
              "Slangens hud",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Når Besvergelsen utløses, får du Vern 2 resten av scenen. Har du rustning, bruker du den høyeste Vern-verdien; de legges ikke sammen. Skjold virker som vanlig.",
              "Huden sprekker; mist 1 Pust eller få et synlig slangemerke."
            ],
            [
              "Ormens gave",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Ett våpen, bitt eller kyss blir giftig; neste treff påfører Gift Styrke 2 mot Blod.",
              "Giften lekker inn i bæreren."
            ],
            [
              "Speilets løgn",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Et villig mål bærer en annens ansikt resten av scenen; speil og stille vann kan avsløre sannheten.",
              "Speilet beholder det falske ansiktet."
            ],
            [
              "Den døde kongens røst",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Ett menneskelig mål som frykter rang, ed eller forbannelse stanser, nøler eller kneler.",
              "Målet hører i stedet trollmannens sanne frykt."
            ],
            [
              "Nattens slør",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Et lite område dekkes av unaturlig skygge; skudd og leting gjennom sløret er Vanskelig.",
              "Noe annet kan se klart gjennom sløret."
            ],
            [
              "Bloddukkens tråd",
              "Besvergelse",
              "3 Pust / begynnelsen av neste aktivering",
              "Med blod, hår eller negl kan du tvinge ett mål til ett kort rykk, ord eller blikk.",
              "Tråden binder også trollmannens hånd."
            ],
            [
              "Idolets øye",
              "Besvergelse",
              "2 Pust / begynnelsen av neste aktivering",
              "Et idol, en maske eller en statue peker ut den som lyver, skjuler blodskyld eller bærer forbannelse.",
              "Idolet krever at løgnen straffes."
            ],
            [
              "Stjernegudens siste drøm",
              "Besvergelse",
              "3 Pust / begynnelsen av neste aktivering",
              "En fremmed relikvie viser ett mål en umenneskelig sannhet; målet møter Gru 2 eller blir Utsatt.",
              "Trollmannen ser også sin egen endelige skjebne og får 1 Skygge."
            ],
            [
              "Den tørre tørsten",
              "Besvergelse",
              "3 Pust / begynnelsen av neste aktivering",
              "Ett mål eller en liten gruppe mister Pust lik 2 og kjenner ørken, alder og død i kroppen.",
              "Trollmannen tørster etter blod eller vann til scenen slutter."
            ],
            [
              "Navnet som binder",
              "Rite",
              "Rite 12; sant navn og blod / Rite 12",
              "Bind en ånd, demon eller død skygge til et sted, menneske eller objekt.",
              "Bindingen virker, men vesenet får et krav."
            ],
            [
              "De tolv segl",
              "Rite",
              "Rite 12; voks, jern og ed / Rite 12",
              "Forsegl en dør, grav, kiste eller portal mot vanlige inntrengere.",
              "Noe blir forseglet på feil side."
            ],
            [
              "Sand som husker",
              "Rite",
              "Rite 12; stedets støv eller aske / Rite 12",
              "Stedet viser én viktig hendelse som skjedde der.",
              "Noen fra synet ser tilbake."
            ],
            [
              "Den døde konges råd",
              "Rite",
              "Rite 12; krone, bein eller navn / Rite 12",
              "Kall en gammel herskers skygge og still tre spørsmål.",
              "Skyggen krever at ett råd følges."
            ],
            [
              "Sjøens løfte",
              "Rite",
              "Rite 12; salt, blod og tau / Rite 12",
              "Bind vind eller strøm til én reise.",
              "Havet krever et navn før reisen slutter."
            ],
            [
              "Mørkvannets speil",
              "Rite",
              "Rite 24; sølv, mørkt vann og navn / Rite 24",
              "Se en navngitt person, gjenstand eller sal i et speil.",
              "Den andre siden kan se tilbake."
            ],
            [
              "Porten under månen",
              "Rite",
              "Rite 24; måneskinn, gravstøv og nøkkel / Rite 24",
              "Åpne en skjult vei gjennom ruin, fjell, grav eller glemt mur.",
              "Veien åpner også for noe som husker den gamle stien."
            ],
            [
              "Slangens bryllup",
              "Rite",
              "Rite 24; gift og villig blod / Rite 24",
              "Gi et villig mål et slangetrekk: hud, blikk, tunge eller bitt.",
              "Slangens vilje følger med."
            ],
            [
              "Kongens forbannelse",
              "Rite",
              "Rite 24; navn, jord og brutt ed / Rite 24",
              "Legg en forbannelse over en hersker, høvding, slekt eller bannerfører.",
              "Forbannelsen binder også trollmannen til slekten."
            ],
            [
              "Idolets appetitt",
              "Rite",
              "Rite 24; offer og relikvie / Rite 24",
              "Et idol avslører hvor en skatt, fiende eller hellig ting befinner seg.",
              "Idolet krever mer før det tier."
            ],
            [
              "Byens pestdrøm",
              "Rite",
              "Rite 60; svart lotus og byens navn / Rite 60",
              "En leir, bydel eller festning hjemsøkes av feber, mareritt og varsler.",
              "Drømmen følger én av deltakerne hjem."
            ],
            [
              "Den syvende port",
              "Rite",
              "Rite 60; stjernerett tid og offer / Rite 60",
              "Åpne, stenge eller forsegle en vei til et sted utenfor menneskenes verden.",
              "Noe rekker gjennom før porten lukkes."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Bruk",
          "bullets": [
            "Betal prisen og slå Vilje + Mysterier når virkningen er usikker eller farlig.",
            "Tegn virker straks, Besvergelser utløses ved begynnelsen av neste aktivering, og Riter bruker klokke.",
            "Bakslag skjer ved kritisk feil og når et Tegn eller en Besvergelse med vanlig feil tvinges gjennom."
          ]
        }
      ],
      "id": "hemmeligheter",
      "title": "Hemmeligheter",
      "group": "Magi",
      "summary": "Oppslagsartikkel for alle Hemmeligheter i v0.49 med pris, tid, virkning og Bakslag."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "magi",
        "hemmelighet",
        "mysterier",
        "pust",
        "skygge"
      ],
      "related": [
        "hemmeligheter",
        "riter",
        "sekundaer-pust",
        "sekundaer-skygge",
        "ferdighet-mysterier",
        "gru"
      ],
      "pageRefs": [
        "s. 19"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Magiens tider",
          "columns": [
            "Type",
            "Tid",
            "Omfang"
          ],
          "rows": [
            [
              "Tegn",
              "Straks på din time",
              "Sansing, små varsler, kort påvirkning eller diskret overnaturlig handling."
            ],
            [
              "Besvergelse",
              "Startes på din time; utløses ved begynnelsen av neste aktivering",
              "Kraftig virkning mot person, gruppe eller område."
            ],
            [
              "Rite",
              "Fremdriftsklokke 12, 24 eller 60",
              "Bindinger, forbannelser, åndekalling, vær, store porter og kampanjekrefter."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Grunnkast",
          "bullets": [
            "Hemmeligheter må finnes, læres, stjeles, arves eller kjøpes gjennom pakt.",
            "Betal Hemmelighetens pris i Pust og slå Vilje + Mysterier.",
            "Suksess virker. Kritisk suksess kan øke rekkevidde, varighet, antall mål eller Vold med 1.",
            "Ved feil er prisen betalt uten virkning. Kritisk feil gir minst 1 Skygge og Bakslag."
          ]
        },
        {
          "title": "Tvinge gjennom",
          "bullets": [
            "Et Tegn eller en Besvergelse med vanlig feil kan tvinges gjennom: få 1 Skygge, behandle kastet som vellykket og utløse Bakslag.",
            "Kritisk feil og ritekast kan ikke tvinges gjennom.",
            "Manglende Pust i grunnprisen kan bare erstattes med Blod eller Skygge når Hemmeligheten uttrykkelig tillater det."
          ]
        },
        {
          "title": "Besvergelser",
          "bullets": [
            "En vellykket Besvergelse holdes til begynnelsen av neste aktivering og utløses før bevegelse eller handling. Bare én kan holdes om gangen.",
            "Blod-skade mens den holdes krever at trollmannen mister den eller betaler 1 Pust.",
            "Besvergelsen kan utløses straks etter start for 2 ekstra Pust. Manglende ekstrakostnad kan betales punktvis med Blod eller Skygge."
          ]
        }
      ],
      "id": "magi",
      "title": "Magi og Hemmeligheter",
      "group": "Magi",
      "summary": "Magi består av bestemte Hemmeligheter, ikke en åpen spell-liste. De koster Pust og bruker Vilje + Mysterier."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "rite",
        "klokke",
        "12",
        "24",
        "60"
      ],
      "related": [
        "magi",
        "hemmeligheter",
        "sekundaer-skygge"
      ],
      "pageRefs": [
        "s. 20"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Riteklokke",
          "bullets": [
            "Mindre rite: 12 felt og ti minutter per kast. Alvorlig rite: 24 felt og én time per kast. Stor rite: 60 felt og ett døgn per kast.",
            "For hvert tidssteg leder én deltaker. Lederen betaler 1 Pust og slår Vilje + Mysterier; suksess fyller 2 felt og kritisk suksess 4.",
            "én hjelper med Mysterier 1+ kan betale 1 Pust for å gjøre kastet Lett.",
            "Pust betalt av leder og hjelper bindes til riten og kan ikke gjenvinnes før riten fullføres eller klokken tømmes.",
            "Feil fyller ingen felt. Kritisk feil gir minst 1 Skygge og Hemmelighetens Bakslag; riten fullføres ikke før klokken er full.",
            "Ved avbrudd beholdes fylte felt så lenge nøkkel og oppstilling er intakte; ellers tømmes klokken."
          ]
        }
      ],
      "id": "riter",
      "title": "Riter",
      "group": "Magi",
      "summary": "Riter bruker fremdriftsklokker på 12, 24 eller 60 felt og krever en konkret nøkkel."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "last",
        "tynget",
        "utstyr",
        "pust"
      ],
      "related": [
        "sekundaer-pust",
        "utstyr",
        "vapen-rustning"
      ],
      "pageRefs": [
        "s. 23"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Regel",
          "bullets": [
            "Legg sammen Last for alt utstyr som bæres.",
            "Ubelastet: Last er lik eller lavere enn gjeldende Pust.",
            "Tynget: Last er høyere enn gjeldende Pust.",
            "Tynget gjør sprint, svømming, krevende klatring og Dukke unna Vanskelig.",
            "Seks små gjenstander med Last 0 teller samlet som 1 Last."
          ]
        }
      ],
      "id": "sekundaer-last",
      "title": "Last og Tynget",
      "group": "Utstyr",
      "summary": "Rollepersoner har en tolvdelt Last-klokke. SLP-er bruker Last når profilen eller utstyret gjør det relevant; Tynget sammenlignes med gjeldende Pust."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "last",
        "tynget",
        "bæring"
      ],
      "related": [
        "sekundaer-last",
        "utstyr",
        "sekundaer-pust"
      ],
      "pageRefs": [
        "s. 23"
      ],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Regel",
          "bullets": [
            "Legg sammen Last for alt utstyr som bæres.",
            "Ubelastet: Last er lik eller lavere enn gjeldende Pust.",
            "Tynget: Last er høyere enn gjeldende Pust.",
            "Tynget gjør sprint, svømming, krevende klatring og Dukke unna Vanskelig.",
            "Seks små gjenstander med Last 0 teller samlet som 1 Last."
          ]
        }
      ],
      "id": "last",
      "title": "Last og Tynget",
      "group": "Utstyr",
      "summary": "Rollepersoner har en tolvdelt Last-klokke. SLP-er bruker Last når profilen eller utstyret gjør det relevant; Tynget sammenlignes med gjeldende Pust."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "penger",
        "handel",
        "bit",
        "mark",
        "skokk",
        "krone"
      ],
      "related": [
        "utstyr",
        "sekundaer-last"
      ],
      "pageRefs": [
        "s. 23"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Valører",
          "columns": [
            "Enhet",
            "Verdi",
            "Bruk"
          ],
          "rows": [
            [
              "Bit",
              "1",
              "Småmynt og daglige kjøp."
            ],
            [
              "Halvmark",
              "6 bit",
              "Praktisk halv mark-regning."
            ],
            [
              "Mark",
              "12 bit",
              "Vanlig sølv- eller vektenhet."
            ],
            [
              "Dobbeltmark",
              "24 bit",
              "Praktisk prissteg."
            ],
            [
              "Skokk",
              "5 mark = 60 bit",
              "Verdifull betaling, våpen og bestikkelser."
            ],
            [
              "Krone",
              "12 mark = 144 bit",
              "Formue, rustning, dyr og større handel."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Handel",
          "bullets": [
            "Vanlig brukt utstyr selges ofte for halv pris.",
            "Tyvegods eller vanskelig omsettelige varer kan gi omtrent en fjerdedel.",
            "300 løse mynter opptar 1 Last.",
            "Markedstilstand kan gi halv, normal eller dobbel pris.",
            "Startkapital er 1 krone + Rang mark + 6 bit. Vanlige klær, enkel pung og ett personlig minne er gratis."
          ]
        }
      ],
      "id": "penger-handel",
      "title": "Penger og handel",
      "group": "Utstyr",
      "summary": "Bit, mark, skokk og krone er felles regneenheter; lokal mynt kan tolkes etter metall og vekt."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "følge",
        "leiefolk",
        "rang",
        "slp",
        "moral"
      ],
      "related": [
        "penger-handel",
        "utstyr",
        "sl-slp-monster",
        "kamp"
      ],
      "pageRefs": [
        "v0.49 kap. 10.3"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Følge",
          "columns": [
            "Tema",
            "Regel"
          ],
          "rows": [
            [
              "Hva de er",
              "Leiesoldater, bærere, mannskap, tjenere og veivisere føres som SLP-er av SL."
            ],
            [
              "Verdier",
              "En følgesvenn har Kastmål, Blod, Vold, Vern og eventuelt ett særtrekk, men ikke eget rolleark, Særpreg eller egne klokker."
            ],
            [
              "Rangtak",
              "En rolleperson kan holde inntil Rang enkeltfølgesvenner lojale, eller inntil Rang grupper av mannskap eller soldater."
            ],
            [
              "Ordre",
              "En enkel og rimelig ordre er gratis. En farlig eller uventet ordre kan kreve Rang + Skikk."
            ],
            [
              "Moral",
              "Følget slår moral som andre; lønn, ære, bytte og behandling av sårede påvirker vanskelighet."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Profil",
          "bullets": [
            "En følgesvenn har Ini, Kastmål, Pust, Blod, Vold, Vern og eventuelt ett særtrekk. Last brukes når relevant.",
            "Pust og Blod kan føres som enkle tall; følgesvennen trenger ikke fullt rolleark eller rolleperson-Særpreg."
          ]
        },
        {
          "title": "Grupper",
          "bullets": [
            "Rang setter taket for enkeltfølgesvenner eller grupper som kan holdes lojale.",
            "En gruppe bruker én initiativmarkør, men hvert medlem handler på gruppens time og fører eget Pust og Blod."
          ]
        }
      ],
      "id": "folge-leiefolk",
      "title": "Følge og leiefolk",
      "group": "Utstyr",
      "summary": "Rang setter hvor mange følgesvenner eller grupper du kan holde lojale, og farlige ordre kan kreve Rang + Skikk."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "skapelse",
        "utstyr"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Startkapital",
          "bullets": [
            "Alle rollepersoner starter med 1 krone + Rang mark + 6 bit.",
            "Vanlige klær, en enkel pung og ett personlig minne fra bakgrunnen koster ingenting.",
            "Alt annet kjøpes fra prislistene i Appendiks A.",
            "Forbudt, sjeldent eller magisk utstyr krever SL-godkjenning ved start.",
            "En startfigur kan normalt ikke kjøpe én enkelt gjenstand dyrere enn 1 krone uten SL-godkjenning.",
            "Ubrukte penger føres på rollearket."
          ]
        }
      ],
      "id": "startutstyr",
      "title": "Startutstyr",
      "group": "Utstyr",
      "summary": "Startkapitalen er 1 krone + Rang mark + 6 bit, pluss vanlige klær, enkel pung og ett personlig minne."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "sekundaer-last",
        "vapen-rustning",
        "penger-handel",
        "slitasje-reparasjon"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Tilgang",
          "columns": [
            "Trinn",
            "Betydning"
          ],
          "rows": [
            [
              "– (vanlig)",
              "Finnes de fleste steder med håndverk eller marked; markedstilstanden avgjør prisen som normalt."
            ],
            [
              "By",
              "Krever by, tempel, hoff eller karavane. Utenfor slike miljøer er varen Knapp (dobbel pris) eller utilgjengelig."
            ],
            [
              "Sjelden",
              "Krever kontakt, læremester eller flaks; alltid minst Knapp, ofte en scene å oppdrive."
            ],
            [
              "Forbudt",
              "Krever smugler eller kontakt etter 10.2; kan ikke kjøpes ved start uten spillederens godkjenning."
            ]
          ]
        },
        {
          "name": "Kvalitet",
          "columns": [
            "Kvalitet",
            "Regel"
          ],
          "rows": [
            [
              "Dårlig",
              "Halv pris. Våpen og verktøy får Skjørt; annet utstyr kan svikte ved kritisk feil."
            ],
            [
              "Vanlig",
              "Oppgitt pris og linje."
            ],
            [
              "Mesterverk",
              "+2 prisnivåer. Gjør én relevant prøve Lett per scene når kvaliteten faktisk betyr noe."
            ]
          ]
        },
        {
          "name": "Prisnivåer",
          "columns": [
            "Pris",
            "Typisk betydning"
          ],
          "rows": [
            [
              "1 bit",
              "Småkjøp, enkel mat, lys, korte tjenester."
            ],
            [
              "3 bit",
              "Billig utstyr, enkel overnatting, små forbruksvarer."
            ],
            [
              "6 bit",
              "Vanlige dagsbehov, rasjoner, enkel proviant."
            ],
            [
              "1 mark",
              "Betydelig kjøp: dolk, verktøy, privat rom."
            ],
            [
              "2 mark",
              "Kostbart: skjold, bue, spesialistredskap."
            ],
            [
              "1 skokk",
              "Verdifullt: sverd, lett rustning, komplett sett."
            ],
            [
              "1 krone",
              "Formue: middels rustning, ridedyr, bok, sjelden ingrediens."
            ],
            [
              "Flere kroner",
              "Større aktivum: verksted, vogn, skip, luksus."
            ]
          ]
        },
        {
          "name": "Last",
          "columns": [
            "Last",
            "Tolkning"
          ],
          "rows": [
            [
              "0",
              "Lommeformat, klær eller småting. Seks slike teller samlet som 1 Last."
            ],
            [
              "1",
              "Kan pakkes eller bæres i én hånd."
            ],
            [
              "2",
              "Uhåndterlig eller tohåndsbåret."
            ],
            [
              "3",
              "Tungt for én person; slippes ofte før kamp."
            ],
            [
              "4+",
              "Gruppeutstyr, dyrelast eller kjøretøylast."
            ],
            [
              "–",
              "Bæres ikke: tjeneste, dyr, fast anlegg eller last på dyr og vogn."
            ]
          ]
        },
        {
          "name": "Leiefolk i kamp",
          "columns": [
            "Leiefolk",
            "Dagslønn",
            "Ini/Kastmål",
            "Pust/Blod",
            "Vold/Vern",
            "Særtrekk"
          ],
          "rows": [
            [
              "Bærer eller arbeidskar",
              "3 bit",
              "+2 / 4",
              "2 / 2",
              "1 / 0",
              "Slåss ikke; bærer 6 Last ekstra."
            ],
            [
              "Vakt, sjømann eller roer",
              "6 bit",
              "+2 / 5",
              "4 / 4",
              "3 / 1",
              "Skjold eller spyd."
            ],
            [
              "Leiesoldat",
              "1 mark",
              "+2 / 5",
              "4 / 4",
              "3 / 1",
              "Skjold eller spyd; holder linjen så lenge lønnen går."
            ],
            [
              "Veteran",
              "2 mark + del av byttet",
              "+3 / 7",
              "6 / 6",
              "3 / 2",
              "Forsvarsreaksjon (6.4)."
            ]
          ]
        },
        {
          "name": "Våpen v0.49",
          "columns": [
            "Våpen",
            "Pris",
            "Last",
            "Vold",
            "Tagger",
            "Bruk"
          ],
          "rows": [
            [
              "Armbrøst",
              "1 skokk",
              "2",
              "5",
              "Skudd; Langsom",
              "Lett å lære; må lades mellom skudd."
            ],
            [
              "Blåserør",
              "1 mark",
              "0",
              "–",
              "Skjult; Skudd",
              "Gjør ingen direkte skade og kan ikke få +Vold; et vellykket treff leverer én dose gift på målet."
            ],
            [
              "Harpun",
              "2 mark",
              "2",
              "3",
              "Kastbar; Fangende",
              "Mothaker og line; laget for storfisk og sjødyr."
            ],
            [
              "Håndøks",
              "2 mark",
              "1",
              "3",
              "Kastbar; Hogg",
              "Lett øks som også kan kastes."
            ],
            [
              "Improvisert våpen",
              "-",
              "1",
              "2",
              "Skjørt",
              "Løst bordbein, flaske, stol eller tilsvarende."
            ],
            [
              "Kastespyd",
              "1 mark",
              "1",
              "2",
              "Kastbar; Stikk",
              "Lett spyd for jakt og trefning."
            ],
            [
              "Kastkniver eller kastdarter, seks",
              "2 mark",
              "1",
              "2",
              "Skjult; Kastbar",
              "Belte eller hylster med seks blad eller darter."
            ],
            [
              "Kastnett",
              "1 mark",
              "1",
              "–",
              "Kastbar; Fangende",
              "Fanger i stedet for å skade; vektet arenautgave koster 2 mark."
            ],
            [
              "Klubbe eller kølle",
              "3 bit",
              "1",
              "2",
              "Knusende",
              "Trekølle, kampstav eller tung kjepp."
            ],
            [
              "Kniv eller dolk",
              "1 mark",
              "0",
              "2",
              "Skjult; Stikk",
              "Hverdagskniv, dirk eller smal dolk. Bronse- og jernutgaver har samme linje."
            ],
            [
              "Komposittbue",
              "1 skokk",
              "1",
              "3",
              "Skudd",
              "Horn og sene; bevegelse fra et ridedyr gjør ikke alene skuddet Vanskelig."
            ],
            [
              "Kort sverd",
              "1 skokk",
              "1",
              "3",
              "Stikk; Hogg",
              "Kort, tett kampblad; vanlig soldatvåpen i bronse eller jern."
            ],
            [
              "Kortbue",
              "2 mark",
              "1",
              "3",
              "Skudd",
              "Jakt- og trefningsbue."
            ],
            [
              "Krigsbue",
              "1 skokk",
              "2",
              "4",
              "Skudd; Tung",
              "Krever styrke og år med trening."
            ],
            [
              "Langkniv",
              "1 skokk",
              "1",
              "3",
              "Hogg; Stikk",
              "Lang enegget kniv eller svært kort sverd."
            ],
            [
              "Lanse",
              "1 skokk",
              "2",
              "3",
              "Lang; Rytter",
              "Bygget for stormløp fra hesteryggen."
            ],
            [
              "Lasso",
              "6 bit",
              "1",
              "–",
              "Kastbar; Fangende",
              "Krever tid og plass til å svinge."
            ],
            [
              "Neve, spark, grep",
              "-",
              "0",
              "1",
              "Ublodig",
              "Ubevæpnet nærkamp."
            ],
            [
              "Pike eller langspyd",
              "1 skokk",
              "2",
              "5",
              "Tung; Lang",
              "Formasjonsvåpen; nesten ubrukelig i trengsel."
            ],
            [
              "Pisk",
              "1 mark",
              "1",
              "1",
              "Ublodig; Lang; Fangende",
              "Rekker langt; flerreimede utgaver mangler Lang."
            ],
            [
              "Sandfylt kølle",
              "1 mark",
              "0",
              "1",
              "Skjult; Knusende; Ublodig",
              "Slår ut uten å drepe; populær blant vakter og bortførere."
            ],
            [
              "Slynge",
              "6 bit",
              "0",
              "2",
              "Skudd",
              "Billig og lett å skjule; stein finnes overalt."
            ],
            [
              "Spyd",
              "2 mark",
              "2",
              "3",
              "Lang; Stikk",
              "Verdens vanligste våpen; bronse- eller jernspiss på treask."
            ],
            [
              "Storøks",
              "1 skokk",
              "2",
              "5",
              "Tung; Hogg",
              "Tohåndsøks; lange krumme huggljåer bruker samme linje."
            ],
            [
              "Stridskølle",
              "2 mark",
              "1",
              "3",
              "Knusende",
              "Metall- eller steinhode på skaft; laget for kamp, ikke arbeid."
            ],
            [
              "Sverd, sabel eller krumsabel",
              "1 skokk",
              "1",
              "3",
              "Hogg; Stikk",
              "Rette og krumme blad; fremoverbuede huggblad og lengre ryttersverd bruker samme linje."
            ],
            [
              "Tohåndssverd",
              "1 krone",
              "2",
              "5",
              "Tung; Hogg; Stikk",
              "Krever plass og begge hender."
            ],
            [
              "Trefork",
              "2 mark",
              "2",
              "3",
              "Lang; Fangende",
              "Fiske- og arenavåpen."
            ],
            [
              "Tungt kastespyd",
              "1 skokk",
              "2",
              "3",
              "Kastbar; Stikk",
              "Militært kastespyd med tung spiss."
            ],
            [
              "Villsvinspyd",
              "2 mark",
              "2",
              "3",
              "Lang; Stikk",
              "Tverrpinne bak spissen; +1 Vold mot et stormløp som møtes med beredskap."
            ],
            [
              "Øks",
              "2 mark",
              "1",
              "3",
              "Hogg",
              "Arbeids- og kampøks; jern gir hardere egg enn bronse, samme linje."
            ]
          ]
        },
        {
          "name": "Våpentilbehør v0.49",
          "columns": [
            "Utstyr",
            "Pris",
            "Last",
            "Tilgang",
            "Bruk"
          ],
          "rows": [
            [
              "Ammunisjonsfylling",
              "6 bit",
              "1",
              "–",
              "Fyller Ammunisjon 6 for bue, slynge eller armbrøst; spisser av bronse eller jern koster det samme."
            ],
            [
              "Kogger",
              "1 mark",
              "1",
              "–",
              "Holder én ammunisjonsfylling klar."
            ],
            [
              "Ornert slire",
              "1 skokk+",
              "0",
              "–",
              "Status; ingen kampfordel."
            ],
            [
              "Vanlig slire",
              "1 mark",
              "0",
              "–",
              "Til dolk eller sverd."
            ]
          ]
        },
        {
          "name": "Kroppsrustning v0.49",
          "columns": [
            "Rustning",
            "Pris",
            "Last",
            "Vern",
            "Bruk"
          ],
          "rows": [
            [
              "Arm- eller benskinner, par",
              "2 mark",
              "1",
              "-",
              "Gir ikke Vern alene; hjelm, skinner og brystdel kan sammen telle som lett rustning."
            ],
            [
              "Lett rustning",
              "1 skokk",
              "1",
              "1",
              "Vattert, lær eller herdet skinn; kan skjules under tunge klær. Naglet eller forsterket utgave veier Last 2 uten bedre Vern."
            ],
            [
              "Middels rustning",
              "1 krone",
              "2",
              "2",
              "Brynje, skjell, bånd, lameller eller brystplate i bronse eller jern; samme linje. Praktarbeid koster 2–5 kroner."
            ],
            [
              "Tung rustning",
              "2 kroner",
              "3",
              "3",
              "Tung brynje med plater. Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
            ]
          ]
        },
        {
          "name": "Hjelmer v0.49",
          "columns": [
            "Hjelm",
            "Pris",
            "Last",
            "Vern",
            "Bruk"
          ],
          "rows": [
            [
              "Kamphjelm",
              "1 skokk",
              "1",
              "-",
              "Forsterket lær eller metall med kinnplater; kan bulkes to ganger før den må repareres."
            ],
            [
              "Lærhjelm",
              "2 mark",
              "1",
              "-",
              "Kan bulkes for å annullere kritisk tilleggseffekt; må repareres etterpå."
            ],
            [
              "Prakthjelm",
              "1 krone+",
              "1",
              "-",
              "Bronse eller jern med kam, hestehår eller innlegg; status og kommando."
            ],
            [
              "Vattert hette",
              "1 mark",
              "1",
              "-",
              "Enkleste hodevern; kan inngå i lett rustning."
            ]
          ]
        },
        {
          "name": "Skjold v0.49",
          "columns": [
            "Skjold",
            "Pris",
            "Last",
            "Vern",
            "Bruk"
          ],
          "rows": [
            [
              "Lite skjold",
              "1 mark",
              "1",
              "+1",
              "Halvmåne-, mål- eller trefningsskjold. Som vanlig skjold, men Blokkering er ikke Lett mot Skudd-angrep."
            ],
            [
              "Stort skjold",
              "1 skokk",
              "2",
              "+1",
              "Linje- og murskjold. Som vanlig skjold, og gir dekning til én nær alliert mot ett synlig avstandsangrep."
            ],
            [
              "Vanlig skjold",
              "2 mark",
              "1",
              "+1",
              "Rund- eller ovalskjold, gjerne med metallbule. +1 Vern mot synlige angrep; Blokkering er Lett, også mot Skudd; kan knuses for å stoppe ett treff."
            ],
            [
              "Veggskjold",
              "1 krone",
              "3",
              "+1",
              "Som stort skjold, men kan dekke to tettstående; krevende å flytte."
            ]
          ]
        },
        {
          "name": "Dyrepanser v0.49",
          "columns": [
            "Rustning",
            "Pris",
            "Last",
            "Vern",
            "Bruk"
          ],
          "rows": [
            [
              "Hode- og halsvern av lær",
              "1 krone",
              "-",
              "-",
              "Kan ødelegges for å annullere en kritisk tilleggseffekt mot dyret."
            ],
            [
              "Lærbarding",
              "3 kroner",
              "-",
              "1",
              "Vern 1 til dyrets kropp; reduserer dyrets lastkapasitet med 6."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Startkapital",
          "bullets": [
            "Alle rollepersoner starter med 1 krone + Rang mark + 6 bit.",
            "Vanlige klær, en enkel pung og ett personlig minne fra bakgrunnen koster ingenting.",
            "Alt annet kjøpes fra prislistene, og ubrukte penger føres på rollearket.",
            "Forbudt, sjeldent eller magisk utstyr krever SL-godkjenning ved start.",
            "En startfigur kan normalt ikke kjøpe én enkelt gjenstand dyrere enn 1 krone uten SL-godkjenning.",
            "Blåserør gjør ingen skade i seg selv; et vellykket treff leverer én dose gift."
          ]
        },
        {
          "title": "Bruk av utstyr",
          "bullets": [
            "Et godt verktøy gjør først og fremst en handling mulig. Det gir ikke automatisk bonusfelt. Riktig kvalitet, rett materiale eller godt forarbeid kan gjøre en prøve Lett når fiksjonen støtter det.",
            "Prisene bruker Blod & Bronse-økonomien: 12 bit = 1 mark, 5 mark = 1 skokk, 12 mark = 1 krone. Last er praktisk bærevekt ved bordet, ikke presis vekt. Tilgang-kolonnen sier hvor varen finnes; se nedenfor."
          ]
        },
        {
          "title": "Materiale: bronse og jern",
          "bullets": [
            "Materiale er fiksjon og pris, ikke statlinje. Alle våpen og rustninger finnes i bronse- og jernutgaver med samme Vold, Vern og tagger. I strøk der metallet er vanlig, koster begge det samme; som importvare, antikvitet eller statussymbol koster den fremmede utgaven ett prisnivå mer. Spillederen kan la egg av bronse sløves mot jern ved kritisk feil – som fiksjon, ikke som egen regel."
          ]
        },
        {
          "title": "Tilgang",
          "bullets": [
            "Hver vare har ett av fire tilgangstrinn, koblet til markedstilstandene i regelutkastet 10.2:"
          ]
        },
        {
          "title": "Kvalitet",
          "bullets": [
            "Én kvalitetsregel erstatter prisvarianter av samme gjenstand. Prisnivåene følger stigen i kapittel 2. Over 1 krone fortsetter stigen med 2 kroner, 5 kroner, 12 kroner og 60 kroner. Flytt ett trinn per prisnivå; priser mellom trinnene rundes opp."
          ]
        },
        {
          "title": "Tagger",
          "bullets": [
            "Alle tagger i dette kompendiet er definert i regelutkastet 7.4: Skjult, Lang, Kastbar, Skudd, Tung, Langsom, Fangende, Rytter, Hogg, Stikk, Knusende, Ublodig og Skjørt. Ingen andre tagger brukes."
          ]
        }
      ],
      "id": "utstyr",
      "title": "Utstyrsliste og startutstyr",
      "group": "Utstyr",
      "summary": "Utstyrskompendium v0.49: bruk, materiale, tilgang, kvalitet, Last, leiefolk, våpen og rustning. Hele katalogen finnes i Utstyr-visningen.",
      "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
      "equipmentVersion": "0.49"
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "angrep-og-skade",
        "reaksjoner",
        "sekundaer-last"
      ],
      "pageRefs": [
        "v0.49 s. 17–18",
        "v0.49 s. 35–36"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Vold",
          "columns": [
            "Vold",
            "Typisk våpen"
          ],
          "rows": [
            [
              "1",
              "Neve, spark, grep og andre Ublodige angrep."
            ],
            [
              "2",
              "Kniv, kølle, improvisert våpen, kastespyd, slynge, kastkniv og mindre bitt."
            ],
            [
              "3",
              "Sverd, håndøks, spyd, stridskølle, kortbue og vanlige væpnede angrep."
            ],
            [
              "4",
              "Krigsbue, ridende lansestøt, løveangrep og andre kraftige angrep."
            ],
            [
              "5",
              "Storøks, tohåndssverd, pike eller hellebard, armbrøst og svært kraftig monsterangrep."
            ],
            [
              "6",
              "Beleiringsvåpen, kolossalt angrep eller særskilt destruktiv magi."
            ]
          ]
        },
        {
          "name": "Rustning",
          "columns": [
            "Rustning",
            "Vern",
            "Regel"
          ],
          "rows": [
            [
              "Lær, polstring, skinn",
              "1",
              "Kan flytte inntil 1 skade fra Blod til Pust."
            ],
            [
              "Brynje, skjell, brystplate",
              "2",
              "Kan flytte inntil 2 skade fra Blod til Pust."
            ],
            [
              "Tung brynje og plater",
              "3",
              "Kan flytte inntil 3 skade. Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
            ]
          ]
        },
        {
          "name": "Våpentagger",
          "columns": [
            "Tagg",
            "Virkning"
          ],
          "rows": [
            [
              "Skjult",
              "Kan bæres uten å vekke vanlig oppmerksomhet."
            ],
            [
              "Lang",
              "Holder fiender på avstand og kan brukes fra andre rekke."
            ],
            [
              "Kastbar",
              "Kan angripes med på kort eller nær avstand før våpenet må hentes."
            ],
            [
              "Skudd",
              "Kan brukes på avstand og har Ammunisjon 6."
            ],
            [
              "Tung",
              "Krever to hender og kan ikke kombineres med skjold."
            ],
            [
              "Langsom",
              "Krever en handling for å lades etter bruk."
            ],
            [
              "Fangende",
              "Kan gjøre målet Fastholdt eller trekke det til en nærliggende posisjon i stedet for å gjøre skade."
            ],
            [
              "Rytter",
              "Gir +1 Vold ved et vellykket ridende stormløp."
            ],
            [
              "Hogg",
              "Kritisk effekt kan bryte skjold, tau eller utsatt materiale."
            ],
            [
              "Stikk",
              "Kritisk effekt kan ignorere all rustning mot treffet."
            ],
            [
              "Knusende",
              "Kritisk effekt kan slå ned eller skade harde gjenstander."
            ],
            [
              "Ublodig",
              "Skaden går normalt til Pust; ved 0 Pust kan den gå til Blod."
            ],
            [
              "Skjørt",
              "Våpenet brekker ved kritisk feil, og kan brekke når det blokkerer et hardt treff."
            ]
          ]
        },
        {
          "name": "Nærkampvåpen",
          "columns": [
            "Våpen",
            "Pris",
            "Last",
            "Vold",
            "Tagger"
          ],
          "rows": [
            [
              "Neve, spark, grep",
              "–",
              "0",
              "1",
              "Ublodig"
            ],
            [
              "Improvisert våpen",
              "–",
              "1",
              "2",
              "Skjørt"
            ],
            [
              "Kniv eller dolk",
              "1 mark",
              "0",
              "2",
              "Skjult, Stikk"
            ],
            [
              "Kølle eller kampstav",
              "3 bit",
              "1",
              "2",
              "Knusende"
            ],
            [
              "Kastespyd",
              "1 mark",
              "1",
              "2",
              "Kastbar, Stikk"
            ],
            [
              "Håndøks",
              "2 mark",
              "1",
              "3",
              "Hogg, Kastbar"
            ],
            [
              "Stridskølle",
              "2 mark",
              "1",
              "3",
              "Knusende"
            ],
            [
              "Sverd, sabel, krumsabel",
              "1 skokk",
              "1",
              "3",
              "Hogg, Stikk"
            ],
            [
              "Spyd",
              "2 mark",
              "2",
              "3",
              "Lang, Stikk"
            ],
            [
              "Lanse",
              "1 skokk",
              "2",
              "3",
              "Lang, Rytter"
            ],
            [
              "Storøks",
              "1 skokk",
              "2",
              "5",
              "Tung, Hogg"
            ],
            [
              "Tohåndssverd",
              "1 krone",
              "2",
              "5",
              "Tung, Hogg, Stikk"
            ],
            [
              "Pike eller hellebard",
              "1 skokk",
              "2",
              "5",
              "Tung, Lang"
            ],
            [
              "Nett",
              "1 mark",
              "1",
              "–",
              "Kastbar, Fangende"
            ],
            [
              "Harpun",
              "2 mark",
              "2",
              "3",
              "Kastbar, Fangende"
            ]
          ]
        },
        {
          "name": "Avstandsvåpen",
          "columns": [
            "Våpen",
            "Pris",
            "Last",
            "Vold",
            "Tagger"
          ],
          "rows": [
            [
              "Slynge",
              "6 bit",
              "0",
              "2",
              "Skudd"
            ],
            [
              "Kortbue",
              "2 mark",
              "1",
              "3",
              "Skudd"
            ],
            [
              "Krigsbue",
              "1 skokk",
              "2",
              "4",
              "Skudd, Tung"
            ],
            [
              "Armbrøst",
              "1 skokk",
              "2",
              "5",
              "Skudd, Langsom"
            ],
            [
              "Blåserør",
              "1 mark",
              "0",
              "–",
              "Skjult, Skudd"
            ],
            [
              "Kastkniver, seks",
              "2 mark",
              "1",
              "2",
              "Skjult, Kastbar"
            ]
          ]
        },
        {
          "name": "Rustning og skjold",
          "columns": [
            "Utstyr",
            "Pris",
            "Last",
            "Vern",
            "Merknad"
          ],
          "rows": [
            [
              "Polstring, lær, herdet skinn",
              "1 skokk",
              "1",
              "1",
              "Kan skjules under tunge klær."
            ],
            [
              "Brynjeskjorte, skjell, brystplate",
              "1 krone",
              "2",
              "2",
              "Vanlig krigsrustning."
            ],
            [
              "Tung brynje med plater",
              "2 kroner",
              "3",
              "3",
              "Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
            ],
            [
              "Hjelm",
              "2 mark",
              "1",
              "–",
              "Kan bulkes for å stoppe kritisk +1 Vold."
            ],
            [
              "Skjold",
              "2 mark",
              "1",
              "+1",
              "Mot synlige angrep; Blokkering er Lett, også mot Skudd; kan knuses."
            ],
            [
              "Stort skjold",
              "1 skokk",
              "2",
              "+1",
              "Som skjold; gir også dekning til én person bak."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Vold",
          "bullets": [
            "Legg sammen relevante tillegg, men endelig Vold er alltid 1–6."
          ]
        },
        {
          "title": "Rustning og skjold",
          "bullets": [
            "Vern flytter inntil tilsvarende skade fra Blod til Pust, med mindre treffet kom gjennom en mislykket forsvarsreaksjon.",
            "Tung rustning gjør sprint, svømming, krevende klatring og Dukke unna Vanskelig.",
            "Hjelm kan bulkes for å annullere +1 Vold fra ett kritisk treff.",
            "Skjold gir +1 Vern mot synlige angrep, gjør Blokkering Lett og kan knuses for å stoppe gjenværende Blod-skade."
          ]
        },
        {
          "title": "Avstandsvåpen",
          "bullets": [
            "Skudd-våpen har Ammunisjon 6.",
            "Blåserør gjør ingen direkte skade og kan ikke få +Vold; et vellykket treff leverer én dose gift på målet."
          ]
        }
      ],
      "id": "vapen-rustning",
      "title": "Våpen, rustning og skade",
      "group": "Utstyr",
      "summary": "Våpen gir Vold 1–6 og tagger; rustning flytter skade fra Blod til Pust når forsvaret ikke har feilet."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "skapelse",
        "ferdigheter",
        "sekundaere"
      ],
      "pageRefs": [
        "v0.49 kap. 2"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Grunnegenskaper",
          "columns": [
            "Egenskap",
            "Betydning"
          ],
          "rows": [
            [
              "Stål",
              "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
            ],
            [
              "List",
              "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
            ],
            [
              "Vilje",
              "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
            ],
            [
              "Rang",
              "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
            ]
          ]
        },
        {
          "name": "Ferdigheter",
          "columns": [
            "Egenskap",
            "Ferdighet",
            "Dekker"
          ],
          "rows": [
            [
              "Stål",
              "Strid",
              "Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold."
            ],
            [
              "Stål",
              "Ferd",
              "Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
            ],
            [
              "List",
              "Jakt",
              "Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering."
            ],
            [
              "List",
              "Tyveri",
              "Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
            ],
            [
              "Vilje",
              "Håndverk",
              "Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid."
            ],
            [
              "Vilje",
              "Mysterier",
              "Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
            ],
            [
              "Rang",
              "Skikk",
              "Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning."
            ],
            [
              "Rang",
              "Lære",
              "Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
            ]
          ]
        },
        {
          "name": "Avledede klokker",
          "columns": [
            "Klokke",
            "Formel",
            "Retning",
            "Betydning"
          ],
          "rows": [
            [
              "Pust",
              "Stål + List",
              "Starter full og tømmes",
              "Utholdenhet, kampstilling, raske anstrengelser, trolldom og skade som rustning gjør om til utmattelse."
            ],
            [
              "Blod",
              "Stål + Vilje",
              "Starter full og tømmes",
              "Faktiske sår og hvor mye vold kroppen tåler før den går ned."
            ],
            [
              "Skygge",
              "List + Vilje",
              "Starter på 0 og fylles",
              "Vedvarende okkult påvirkning, forbannelser og det mørket tar fra deg."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Fast kjerne",
          "bullets": [
            "Grunnegenskaper går fra 1 til 6.",
            "Hver ferdighet har én fast grunnegenskap.",
            "Dette gjør at hver ferdighet kan tegnes som en varig klokke på arket."
          ]
        }
      ],
      "id": "rollepersonen",
      "title": "Rollepersonen",
      "group": "Bakgrunn",
      "summary": "Rollepersonen bygges av fire grunnegenskaper, åtte brede ferdigheter, tre ressursklokker og tydelig bakgrunn."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "rollepersonen",
        "saerpreg",
        "hemmeligheter",
        "startutstyr"
      ],
      "pageRefs": [
        "v0.49 kap. 4"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Skapelses- og utviklingskostnad",
          "columns": [
            "Verdi",
            "Egenskap: samlet kostnad",
            "Ferdighet: samlet kostnad"
          ],
          "rows": [
            [
              "0",
              "Ikke mulig",
              "0"
            ],
            [
              "1",
              "0",
              "1"
            ],
            [
              "2",
              "2",
              "3"
            ],
            [
              "3",
              "6",
              "6"
            ],
            [
              "4",
              "12",
              "12"
            ],
            [
              "5",
              "24",
              "24"
            ],
            [
              "6",
              "48",
              "Ikke mulig"
            ]
          ]
        },
        {
          "name": "Eksempel: cimmerisk gravrøver",
          "columns": [
            "Kjøp",
            "Verdi",
            "Samlet kostnad"
          ],
          "rows": [
            [
              "Stål",
              "5",
              "24"
            ],
            [
              "List",
              "4",
              "12"
            ],
            [
              "Vilje",
              "3",
              "6"
            ],
            [
              "Rang",
              "2",
              "2"
            ],
            [
              "Strid",
              "4",
              "12"
            ],
            [
              "Ferd",
              "2",
              "3"
            ],
            [
              "Jakt",
              "3",
              "6"
            ],
            [
              "Håndverk",
              "2",
              "3"
            ],
            [
              "Skikk",
              "2",
              "3"
            ],
            [
              "Lære",
              "1",
              "1"
            ],
            [
              "Sum",
              "–",
              "72"
            ]
          ]
        },
        {
          "name": "Særpreg",
          "columns": [
            "Særpreg",
            "Virkning"
          ],
          "rows": [
            [
              "Jernhud",
              "Én gang per kamp kan du flytte 1 Blod-skade til Pust uten rustning."
            ],
            [
              "Kattemyk",
              "Vanlige fall, balanse og høyde gjør ikke alene en Ferd-prøve Vanskelig."
            ],
            [
              "Skjoldmester",
              "Én gang per scene kan du Blokkere med skjold uten å betale reaksjonsprisen på 1 Pust."
            ],
            [
              "Fryktet navn",
              "Første forsøk på å skremme vanlige motstandere i en scene er Lett."
            ],
            [
              "Blodlege",
              "Ved vellykket stabilisering med Håndverk og passende utstyr får pasienten 1 Blod."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Fremgangsmåte",
          "bullets": [
            "Alle egenskaper begynner på 1 og alle ferdigheter på 0.",
            "Sluttverdienes samlede kostnad teller mot 72 poeng.",
            "Velg opphav, tidligere liv, mål, to Særpreg, startutstyr og én kontakt eller fraksjon."
          ]
        }
      ],
      "id": "skapelse",
      "title": "Rollepersonskaping",
      "group": "Bakgrunn",
      "summary": "Standardhelten bygges med 72 skapelsespoeng i én samlet pott."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "skapelse",
        "hemmeligheter"
      ],
      "pageRefs": [
        "v0.49 kap. 4.4"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Alle Særpreg",
          "columns": [
            "Særpreg",
            "Gruppe",
            "Virkning"
          ],
          "rows": [
            [
              "Jernhud",
              "Stål",
              "Én gang per kamp kan du flytte 1 Blod-skade til Pust uten rustning."
            ],
            [
              "Skjoldmester",
              "Stål",
              "Én gang per scene kan du Blokkere med skjold uten å betale reaksjonsprisen på 1 Pust."
            ],
            [
              "Seiglivet",
              "Stål",
              "Første gang du faller til 0 Blod i en økt, får du handle på din neste time før du går ned. Mer Blod-skade feller deg straks."
            ],
            [
              "Berserkergang",
              "Stål",
              "Første gang per kamp du tar Blod-skade i nærkamp, kan ditt neste nærkampangrep mot skadevolderen være Lett. Frem til da kan du ikke Dukke unna."
            ],
            [
              "Knuser",
              "Stål",
              "Ved et kritisk treff med et våpen som har Hogg eller Knusende, kan du bruke våpentaggens kritiske effekt og samtidig gjøre målet Utsatt."
            ],
            [
              "Urokkelig grep",
              "Stål",
              "Forsøk på å avvæpne, skyve eller rive deg ned er Vanskelige dersom du står støtt og ikke er overrasket."
            ],
            [
              "Krigersk pust",
              "Stål",
              "Én gang per omgang, når du feller en fiende eller får en fiende til å flykte, gjenvinn 1 Pust."
            ],
            [
              "Stormløper",
              "Stål",
              "Første Stål + Ferd-prøve i en scene for å bryte gjennom, storme frem eller nå en fiende gjennom kaos er Lett."
            ],
            [
              "Kattemyk",
              "List",
              "Vanlige fall, balanse og høyde gjør ikke alene en Ferd-prøve Vanskelig."
            ],
            [
              "Skyggeskritt",
              "List",
              "Første forsøk i en scene på å snike deg, skjule deg eller forsvinne i mørket er Lett."
            ],
            [
              "Rask hånd",
              "List",
              "Én gang per omgang kan du trekke, slippe, skjule eller gripe en liten gjenstand uten handling."
            ],
            [
              "Øyemål",
              "List",
              "Første Jakt-prøve i en scene for å oppdage bakhold, spor, skjulte vakter eller farlig terreng er Lett."
            ],
            [
              "Felleblikk",
              "List",
              "Vanlig feil når du undersøker en felle, lås eller mekanisme utløser ikke faren straks; kritisk feil gjør det."
            ],
            [
              "Bakholdsblikk",
              "List",
              "Hvis du oppdager en fiende før kampen starter, er ditt første angrep eller din første manøver mot den fienden Lett."
            ],
            [
              "Rottegang",
              "List",
              "Trange passasjer, takbjelker, ruiner, kloakk og smale hyller gjør ikke alene Ferd eller Tyveri Vanskelig."
            ],
            [
              "Skattevett",
              "List",
              "Én gang per ruin, gravkammer eller skattekammer kan du spørre hva som virker mest verdifullt, farlig eller mistenkelig."
            ],
            [
              "Urokkelig sinn",
              "Vilje",
              "Første Gru-kast i en scene er Lett."
            ],
            [
              "Blodlege",
              "Vilje",
              "Ved vellykket stabilisering med Håndverk og passende utstyr får pasienten 1 Blod. Pasienten kan handle igjen fra sin neste initiativtime, men er fortsatt Nede. Dette kan gjøres én gang hver gang pasienten faller til 0 Blod."
            ],
            [
              "Giftkjenner",
              "Vilje",
              "Første Håndverk-prøve i en scene for å identifisere, behandle eller fremstille gift eller motgift er Lett."
            ],
            [
              "Blod mot mørket",
              "Vilje",
              "Én gang per økt, når du får kritisk feil på et Gru-kast, kan du miste 1 Blod. Velg da Instinkt eller Skygge i stedet for å rammes av begge. Blodstapet kan ikke flyttes til Pust eller hindres."
            ],
            [
              "Ritualist",
              "Vilje",
              "Når du leder en rite, fyller vanlig suksess 1 ekstra felt på riteklokken. Kritisk feil rammer deg først."
            ],
            [
              "Smertebiter",
              "Vilje",
              "Én gang per scene kan du ignorere Nede, Utsatt eller en smertebasert hindring for én handling."
            ],
            [
              "Steinro",
              "Vilje",
              "Første gang du tar Blod-skade mens du holder en Besvergelse samlet, slipper du å betale 1 Pust for å beholde den."
            ],
            [
              "Fryktet navn",
              "Rang",
              "Første forsøk på å skremme vanlige motstandere i en scene er Lett."
            ],
            [
              "Krigsrop",
              "Rang",
              "Når du feller en fiende, kan én nær alliert gjenvinne 1 Pust."
            ],
            [
              "Høvdingens røst",
              "Rang",
              "Når du bruker Rang + Skikk for å samle mot, kan en vanlig suksess påvirke opptil to personer blant deg selv og nærstående allierte."
            ],
            [
              "Handelstunge",
              "Rang",
              "Første Skikk-prøve i en scene for handel, lønn, bestikkelse eller forhandling om pris er Lett."
            ],
            [
              "Gjestfrihet",
              "Rang",
              "Der dine klær, språk eller rykte gir mening, kan du alltid finne enkel ly, mat eller et navn å spørre etter uten kast."
            ],
            [
              "Hofftegn",
              "Rang",
              "Sosiale hindre som bare skyldes rang, etikette eller adgang er aldri Umulige for deg; på det verste er de Vanskelige."
            ],
            [
              "Edsbunden",
              "Rang",
              "Når du velger en farligere vei for å holde en ed, beskytte et bånd eller følge ære, gjenvinn 1 Pust. Maks én gang per scene."
            ],
            [
              "Kongelig mine",
              "Rang",
              "Når du gir ordre til usikre soldater, tjenere eller håndlangere, må de ha en tydelig grunn for å nekte. Eventuelt Skikk-kast er Lett."
            ],
            [
              "Slangedreper",
              "Kraftig",
              "Første gang i en scene du treffer en enorm slange, et reptil eller slangeting, får angrepet +1 Vold. Gru gjelder fortsatt."
            ],
            [
              "Havulv",
              "Kraftig",
              "Dårlig vær, sjøgang og våte dekk gjør ikke alene Ferd-prøver Vanskelige."
            ],
            [
              "Lotusherdet",
              "Kraftig",
              "Første gift-, røyk- eller lotusfare i en økt er Lett å motstå."
            ],
            [
              "Monsterblikk",
              "Kraftig",
              "Når du lykkes med Mysterier mot Gru, kan du alltid stille ett spørsmål om vesenets svakhet, også ved suksess i Vilje-feltene."
            ],
            [
              "Kongeblod",
              "Kraftig",
              "Én gang per eventyr kan du kreve audiens, trygg passasje eller midlertidig beskyttelse fra noen som respekterer ætt eller tittel."
            ],
            [
              "Jernvilje",
              "Kraftig",
              "Når Skygge ville nå Skyggegrensen, får du en siste scene med full kontroll før mørket tar deg."
            ],
            [
              "Skjebnemerket",
              "Kraftig",
              "Én gang per kampanje kan du behandle et Umulig kast som Vanskelig. Hvis kastet feiler, blir konsekvensen legendarisk alvorlig."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Valg og bruk",
          "bullets": [
            "Velg to Særpreg ved start, eller bytt ett av dem mot en kjent Hemmelighet hvis SL tillater det.",
            "Vanlige Særpreg er knyttet til Stål, List, Vilje eller Rang; særlige Særpreg krever tydeligere fiksjonsgrunnlag.",
            "Særpreg skal åpne handlinger, lette bestemte situasjoner eller endre kostnader; de bør ikke bli passive bonusfelt uten valg."
          ]
        },
        {
          "title": "I appen",
          "bullets": [
            "REDIGERA bruker samme katalog som tabellen under.",
            "Særpreg med konkrete regler bør noteres på rollpersonen slik at de kan brukes fra FORMULAR og konfliktflyt."
          ]
        }
      ],
      "id": "saerpreg",
      "title": "Særpreg",
      "group": "Bakgrunn",
      "summary": "Oppslagsartikkel for alle 38 Særpreg i v0.49, gruppert etter egenskap og særlige valg."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "erfaring",
        "utvikling",
        "kostnad"
      ],
      "related": [
        "skapelse",
        "saerpreg",
        "hemmeligheter"
      ],
      "pageRefs": [
        "s. 28"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Utviklingskostnader",
          "columns": [
            "Forbedring",
            "Kostnad"
          ],
          "rows": [
            [
              "Ferdighet 0 → 1",
              "1 erfaring"
            ],
            [
              "Ferdighet 1 → 2",
              "2 erfaring"
            ],
            [
              "Ferdighet 2 → 3",
              "3 erfaring"
            ],
            [
              "Ferdighet 3 → 4",
              "6 erfaring"
            ],
            [
              "Ferdighet 4 → 5",
              "12 erfaring + stor bragd"
            ],
            [
              "Egenskap 1 → 2",
              "2 erfaring"
            ],
            [
              "Egenskap 2 → 3",
              "4 erfaring"
            ],
            [
              "Egenskap 3 → 4",
              "6 erfaring"
            ],
            [
              "Egenskap 4 → 5",
              "12 erfaring"
            ],
            [
              "Egenskap 5 → 6",
              "24 erfaring + legendarisk bragd"
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Erfaring",
          "bullets": [
            "Ferdigheter er normal utvikling; egenskaper er langsom, heroisk utvikling.",
            "Egenskap 6 eller ferdighet 5 bør kreve tydelig bragd.",
            "Ved øktslutt vurderer SL rollefasthet, meningsfulle valg og samspill fra 1 til 4.",
            "Poeng brukes på trinn, ikke på fri bonus. Følg utviklingskostnadene og logg endringen."
          ]
        }
      ],
      "id": "utvikling",
      "title": "Utvikling og erfaring",
      "group": "Bakgrunn",
      "summary": "Utvikling bruker samme trinnpriser som rollepersonskaping, med ferdigheter som vanligste vekst."
    },
    {
      "audience": "sl",
      "auditStatus": "verified",
      "tags": [
        "sl",
        "playtest",
        "v0.49"
      ],
      "related": [
        "skapelse",
        "initiativ",
        "kamp",
        "reaksjoner",
        "soner-forflytning",
        "sekundaer-blod",
        "sekundaer-skygge",
        "folge-leiefolk"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [],
      "sections": [
        {
          "title": "Følg med på",
          "bullets": [
            "Gir 72 poeng handlekraftige, men ulike pulphelter?",
            "Er forsvarsreaksjoner med mål høyst 6 raske, brutale og forståelige?",
            "Fungerer regelen om at mislykket forsvar lar Vern slippe skaden gjennomå",
            "Gir dødsmerker nok tid til dramatisk redning uten å gjøre 0 Blod ufarlig?",
            "Er sonene nær, kort og lang lette å bruke både med og uten kart?",
            "Fungerer Gru-valget mellom Instinkt og Skygge ved bordet?",
            "Gir Merket av mørket og Følge/leiefolk gode, spillbare konsekvenser?",
            "Gjør Vold 1–6, rustning og aktive forsvarsreaksjoner kamp brutalt uten å gjøre dueller for langsomme?",
            "Gir Slitt og Ødelagt merkbare valg uten at slitasje og reparasjon blir administrasjonstungt?"
          ]
        }
      ],
      "id": "sl-playtestpunkter",
      "title": "SL: playtestpunkter fra v0.49",
      "group": "SL",
      "summary": "Spørsmål SL bør følge med på under v0.49-spilltest."
    },
    {
      "audience": "sl",
      "auditStatus": "verified",
      "tags": [
        "sl",
        "slp",
        "monster",
        "token"
      ],
      "related": [
        "konflikt-assistent",
        "kamp",
        "store-skapninger"
      ],
      "pageRefs": [
        "v0.49 s. 29–30"
      ],
      "examples": [],
      "tables": [
        {
          "name": "SLP-profiler",
          "columns": [
            "SLP",
            "Ini / Kastmål",
            "Pust / Blod",
            "Vold / Vern",
            "Særtrekk"
          ],
          "rows": [
            [
              "Håndlanger",
              "+2 / 4",
              "2 / 2",
              "2–3 / 0",
              "Handler i gruppe; flykter lett."
            ],
            [
              "Vakt eller soldat",
              "+2 / 5",
              "4 / 4",
              "3 / 1",
              "Skjold eller spyd."
            ],
            [
              "Veteran",
              "+3 / 7",
              "6 / 6",
              "3 / 2",
              "Forsvarsreaksjon."
            ],
            [
              "Trollmann",
              "+2 / 5",
              "6 / 4",
              "2 / 0",
              "Mysterier 7; to Hemmeligheter."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Kjerneverdier",
          "bullets": [
            "Vanlige SLP-er før Ini, Kastmål, Pust, Blod, Vold, Vern og ett særtrekk; Last legges til når relevant.",
            "Ini er vanligvis +1 til +4 og legges til 1T6. Kastmål brukes for de fleste relevante handlinger.",
            "Vern flytter skade fra Blod til Pust som for rollepersoner. Ved 0 Pust kan Vern ikke flytte mer.",
            "Særtrekket Forsvarsreaksjon gir én reaksjon per omgang og koster 1 Pust. Småfiender bruker normalt ikke reaksjoner."
          ]
        }
      ],
      "id": "sl-slp-monster",
      "title": "SL: SLP, monster og tokenbruk",
      "group": "SL",
      "summary": "SLP-profiler bruker Ini, Kastmål, Pust, Blod, Vold og Vern, med Last og særtrekk når relevant."
    },
    {
      "audience": "sl",
      "auditStatus": "verified",
      "tags": [
        "bestiarium",
        "monster",
        "slp",
        "stor skapning"
      ],
      "related": [
        "sl-slp-monster",
        "store-skapninger",
        "kamp",
        "gru"
      ],
      "pageRefs": [
        "v0.49 s. 30–31"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Minibestiarium",
          "columns": [
            "Skapning",
            "Kjerneverdier",
            "Særtrekk"
          ],
          "rows": [
            [
              "Ulveflokk",
              "Gru 0, Ini +3, Kastmål 6, Pust 3 og Blod 3 per ulv, Vern 0, Vold 2",
              "Tre eller flere ulver mot samme mål angriper Lett med Vold 3."
            ],
            [
              "Løve",
              "Gru 0, Ini +4, Kastmål 8, Pust 6, Blod 7, Vern 0, Vold 4",
              "Fra skjul er første angrep Lett; kan dra nedkjempet mål ett sonesteg bort."
            ],
            [
              "Kultist",
              "Gru 0–1, Ini +2, Kastmål 6, Pust 4, Blod 4, Vern 0–1, Vold 2–3",
              "Tre kultister kan fylle riteklokken 1 felt på time 1."
            ],
            [
              "Vandrende lik",
              "Udød, Gru 1, Ini +1, Kastmål 5, Pust —, Blod 5, Vern 0, Vold 2",
              "Ignorerer Pust, frykt, gift og smerte; hogg og ild gjør angrep Lett."
            ],
            [
              "Svartlært trollmann",
              "Gru 1, Ini +3, Kastmål 7, Pust 8, Blod 5, Vern 0, Mysterier 10, Vold 2",
              "To Hemmeligheter; kan tvinge Tegn og Besvergelser med vanlig feil gjennom."
            ],
            [
              "Kjempepyton",
              "Stor, Gru 1–2, Ini +2, Kastmål 8, Pust 8, Blod 12 | 12, Vern 1",
              "Bitt Vold 3; Kveil Vold 3, Fangende; siste anfall Vold 5."
            ],
            [
              "Demonapen",
              "Demonisk, Stor, Gru 2, Ini +4, Kastmål 9, Pust 10, Blod 12 | 12, Vern 1",
              "To markører: Riv og Hopp, begge Vold 5. Riktig navn eller magiske våpen gjør angrep Lett."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Bruk",
          "bullets": [
            "Ini er tallet skapningen legger til 1T6 på initiativklokken.",
            "Store skapninger følger kapittel 9: markører er egne initiativmarkører med hvert sitt angrep.",
            "Dette er klare bordverdier; et fullt bestiarium kan utvide med flere skapninger og maler."
          ]
        }
      ],
      "id": "minibestiarium",
      "title": "SL: minibestiarium",
      "group": "SL",
      "summary": "Sju skapninger klare til bruk fra v0.49, med Vold etter den nye 1–6-skalaen."
    },
    {
      "audience": "sl",
      "auditStatus": "verified",
      "tags": [],
      "related": [
        "store-skapninger",
        "kamp"
      ],
      "pageRefs": [],
      "examples": [],
      "tables": [
        {
          "name": "Store skapninger: skala",
          "columns": [
            "Skala",
            "Blod",
            "Initiativmarkører"
          ],
          "rows": [
            [
              "Menneskelig",
              "Én avledet Blod-klokke",
              "1"
            ],
            [
              "Stor",
              "12 + 12",
              "2"
            ],
            [
              "Enorm",
              "12 + 12 + 12",
              "2–3"
            ],
            [
              "Kolossal",
              "Opptil fem ringer, totalt 60",
              "2–3"
            ]
          ]
        },
        {
          "name": "Krigselefant",
          "columns": [
            "Trekk",
            "Regel"
          ],
          "rows": [
            [
              "Blod",
              "12 | 12"
            ],
            [
              "Initiativ",
              "To markører: Støt og Tramp."
            ],
            [
              "Støt",
              "Vold 3, Lang, Pressende."
            ],
            [
              "Tramp",
              "Vold 3 mot flere tettstående mål."
            ],
            [
              "Tykk hud",
              "Våpen med Vold 1 gjør ikke Blod-skade uten kritisk treff eller et utsatt svakt punkt."
            ],
            [
              "Første Brudd",
              "Mister én markør, blir blind på én side, mister kontrollen eller får bevegelsen svekket."
            ],
            [
              "Andre Brudd",
              "Faller, flykter eller blir dødelig såret."
            ]
          ]
        },
        {
          "name": "Skip og byggverk",
          "columns": [
            "Del",
            "Når klokken brytes"
          ],
          "rows": [
            [
              "Rigg",
              "Skipet kan ikke seile eller unnslippe normalt."
            ],
            [
              "Mannskap",
              "Skipet overgir seg, mister angrep eller kan bordes."
            ],
            [
              "Ror",
              "Skipet kan ikke snu eller ramme kontrollert."
            ],
            [
              "Skrog, første ring",
              "Kraftig lekkasje og tap av fart."
            ],
            [
              "Skrog, andre ring",
              "Skipet synker eller blir vrak."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Praktisk bruk",
          "bullets": [
            "Gi store skapninger flere Blodringer og en eller flere initiativmarkører.",
            "La hvert Brudd endre kampen konkret.",
            "For skip og byggverk: bruk delklokker for funksjoner i stedet for én skadeverdi."
          ]
        }
      ],
      "id": "sl-store-motstandere",
      "title": "SL: store skapninger og delklokker",
      "group": "SL",
      "summary": "Bruk flere ringer og brudd for store skapninger, skip og byggverk."
    },
    {
      "audience": "player",
      "auditStatus": "verified",
      "tags": [
        "utstyr",
        "slitt",
        "ødelagt",
        "reparasjon",
        "håndverk"
      ],
      "related": [
        "utstyr",
        "vapen-rustning",
        "ferdighet-handverk",
        "hurtigreferanse"
      ],
      "pageRefs": [
        "v0.49 s. 27–28"
      ],
      "examples": [],
      "tables": [
        {
          "name": "Slitt utstyr",
          "columns": [
            "Utstyr",
            "Virkning"
          ],
          "rows": [
            [
              "Våpen",
              "Mister én relevant fordelaktig tagg; uten relevant tagg reduseres Vold med 1, minst 1."
            ],
            [
              "Rustning",
              "Vern reduseres med 1, minst 0."
            ],
            [
              "Skjold",
              "Mister +1 Vern og kan ikke knuses for å stoppe skade; Lett Blokkering beholdes."
            ],
            [
              "Hjelm",
              "Kan ikke bulkes for å stoppe en kritisk tilleggseffekt."
            ],
            [
              "Verktøy",
              "Gjør fortsatt handlingen mulig, men regnes ikke som godt verktøy og gjør ikke kastet Lett."
            ],
            [
              "Annet utstyr",
              "Mister sin viktigste fordel når det er relevant."
            ]
          ]
        },
        {
          "name": "Reparasjon",
          "columns": [
            "Utfall",
            "Virkning"
          ],
          "rows": [
            [
              "Kritisk suksess",
              "Gjenstanden repareres uten å bruke materialene."
            ],
            [
              "Suksess",
              "Gjenstanden repareres, og materialene brukes."
            ],
            [
              "Feil",
              "Gjenstanden forblir Slitt, og materialene brukes."
            ],
            [
              "Kritisk feil",
              "Gjenstanden blir Ødelagt."
            ]
          ]
        }
      ],
      "sections": [
        {
          "title": "Skade på utstyr",
          "bullets": [
            "En gjenstand kan bli Slitt ved kritisk feil, ild, syre, fall, hard behandling eller når en regel sier det.",
            "Blir en allerede Slitt gjenstand skadet igjen, blir den Ødelagt og kan ikke brukes normalt.",
            "Særregler går foran: en bulket hjelm blir Slitt, et knust skjold blir Ødelagt, og Skjørt våpen brekker fortsatt ved kritisk feil."
          ]
        },
        {
          "title": "Reparasjon",
          "bullets": [
            "Reparasjon krever alltid Vilje + Håndverk og passende materialer. Uten riktig verktøy eller under press er prøven Vanskelig.",
            "Materialer for Slitt utstyr koster en tolvtedel av kjøpsprisen; håndverkerarbeid koster en sjettedel og inkluderer materialer.",
            "Ødelagt utstyr krever normalt verksted, Vanskelig Vilje + Håndverk og materialer verdt minst halv kjøpspris."
          ]
        }
      ],
      "id": "slitasje-reparasjon",
      "title": "Slitasje og reparasjon",
      "group": "Utstyr",
      "summary": "Slitt utstyr mister en fordel; ny skade gjør det Ødelagt, og reparasjon krever Vilje + Håndverk.",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf"
    }
  ],
  "quickRefs": [
    [
      "Handlingskast",
      "T12. Mål = fast egenskap + ferdighet; 1-mål lykkes, og 12 mislykkes alltid."
    ],
    [
      "Rene egenskapskast",
      "Bare når ingen ferdighet tydelig dekker handlingen. Hvis en ferdighet passer, brukes den selv om den er lav. Slå mot egenskapen alene, ett trinn lettere: Normal 2T12 lavest; Vanskelig 1T12; Lett 3T12 lavest."
    ],
    [
      "12",
      "Alltid feil på handlingskast."
    ],
    [
      "1 + ekko",
      "Kritisk suksess dersom ekkoet er lik eller under målet."
    ],
    [
      "12 + ekko",
      "Kritisk feil dersom ekkoet er over målet."
    ],
    [
      "Triviell / Lett / Normal / Vanskelig / Umulig",
      "Triviell feiler bare på bekreftet kritisk feil; Lett 2T12 lavest; Normal 1T12; Vanskelig 2T12 høyest; Umulig lykkes bare på bekreftet kritisk suksess."
    ],
    [
      "Pust",
      "Stål + List; starter full. Overskytende tvunget Pust-tap går til Blod; Pust som betales som kostnad gjør ikke det uten uttrykkelig regel. Kort pause krever faktisk trygghet."
    ],
    [
      "Blod",
      "Stål + Vilje; starter full; 0 betyr nedkjempet og døende. Overskytende Blod-tap ved 0 og nytt Blod-tap mens figuren er døende gir dødsmerker. Første tidsbaserte dødsmerke kommer ved slutten av omgangen etter fallet, eller ved slutten av neste scene utenfor kamp (se 5.2)."
    ],
    [
      "Skygge / Skyggegrense",
      "Skygge starter på 0. Skyggegrense = List + Vilje. Ved halv Skyggegrense er figuren Merket: Gru-kast er Lette, men merket synes. Når Skygge når Skyggegrensen, er rollepersonen tapt og spilleren lager en ny."
    ],
    [
      "Initiativ",
      "Rolleperson: 1T6 + List. SLP eller skapning: 1T6 + Ini per initiativmarkør. Rull hver omgang og tell 12 → 1. En gruppe småfiender bruker én markør; hvert medlem handler på gruppens time."
    ],
    [
      "Treff",
      "Våpenets Vold mot Blod etter eventuell forsvarsreaksjon."
    ],
    [
      "Rustning",
      "Flytt inntil Vern skade fra Blod til Pust."
    ],
    [
      "Farer",
      "Farer beskrives med Styrke, Rammer, Tid og Varighet. Fall bruker Stål + Ferd. Passive farer bruker motstandskast mot Pust, Blod eller Skyggegrense; Håndverk kan hjelpe mot gift og sykdom."
    ],
    [
      "Kritisk treff",
      "+1 Vold, ignorer 1 Vern, våpentagg eller tilstand."
    ],
    [
      "Magi",
      "Betal Pust; slå Vilje + Mysterier. Tegn virker straks. Hold én Besvergelse til neste aktivering, eller løs den straks for 2 ekstra Pust. Vanlig feil på Tegn/Besvergelse kan tvinges gjennom for 1 Skygge + Bakslag; kritisk feil og ritekast kan ikke. Ritekast binder betalt Pust til klokken fullføres/tømmes (8.3)."
    ],
    [
      "Gru (fare)",
      "Slå et Mysterier-kast (Vilje + Mysterier), ikke vanlig motstandskast. Feil gir Instinkt eller Skygge; suksess i Mysterier-feltene kan avsløre binding, svakhet eller sannhet."
    ],
    [
      "Stor fiende",
      "Flere Blodringer og flere initiativmarkører."
    ],
    [
      "Penger",
      "12 bit = 1 mark; 5 mark = 1 skokk; 12 mark = 1 krone."
    ],
    [
      "Startkapital",
      "1 krone + Rang mark + 6 bit; vanlige klær, enkel pung og ett personlig minne er gratis. Kjøp resten i Appendiks A."
    ],
    [
      "Tilstander",
      "Nede, Avvæpnet, Presset, Fastholdt og Utsatt er standard kamp-tilstander; se 6.3."
    ],
    [
      "Forsvarsreaksjon",
      "Én per omgang, koster 1 Pust, mål høyst 6: Dukke unna med Stål + Ferd; Blokkere med Stål + Strid. Ved feil kan Vern ikke flytte skaden."
    ],
    [
      "Last",
      "Tynget når Last er høyere enn gjeldende Pust; sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
    ],
    [
      "Spillederverktøy",
      "Kast når utfallet er usikkert og konsekvensen interessant. Feil endrer posisjon, tid, ressurser, fare, rykte eller kontroll. Bruk klokker 6, 12, 24, 60 og 144 for press."
    ],
    [
      "Erfaring",
      "Standard: tre vurderinger fra 1-4, summer, del på 3 og avrund. Alternativ: 1 erfaring for deltakelse; +1 for Rollefasthet, +1 for Meningsfullt valg og +1 for Samspill."
    ],
    [
      "Heling",
      "Naturlig heling gir 1 Blod per dag dersom figuren tar det med ro. Behandlet heling: suksess gir 2 Blod, kritisk suksess 4 Blod, feil gir ingen heling, og kritisk feil gjør at pasienten mister 2 Blod."
    ],
    [
      "Særpreg",
      "To startvalg er gratis. Etter start teller Særpreg og Hemmeligheter på samme progressive spor: 6, 12, 24, 48 erfaring."
    ],
    [
      "Slitt og Ødelagt",
      "Slitt utstyr mister en fordel etter 11.3; ny skade gjør det Ødelagt. Reparasjon krever alltid Vilje + Håndverk og er Vanskelig uten riktig verktøy eller under press."
    ]
  ],
  "ruleTables": [
    {
      "id": "v046-table-0",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 0,
      "columns": [],
      "rows": [
        [
          "Tid i spillet"
        ],
        [
          "Økt: Ett spillemøte rundt bordet. Et eventyr er én sammenhengende historie eller oppgave. Scene: Et sammenhengende spillforløp med samme umiddelbare mål eller press. Spillederen avgjør når scenen skifter. Et kort avbrudd eller det å gå ut og inn av et rom begynner ikke en ny scene. Kamp: Ett sammenhengende voldsoppgjør, normalt innenfor én scene. Omgang: Én full nedtelling fra initiativtime 12 til 1. Deretter begynner en ny omgang, og virkninger som kan brukes én gang per omgang blir tilgjengelige igjen. Initiativtime: Ett felt på initiativklokken. Det angir rekkefølgen i kampen og betyr ikke seksti minutter."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-1",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 1,
      "columns": [
        "Tall",
        "Funksjon i spillet"
      ],
      "rows": [
        [
          "6",
          "Øvre verdi for egenskaper; små ressurser og korte delskalaer."
        ],
        [
          "12",
          "Hovedterning, ferdighetsklokke, ressursklokke og kampens initiativklokke."
        ],
        [
          "24",
          "Døgn, reiser, mindre riter og to omløp av en tolvdelt skive."
        ],
        [
          "60",
          "Store riter, ekspedisjoner, kultplaner og fem tolvdeler."
        ],
        [
          "144",
          "T12 × T12: ekkokast, orakler og kosmiske kombinasjoner."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-2",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 2,
      "columns": [
        "Egenskap",
        "Betydning"
      ],
      "rows": [
        [
          "Stål",
          "Kropp, kraft, hurtighet, utholdenhet og evnen til å møte fysisk vold."
        ],
        [
          "List",
          "Sansing, smidighet, snarrådighet, presisjon, bakhold og skjulte veier."
        ],
        [
          "Vilje",
          "Mot, selvkontroll, smerte, konsentrasjon og motstand mot trolldom."
        ],
        [
          "Rang",
          "Nærvær, autoritet, omdømme, sosial forståelse og evnen til å få andre til å bøye seg."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-3",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 3,
      "columns": [
        "Egenskap",
        "Ferdighet",
        "Dekker"
      ],
      "rows": [
        [
          "Stål",
          "Strid",
          "Nærkamp, avstandsvåpen, bryting, parering, kampstilling og taktisk vold."
        ],
        [
          "Stål",
          "Ferd",
          "Klatring, svømming, ridning, seiling, balanse, sprang og forfølgelse."
        ],
        [
          "List",
          "Jakt",
          "Sporing, speiding, årvåkenhet, overlevelse, dyr, bakhold og orientering."
        ],
        [
          "List",
          "Tyveri",
          "Sniking, låser, feller, lommetyveri, innbrudd og skjult arbeid."
        ],
        [
          "Vilje",
          "Håndverk",
          "Legekunst, gift, reparasjon, smiing, konstruksjon og møysommelig arbeid."
        ],
        [
          "Vilje",
          "Mysterier",
          "Varsler, forbannelser, ånder, ritualer, overnaturlig kunnskap og trolldom."
        ],
        [
          "Rang",
          "Skikk",
          "Overtalelse, løgn, handel, trusler, kommando, etikette og sosial lesning."
        ],
        [
          "Rang",
          "Lære",
          "Språk, historie, geografi, lover, ruiner, religioner og gamle kulturer."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-4",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 4,
      "columns": [],
      "rows": [
        [
          "Fast ferdighetskobling Koblingen hører til kjernen. Hver egenskap styrer nøyaktig to ferdigheter. Slik får hver ferdighet én fast klokke, og en egenskap kan prises omtrent dobbelt så høyt som en ferdighet."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-5",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 5,
      "columns": [
        "Klokke",
        "Formel",
        "Retning",
        "Betydning"
      ],
      "rows": [
        [
          "Pust",
          "Stål + List",
          "Starter full og tømmes",
          "Utholdenhet, kampstilling, raske anstrengelser, trolldom og skade som rustning gjør om til utmattelse."
        ],
        [
          "Blod",
          "Stål + Vilje",
          "Starter full og tømmes",
          "Faktiske sår og hvor mye vold kroppen tåler før den går ned."
        ],
        [
          "Skygge",
          "Skyggegrense = List + Vilje",
          "Skygge starter på 0 og fylles",
          "Vedvarende okkult påvirkning, forbannelser og det mørket tar fra deg."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-6",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 6,
      "columns": [
        "Grad",
        "Kast",
        "Bruk"
      ],
      "rows": [
        [
          "Triviell",
          "1T12; bare kritisk feil stopper deg",
          "Handlingen lykkes med mindre hovedkast 12 og ekko over målet bekrefter kritisk feil."
        ],
        [
          "Lett",
          "2T12, behold laveste",
          "Tydelig overtak, godt verktøy, hjelp eller et svært stort mål."
        ],
        [
          "Normal",
          "1T12",
          "Vanlig farlig eller usikker handling."
        ],
        [
          "Vanskelig",
          "2T12, behold høyeste",
          "Alvorlig hinder, press, mørke, svak posisjon eller lite mål."
        ],
        [
          "Umulig",
          "1T12; bare kritisk suksess lykkes",
          "Handlingen lykkes bare på hovedkast 1 og ekko lik eller under målet."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-7",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 7,
      "columns": [
        "Rent egenskapskast",
        "Kast",
        "Bruk"
      ],
      "rows": [
        [
          "Triviell",
          "Som vanlig",
          "Bare bekreftet kritisk feil ødelegger handlingen."
        ],
        [
          "Lett",
          "3T12, behold laveste",
          "Gunstige forhold, god posisjon eller enkel motstand."
        ],
        [
          "Normal",
          "2T12, behold laveste",
          "Vanlig usikker handling uten passende ferdighet."
        ],
        [
          "Vanskelig",
          "1T12",
          "Alvorlig hinder, press eller svak posisjon."
        ],
        [
          "Umulig",
          "Som vanlig",
          "Bare bekreftet kritisk suksess lykkes."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-8",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 8,
      "columns": [
        "Verdi",
        "Egenskap: samlet kostnad",
        "Ferdighet: samlet kostnad"
      ],
      "rows": [
        [
          "0",
          "Ikke mulig",
          "0"
        ],
        [
          "1",
          "0",
          "1"
        ],
        [
          "2",
          "2",
          "3"
        ],
        [
          "3",
          "6",
          "6"
        ],
        [
          "4",
          "12",
          "12"
        ],
        [
          "5",
          "24",
          "24"
        ],
        [
          "6",
          "48",
          "Ikke mulig"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-9",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 9,
      "columns": [],
      "rows": [
        [
          "Anbefalte startgrenser Maksimalt 5 i en egenskap, maksimalt 4 i en ferdighet, og høyst én verdi på hvert av disse toppnivåene. Egenskap 6 og ferdighet 5 er ment som legendariske nivåer."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-10",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 10,
      "columns": [
        "Kjøp",
        "Verdi",
        "Samlet kostnad"
      ],
      "rows": [
        [
          "Stål",
          "5",
          "24"
        ],
        [
          "List",
          "4",
          "12"
        ],
        [
          "Vilje",
          "3",
          "6"
        ],
        [
          "Rang",
          "2",
          "2"
        ],
        [
          "Strid",
          "4",
          "12"
        ],
        [
          "Ferd",
          "2",
          "3"
        ],
        [
          "Jakt",
          "3",
          "6"
        ],
        [
          "Håndverk",
          "2",
          "3"
        ],
        [
          "Skikk",
          "2",
          "3"
        ],
        [
          "Lære",
          "1",
          "1"
        ],
        [
          "Sum",
          "-",
          "72"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-11",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 11,
      "columns": [
        "Særpreg",
        "Virkning"
      ],
      "rows": [
        [
          "Jernhud",
          "Én gang per kamp kan du flytte 1 Blod-skade til Pust uten rustning."
        ],
        [
          "Skjoldmester",
          "Én gang per scene kan du Blokkere med skjold uten å betale reaksjonsprisen på 1 Pust."
        ],
        [
          "Seiglivet",
          "Første gang du faller til 0 Blod i en økt, får du handle på din neste time før du går ned. Mer Blod-skade feller deg straks."
        ],
        [
          "Berserkergang",
          "Første gang per kamp du tar Blod-skade i nærkamp, kan ditt neste nærkampangrep mot skadevolderen være Lett. Frem til da kan du ikke Dukke unna."
        ],
        [
          "Knuser",
          "Ved et kritisk treff med et våpen som har Hogg eller Knusende, kan du bruke våpentaggens kritiske effekt og samtidig gjøre målet Utsatt."
        ],
        [
          "Urokkelig grep",
          "Forsøk på å avvæpne, skyve eller rive deg ned er Vanskelige dersom du står støtt og ikke er overrasket."
        ],
        [
          "Krigersk pust",
          "Én gang per omgang, når du feller en fiende eller får en fiende til å flykte, gjenvinn 1 Pust."
        ],
        [
          "Stormløper",
          "Første Stål + Ferd-prøve i en scene for å bryte gjennom, storme frem eller nå en fiende gjennom kaos er Lett."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-12",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 12,
      "columns": [
        "Særpreg",
        "Virkning"
      ],
      "rows": [
        [
          "Kattemyk",
          "Vanlige fall, balanse og høyde gjør ikke alene en Ferd-prøve Vanskelig."
        ],
        [
          "Skyggeskritt",
          "Første forsøk i en scene på å snike deg, skjule deg eller forsvinne i mørket er Lett."
        ],
        [
          "Rask hånd",
          "Én gang per omgang kan du trekke, slippe, skjule eller gripe en liten gjenstand uten handling."
        ],
        [
          "Øyemål",
          "Første Jakt-prøve i en scene for å oppdage bakhold, spor, skjulte vakter eller farlig terreng er Lett."
        ],
        [
          "Felleblikk",
          "Vanlig feil når du undersøker en felle, lås eller mekanisme utløser ikke faren straks; kritisk feil gjør det."
        ],
        [
          "Bakholdsblikk",
          "Hvis du oppdager en fiende før kampen starter, er ditt første angrep eller din første manøver mot den fienden Lett."
        ],
        [
          "Rottegang",
          "Trange passasjer, takbjelker, ruiner, kloakk og smale hyller gjør ikke alene Ferd eller Tyveri Vanskelig."
        ],
        [
          "Skattevett",
          "Én gang per ruin, gravkammer eller skattekammer kan du spørre hva som virker mest verdifullt, farlig eller mistenkelig."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-13",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 13,
      "columns": [
        "Særpreg",
        "Virkning"
      ],
      "rows": [
        [
          "Urokkelig sinn",
          "Første Gru-kast i en scene er Lett."
        ],
        [
          "Blodlege",
          "Ved vellykket stabilisering med Håndverk og passende utstyr får pasienten 1 Blod. Pasienten kan handle igjen fra sin neste initiativtime, men er fortsatt Nede. Dette kan gjøres én gang hver gang pasienten faller til 0 Blod."
        ],
        [
          "Giftkjenner",
          "Første Håndverk-prøve i en scene for å identifisere, behandle eller fremstille gift eller motgift er Lett."
        ],
        [
          "Blod mot mørket",
          "Én gang per økt, når du får kritisk feil på et Gru-kast, kan du miste 1 Blod. Velg da Instinkt eller Skygge i stedet for å rammes av begge. Blodstapet kan ikke flyttes til Pust eller hindres."
        ],
        [
          "Ritualist",
          "Når du leder en rite, fyller vanlig suksess 1 ekstra felt på riteklokken. Kritisk feil rammer deg først."
        ],
        [
          "Smertebiter",
          "Én gang per scene kan du ignorere Nede, Utsatt eller en smertebasert hindring for én handling."
        ],
        [
          "Steinro",
          "Første gang du tar Blod-skade mens du holder en Besvergelse samlet, slipper du å betale 1 Pust for å beholde den."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-14",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 14,
      "columns": [
        "Særpreg",
        "Virkning"
      ],
      "rows": [
        [
          "Fryktet navn",
          "Første forsøk på å skremme vanlige motstandere i en scene er Lett."
        ],
        [
          "Krigsrop",
          "Når du feller en fiende, kan én nær alliert gjenvinne 1 Pust."
        ],
        [
          "Høvdingens røst",
          "Når du bruker Rang + Skikk for å samle mot, kan en vanlig suksess påvirke opptil to personer blant deg selv og nærstående allierte."
        ],
        [
          "Handelstunge",
          "Første Skikk-prøve i en scene for handel, lønn, bestikkelse eller forhandling om pris er Lett."
        ],
        [
          "Gjestfrihet",
          "Der dine klær, språk eller rykte gir mening, kan du alltid finne enkel ly, mat eller et navn å spørre etter uten kast."
        ],
        [
          "Hofftegn",
          "Sosiale hindre som bare skyldes rang, etikette eller adgang er aldri Umulige for deg; på det verste er de Vanskelige."
        ],
        [
          "Edsbunden",
          "Når du velger en farligere vei for å holde en ed, beskytte et bånd eller følge ære, gjenvinn 1 Pust. Maks én gang per scene."
        ],
        [
          "Kongelig mine",
          "Når du gir ordre til usikre soldater, tjenere eller håndlangere, må de ha en tydelig grunn for å nekte. Eventuelt Skikk-kast er Lett."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-15",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 15,
      "columns": [
        "Særpreg",
        "Virkning"
      ],
      "rows": [
        [
          "Slangedreper",
          "Første gang i en scene du treffer en enorm slange, et reptil eller slangeting, får angrepet +1 Vold. Gru gjelder fortsatt."
        ],
        [
          "Havulv",
          "Dårlig vær, sjøgang og våte dekk gjør ikke alene Ferd-prøver Vanskelige."
        ],
        [
          "Lotusherdet",
          "Første gift-, røyk- eller lotusfare i en økt er Lett å motstå."
        ],
        [
          "Monsterblikk",
          "Når du lykkes med Mysterier mot Gru, kan du alltid stille ett spørsmål om vesenets svakhet, også ved suksess i Vilje-feltene."
        ],
        [
          "Kongeblod",
          "Én gang per eventyr kan du kreve audiens, trygg passasje eller midlertidig beskyttelse fra noen som respekterer ætt eller tittel."
        ],
        [
          "Jernvilje",
          "Når Skygge ville nå Skyggegrensen, får du en siste scene med full kontroll før mørket tar deg."
        ],
        [
          "Skjebnemerket",
          "Én gang per kampanje kan du behandle et Umulig kast som Vanskelig. Hvis kastet feiler, blir konsekvensen legendarisk alvorlig."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-16",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 16,
      "columns": [],
      "rows": [
        [
          "Initiativ Rolleperson: 1T6 + List. SLP eller skapning: 1T6 + Ini for hver initiativmarkør. En gruppe av småfiender ruller én gang med gruppens Ini og bruker én felles markør. Resultatet ligger fra 2 til 12. Plasser markøren på tilsvarende time, og tell deretter klokken ned fra 12 til 1."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-17",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 17,
      "columns": [
        "Handling",
        "Kort regel"
      ],
      "rows": [
        [
          "Angrip",
          "Slå Stål + Strid. Ved suksess gjør våpenet sin Vold."
        ],
        [
          "Manøver",
          "Slå et passende kast, vanligvis Stål + Strid i nærkamp. Ved suksess gjør du ingen vanlig skade, men påfører én passende tilstand fra 6.3."
        ],
        [
          "Hold vakt",
          "Få én ekstra forsvarsreaksjon som varer til din neste aktivering. Den kan brukes til å Blokkere for en nær alliert."
        ],
        [
          "Trekk pusten",
          "Gjenvinn 2 Pust dersom du ikke er i nærkamp eller under direkte press."
        ],
        [
          "Bruk utstyr",
          "Drikk, kast, tenn, reparer, stabiliser eller bruk et verktøy."
        ],
        [
          "Trolldom",
          "Utfør et Tegn straks eller start en Besvergelse som utløses ved begynnelsen av din neste aktivering."
        ],
        [
          "Beredskap",
          "Erklær en konkret utløser. Handlingen skjer rett før utløseren senere i omgangen; ellers går den tapt."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-18",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 18,
      "columns": [
        "Tilstand",
        "Regel"
      ],
      "rows": [
        [
          "Nede",
          "Du ligger, kneler eller har mistet fotfestet. Å reise seg krever bevegelsen din. Angrep mot deg i nærkamp er Lett til du reiser deg."
        ],
        [
          "Avvæpnet",
          "Du mister våpenet, eller det havner ute av klar bruk. Å hente, trekke nytt eller få kontroll på det krever handling eller passende bevegelse."
        ],
        [
          "Presset",
          "Du mister rom, dekning eller initiativ. Din neste handling som krever ro, sikte eller konsentrasjon er Vanskelig."
        ],
        [
          "Fastholdt",
          "Du kan ikke flytte deg fritt. Dukke unna er umulig, og handlinger som krever bevegelse er Vanskelige eller umulige. Å bryte seg selv eller en nær alliert fri krever en handling og et passende kast, vanligvis Stål + Ferd. Ved suksess fjernes Fastholdt."
        ],
        [
          "Utsatt",
          "Du har mistet balanse, dekning, retning eller kampstilling. Det neste angrepet eller den neste manøveren mot deg før din neste aktivering er Lett. Deretter fjernes Utsatt. Hvis ingen utnytter tilstanden før din neste aktivering, fjernes den da."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-19",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 19,
      "columns": [
        "Reaksjon",
        "Regel"
      ],
      "rows": [
        [
          "Dukke unna",
          "Slå Stål + Ferd, høyst mål 6. Ved suksess unngår du hele treffet og må straks vike til en nærliggende posisjon; du velger selv hvor, men finnes ingen trygg plass, er Dukke unna umulig. Ved feil virker treffet fullt mot Blod, og Vern kan ikke flytte skaden. Ved kritisk feil blir du i tillegg Nede eller Utsatt."
        ],
        [
          "Blokkere",
          "Slå Stål + Strid, høyst mål 6; krever et trukket våpen eller skjold. Ved suksess tar Pust hele treffets skade etter at reaksjonsprisen er betalt. Skade du ikke har Pust til, går til Blod. Ved feil virker treffet fullt mot Blod, og Vern kan ikke flytte skaden. Ved kritisk feil skades, mistes eller slås blokkeringsredskapet til side."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-20",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 20,
      "columns": [
        "Figur",
        "Viktige verdier",
        "Utstyr"
      ],
      "rows": [
        [
          "Kara, gravrøver fra Gråmark (4.3)",
          "Pust 9, Blod 8, Last 7. Stål + Strid 9, Stål + Ferd 7.",
          "Sverd Vold 3, brynje Vern 2, skjold."
        ],
        [
          "Dara, tyv og bueskytter",
          "Stål + Strid 5. Hun bruker samme Strid-klokke for avstandsvåpen og står på kort avstand.",
          "Kortbue Vold 3."
        ],
        [
          "Vaktsersjant",
          "Ini +2, Pust 6, Blod 5, Last 4. Kastmål 6.",
          "Spyd Vold 3, lær og skjold: samlet Vern 2."
        ],
        [
          "Bueskytter",
          "Ini +4, Pust 3, Kastmål 5, Blod 3, Vern 0. Småfiende uten forsvarsreaksjon.",
          "Kortbue Vold 3."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-21",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 21,
      "columns": [
        "Regel vist",
        "Hva eksempelet viser"
      ],
      "rows": [
        [
          "Initiativ",
          "Rollepersoner bruker 1T6 + List; SLP-er bruker 1T6 + Ini. Alle plasseres på klokken, og handlingene går fra 12 ned til 1."
        ],
        [
          "Dukke unna",
          "Koster 1 Pust og bruker reaksjonen; ved suksess unngås hele treffet."
        ],
        [
          "Kritisk treff",
          "Et kritisk treff kan gi en tilstand i tillegg, her Utsatt."
        ],
        [
          "Utsatt",
          "Neste angrep eller manøver før målets neste aktivering er Lett, og tilstanden fjernes når den utnyttes."
        ],
        [
          "Rustning",
          "Vern flytter skade fra Blod til Pust; kroppen reddes, men kampstilling og utholdenhet tapes."
        ],
        [
          "Tynget",
          "Når gjeldende Pust faller under Last, blir figuren Tynget."
        ],
        [
          "Blokkere",
          "Koster 1 Pust; ved suksess går treffets skade til Pust i stedet for Blod."
        ],
        [
          "Moral",
          "Når lederen faller eller halvparten er ute, slår småfiender 1T12 mot gruppens faktiske Kastmål; feil betyr flukt eller overgivelse."
        ],
        [
          "Soner og forfølgelse",
          "Hver rolleperson har egen markør på forfølgelsessporet. Suksess flytter mot eget mål, feil motsatt. Lang avstand gjør skudd Vanskelige."
        ],
        [
          "Dødsklokken",
          "Ved 0 Blod er figuren nede og døende. Overskytende og nytt Blod-tap gir dødsmerker. Det første tidsbaserte dødsmerket kommer ved slutten av neste omgang; deretter kommer ett ved slutten av hver omgang, til figuren stabiliseres eller klokken fylles."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-22",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 22,
      "columns": [
        "Vold",
        "Typisk våpen"
      ],
      "rows": [
        [
          "1",
          "Neve, spark, grep og andre Ublodige angrep."
        ],
        [
          "2",
          "Kniv, kølle, improvisert våpen, kastespyd, slynge, kastkniv og mindre bitt."
        ],
        [
          "3",
          "Sverd, håndøks, spyd, stridskølle, kortbue og vanlige væpnede angrep."
        ],
        [
          "4",
          "Krigsbue, ridende lansestøt, løveangrep og andre kraftige angrep."
        ],
        [
          "5",
          "Storøks, tohåndssverd, pike eller hellebard, armbrøst og svært kraftig monsterangrep."
        ],
        [
          "6",
          "Beleiringsvåpen, kolossalt angrep eller særskilt destruktiv magi."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-23",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 23,
      "columns": [
        "Rustning",
        "Vern",
        "Regel"
      ],
      "rows": [
        [
          "Lær, polstring, skinn",
          "1",
          "Kan flytte inntil 1 skade fra Blod til Pust."
        ],
        [
          "Brynje, skjell, brystplate",
          "2",
          "Kan flytte inntil 2 skade fra Blod til Pust."
        ],
        [
          "Tung brynje og plater",
          "3",
          "Kan flytte inntil 3 skade. Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-24",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 24,
      "columns": [
        "Tagg",
        "Virkning"
      ],
      "rows": [
        [
          "Skjult",
          "Kan bæres uten å vekke vanlig oppmerksomhet."
        ],
        [
          "Lang",
          "Holder fiender på avstand og kan brukes fra andre rekke."
        ],
        [
          "Kastbar",
          "Kan angripes med på kort eller nær avstand før våpenet må hentes."
        ],
        [
          "Skudd",
          "Kan brukes på avstand og har Ammunisjon 6."
        ],
        [
          "Tung",
          "Krever to hender og kan ikke kombineres med skjold."
        ],
        [
          "Langsom",
          "Krever en handling for å lades etter bruk."
        ],
        [
          "Fangende",
          "Kan gjøre målet Fastholdt eller trekke det til en nærliggende posisjon i stedet for å gjøre skade."
        ],
        [
          "Rytter",
          "Gir +1 Vold ved et vellykket ridende stormløp."
        ],
        [
          "Hogg",
          "Kritisk effekt kan bryte skjold, tau eller utsatt materiale."
        ],
        [
          "Stikk",
          "Kritisk effekt kan ignorere all rustning mot treffet."
        ],
        [
          "Knusende",
          "Kritisk effekt kan slå ned eller skade harde gjenstander."
        ],
        [
          "Ublodig",
          "Skaden går normalt til Pust; ved 0 Pust kan den gå til Blod."
        ],
        [
          "Skjørt",
          "Våpenet brekker ved kritisk feil, og kan brekke når det blokkerer et hardt treff."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-25",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 25,
      "columns": [
        "Trekk",
        "Forklaring"
      ],
      "rows": [
        [
          "Styrke",
          "Hvor hardt faren rammer. Vanligvis 1-4."
        ],
        [
          "Rammer",
          "Hva faren skader eller fyller: Pust, Blod eller Skygge."
        ],
        [
          "Tid",
          "Når faren virker: straks, hver omgang, hver scene, hver time eller hver dag."
        ],
        [
          "Varighet",
          "Hvor lenge faren varer: én gang, til behandlet, til slukket, til unnsluppet eller til klokken fylles."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-26",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 26,
      "columns": [
        "Fare",
        "Motstandsklokke"
      ],
      "rows": [
        [
          "Røyk, drukning, kvelning, bedøvelse, utmattelse",
          "Pust"
        ],
        [
          "Ild, syre, gift, feber, infeksjon, blodtap",
          "Blod"
        ],
        [
          "Forbannelse, lotusdrøm, demonisk smitte",
          "Skyggegrense"
        ],
        [
          "Utfall",
          "Virkning"
        ],
        [
          "Kritisk suksess",
          "Faren brytes eller unngås helt."
        ],
        [
          "Suksess",
          "Ingen virkning nå."
        ],
        [
          "Feil",
          "Faren virker normalt."
        ],
        [
          "Kritisk feil",
          "Faren virker dobbelt, eller virker én ekstra gang straks."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-27",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 27,
      "columns": [
        "Høyde",
        "Eksempel",
        "",
        "Fallverdi"
      ],
      "rows": [
        [
          "1-2 m",
          "Lav mur, bord, vogn",
          "",
          "1"
        ],
        [
          "3-4 m",
          "Hest i fart, lav balkong, hustak",
          "",
          "2"
        ],
        [
          "5-8 m",
          "Ruinmur, mast, høy terrasse",
          "",
          "4"
        ],
        [
          "9-12 m",
          "Tårn, klippeavsats, tempeltrapp",
          "",
          "6"
        ],
        [
          "13-24 m",
          "Høyt tårn, bymur, fjellhylle",
          "",
          "8"
        ],
        [
          "25+ m",
          "Avgrunn, stup, fjellside",
          "",
          "12 eller Umulig"
        ],
        [
          "Utfall",
          "Virkning",
          ""
        ],
        [
          "Kritisk suksess",
          "Ingen skade ved Fallverdi 1-2; ellers halv skade. Figuren lander kontrollert.",
          ""
        ],
        [
          "Suksess",
          "Halv Fallverdi i Blod, rund opp. Figuren er Nede.",
          ""
        ],
        [
          "Feil",
          "Full Fallverdi i Blod. Figuren er Nede.",
          ""
        ],
        [
          "Kritisk feil",
          "Full Fallverdi +2 i Blod, og noe brekker, mistes eller setter seg fast.",
          ""
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-28",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 28,
      "columns": [
        "Styrke",
        "Eksempel"
      ],
      "rows": [
        [
          "1",
          "Glør, fakkel, svak syre."
        ],
        [
          "2",
          "Bål, kokende olje, alkymisk ild."
        ],
        [
          "3",
          "Husbrann, sterk syre, smeltet metall."
        ],
        [
          "4",
          "Magisk ild, demonisk flamme eller annen legendarisk fare."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-29",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 29,
      "columns": [
        "Trekk",
        "Forklaring"
      ],
      "rows": [
        [
          "Styrke",
          "1 mild, 2 farlig, 3 dødelig, 4 legendarisk."
        ],
        [
          "Rammer",
          "Pust, Blod eller Skygge."
        ],
        [
          "Tid",
          "Når giften virker første gang; gjentakende gift oppgir også intervallet mellom senere virkninger."
        ],
        [
          "Varighet",
          "Én gang eller gjentakende."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-30",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 30,
      "columns": [
        "Gift",
        "Styrke",
        "Rammer",
        "Tid",
        "Varighet"
      ],
      "rows": [
        [
          "Svak sårgift",
          "1",
          "Blod",
          "Straks",
          "Én gang"
        ],
        [
          "Slangegift",
          "2",
          "Blod",
          "Straks; deretter hver time",
          "Gjentakende"
        ],
        [
          "Søvndråper",
          "2",
          "Pust",
          "Etter én scene",
          "Én gang; ved 0 Pust sovner offeret"
        ],
        [
          "Svart lotus",
          "3",
          "Pust",
          "Straks",
          "Ved feil også 1 Skygge"
        ],
        [
          "Demonblod",
          "2",
          "Skygge",
          "Straks",
          "Én gang; kritisk feil gir 2 ekstra Skygge"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-31",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 31,
      "columns": [
        "Døgnutfall",
        "Virkning"
      ],
      "rows": [
        [
          "Kritisk suksess",
          "Fjern felt lik Styrke. Hvis klokken tømmes, er figuren frisk."
        ],
        [
          "Suksess",
          "Sykdommen forverres ikke. Ved full hvile fjern 1 felt."
        ],
        [
          "Feil",
          "Marker felt lik Styrke og utløs symptom."
        ],
        [
          "Kritisk feil",
          "Marker dobbelt Styrke og utløs alvorlig symptom."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-32",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 32,
      "columns": [
        "Sykdom",
        "Styrke",
        "Klokke",
        "Motstand",
        "Symptom"
      ],
      "rows": [
        [
          "Sumpfeber",
          "1",
          "6",
          "Blod",
          "Mist 1 Pust; naturlig heling stanser det døgnet."
        ],
        [
          "Rød hoste",
          "2",
          "6",
          "Blod",
          "Mist 1 Blod; kamp og hard reise er Vanskelig neste døgn."
        ],
        [
          "Ørkenråte",
          "2",
          "12",
          "Blod",
          "Mist 1 Blod og 1 Pust."
        ],
        [
          "Gravpest",
          "3",
          "12",
          "Blod",
          "Mist 2 Pust og få 1 Skygge."
        ],
        [
          "Slangegudens merke",
          "2",
          "12",
          "Skyggegrense",
          "Få 1 Skygge; ved krise få 2 Skygge."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-33",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 33,
      "columns": [
        "Styrke",
        "Eksempel"
      ],
      "rows": [
        [
          "1",
          "Sulten, kald natt, lang dag uten hvile."
        ],
        [
          "2",
          "Tørst i ørken, vinterstorm, hard marsj uten mat."
        ],
        [
          "3",
          "Dødelig hete, isstorm, flere dager uten vann."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-34",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 34,
      "columns": [
        "Gru",
        "Eksempel"
      ],
      "rows": [
        [
          "1",
          "Vandrende lik, grotesk ritual, unaturlig stemme eller tydelig forbannelse."
        ],
        [
          "2",
          "Demon, levende statue, enorm menneskeetende slange eller umulig forvandling."
        ],
        [
          "3",
          "Utenomjordisk vesen, gammel gud eller en åpenbaring som bryter virkeligheten."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-35",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 35,
      "columns": [],
      "rows": [
        [
          "Grunnkast for magi Betal Hemmelighetens pris i Pust, og slå Vilje + Mysterier. Suksess virker. Kritisk suksess øker rekkevidde, varighet, antall mål eller Vold med 1. Ved feil er prisen betalt uten virkning. Kritisk feil gir minst 1 Skygge og en passende forvrengning."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-36",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 36,
      "columns": [
        "Type",
        "Tid",
        "Omfang"
      ],
      "rows": [
        [
          "Tegn",
          "Straks på din time",
          "Sansing, små varsler, kort påvirkning eller diskret overnaturlig handling."
        ],
        [
          "Besvergelse",
          "Startes på din time; utløses ved begynnelsen av neste aktivering",
          "Kraftig virkning mot person, gruppe eller område."
        ],
        [
          "Rite",
          "Fremdriftsklokke 12, 24 eller 60",
          "Bindinger, forbannelser, åndekalling, vær, store porter og kampanjekrefter."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-37",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 37,
      "columns": [
        "Hemmelighet",
        "Pris / tid",
        "Virkning",
        "Bakslag"
      ],
      "rows": [
        [
          "Lotusdrømmen",
          "1 Pust / straks",
          "En sovende person svarer på et spørsmål i bilder.",
          "Personen våkner med et minne som ikke er sitt eget."
        ],
        [
          "Gravens stemme",
          "1 Pust / straks",
          "Still et lik ett spørsmål. Svaret kommer som bilde, navn eller tegn.",
          "Den døde stiller et krav tilbake."
        ],
        [
          "Askeskrift",
          "1 Pust / straks",
          "Skjult, brent eller visket tekst blir synlig et øyeblikk.",
          "Teksten endres og nevner trollmannen."
        ],
        [
          "Blodets retning",
          "1 Pust / straks",
          "En dråpe blod peker mot sin eier, slekt eller kilde.",
          "Blodet peker også tilbake."
        ],
        [
          "Hule øret",
          "1 Pust / straks",
          "Du hører gjennom dør, stein, jord eller kistelokk i noen åndedrag.",
          "Noe på den andre siden hører deg."
        ],
        [
          "Ormens hvisken",
          "1 Pust / straks",
          "Du kan stille én slange eller giftig småskapning et enkelt spørsmål.",
          "Den krever varme, blod eller et løfte."
        ],
        [
          "Sandens varsel",
          "1 Pust / straks",
          "Sand, støv eller aske viser ferske spor, skjult passasje eller nær fare.",
          "Sporene leder også noe mot deg."
        ],
        [
          "Tredje skygge",
          "1 Pust / straks",
          "Du ser om en person, ting eller dør er forbannet, besatt eller umenneskelig.",
          "Det du ser, ser deg."
        ],
        [
          "Voktertegnet",
          "1 Pust / straks",
          "Merk en dør, grav eller gjenstand; du vet om noen bryter merket før soloppgang.",
          "Merket varsler også den som bryter det."
        ],
        [
          "Sårseglet",
          "1 Pust / straks",
          "En blødning stanser til scenen er over, eller stabilisering blir Lett.",
          "Såret åpner seg; pasienten mister 1 Blod."
        ],
        [
          "Maskens sanne ansikt",
          "1 Pust / straks",
          "Du ser et glimt av sann form bak maske, forkledning, besettelse eller trolldom.",
          "Ansiktet ser ditt sanne begjær."
        ],
        [
          "Knokkelvarsel",
          "1 Pust / straks",
          "Kast bein, tenner eller småstein; spillederen sier om neste vei varsler blod, mørke eller løgn.",
          "Varselet er sant, men peker mot den farligste tolkningen."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-38",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 38,
      "columns": [
        "Hemmelighet",
        "Pris",
        "Virkning",
        "Bakslag"
      ],
      "rows": [
        [
          "Den svarte vinden",
          "2 Pust",
          "Slukker vanlige flammer og fyller området med støv, aske eller sand; syn gjennom området er Vanskelig.",
          "Vinden hvisker trollmannens navn til alle i mørket."
        ],
        [
          "Gravhånden",
          "2 Pust",
          "Død jord, røtter eller likhender griper ett mål og gjør det Fastholdt.",
          "Hånden griper feil mål, eller slipper ikke etterpå."
        ],
        [
          "Jernslangen",
          "2 Pust",
          "Tau, lenke, rem eller kjede vrir seg og binder, trekker eller låser.",
          "Den binder eieren eller nærmeste allierte."
        ],
        [
          "Slangens hud",
          "2 Pust",
          "Når Besvergelsen utløses, får du Vern 2 resten av scenen. Har du rustning, bruker du den høyeste Vern-verdien; de legges ikke sammen. Skjold virker som vanlig.",
          "Huden sprekker; mist 1 Pust eller få et synlig slangemerke."
        ],
        [
          "Ormens gave",
          "2 Pust",
          "Ett våpen, bitt eller kyss blir giftig; neste treff påfører Gift Styrke 2 mot Blod.",
          "Giften lekker inn i bæreren."
        ],
        [
          "Speilets løgn",
          "2 Pust",
          "Et villig mål bærer en annens ansikt resten av scenen; speil og stille vann kan avsløre sannheten.",
          "Speilet beholder det falske ansiktet."
        ],
        [
          "Den døde kongens røst",
          "2 Pust",
          "Ett menneskelig mål som frykter rang, ed eller forbannelse stanser, nøler eller kneler.",
          "Målet hører i stedet trollmannens sanne frykt."
        ],
        [
          "Nattens slør",
          "2 Pust",
          "Et lite område dekkes av unaturlig skygge; skudd og leting gjennom sløret er Vanskelig.",
          "Noe annet kan se klart gjennom sløret."
        ],
        [
          "Bloddukkens tråd",
          "3 Pust",
          "Med blod, hår eller negl kan du tvinge ett mål til ett kort rykk, ord eller blikk.",
          "Tråden binder også trollmannens hånd."
        ],
        [
          "Idolets øye",
          "2 Pust",
          "Et idol, en maske eller en statue peker ut den som lyver, skjuler blodskyld eller bærer forbannelse.",
          "Idolet krever at løgnen straffes."
        ],
        [
          "Stjernegudens siste drøm",
          "3 Pust",
          "En fremmed relikvie viser ett mål en umenneskelig sannhet; målet møter Gru 2 eller blir Utsatt.",
          "Trollmannen ser også sin egen endelige skjebne og får 1 Skygge."
        ],
        [
          "Den tørre tørsten",
          "3 Pust",
          "Ett mål eller en liten gruppe mister Pust lik 2 og kjenner ørken, alder og død i kroppen.",
          "Trollmannen tørster etter blod eller vann til scenen slutter."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-39",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 39,
      "columns": [
        "Hemmelighet",
        "Pris / tid",
        "Virkning",
        "Bakslag"
      ],
      "rows": [
        [
          "Navnet som binder",
          "Rite 12; sant navn og blod",
          "Bind en ånd, demon eller død skygge til et sted, menneske eller objekt.",
          "Bindingen virker, men vesenet får et krav."
        ],
        [
          "De tolv segl",
          "Rite 12; voks, jern og ed",
          "Forsegl en dør, grav, kiste eller portal mot vanlige inntrengere.",
          "Noe blir forseglet på feil side."
        ],
        [
          "Sand som husker",
          "Rite 12; stedets støv eller aske",
          "Stedet viser én viktig hendelse som skjedde der.",
          "Noen fra synet ser tilbake."
        ],
        [
          "Den døde konges råd",
          "Rite 12; krone, bein eller navn",
          "Kall en gammel herskers skygge og still tre spørsmål.",
          "Skyggen krever at ett råd følges."
        ],
        [
          "Sjøens løfte",
          "Rite 12; salt, blod og tau",
          "Bind vind eller strøm til én reise.",
          "Havet krever et navn før reisen slutter."
        ],
        [
          "Mørkvannets speil",
          "Rite 24; sølv, mørkt vann og navn",
          "Se en navngitt person, gjenstand eller sal i et speil.",
          "Den andre siden kan se tilbake."
        ],
        [
          "Porten under månen",
          "Rite 24; måneskinn, gravstøv og nøkkel",
          "Åpne en skjult vei gjennom ruin, fjell, grav eller glemt mur.",
          "Veien åpner også for noe som husker den gamle stien."
        ],
        [
          "Slangens bryllup",
          "Rite 24; gift og villig blod",
          "Gi et villig mål et slangetrekk: hud, blikk, tunge eller bitt.",
          "Slangens vilje følger med."
        ],
        [
          "Kongens forbannelse",
          "Rite 24; navn, jord og brutt ed",
          "Legg en forbannelse over en hersker, høvding, slekt eller bannerfører.",
          "Forbannelsen binder også trollmannen til slekten."
        ],
        [
          "Idolets appetitt",
          "Rite 24; offer og relikvie",
          "Et idol avslører hvor en skatt, fiende eller hellig ting befinner seg.",
          "Idolet krever mer før det tier."
        ],
        [
          "Byens pestdrøm",
          "Rite 60; svart lotus og byens navn",
          "En leir, bydel eller festning hjemsøkes av feber, mareritt og varsler.",
          "Drømmen følger én av deltakerne hjem."
        ],
        [
          "Den syvende port",
          "Rite 60; stjernerett tid og offer",
          "Åpne, stenge eller forsegle en vei til et sted utenfor menneskenes verden.",
          "Noe rekker gjennom før porten lukkes."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-40",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 40,
      "columns": [
        "Skala",
        "Blod",
        "Initiativmarkører"
      ],
      "rows": [
        [
          "Menneskelig",
          "Én avledet Blod-klokke",
          "1"
        ],
        [
          "Stor",
          "12 + 12",
          "2"
        ],
        [
          "Enorm",
          "12 + 12 + 12",
          "2-3"
        ],
        [
          "Kolossal",
          "Opptil fem ringer, totalt 60",
          "2-3"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-41",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 41,
      "columns": [
        "Del",
        "Når klokken brytes"
      ],
      "rows": [
        [
          "Rigg",
          "Skipet kan ikke seile eller unnslippe normalt."
        ],
        [
          "Mannskap",
          "Skipet overgir seg, mister angrep eller kan bordes."
        ],
        [
          "Ror",
          "Skipet kan ikke snu eller ramme kontrollert."
        ],
        [
          "Skrog, første ring",
          "Kraftig lekkasje og tap av fart."
        ],
        [
          "Skrog, andre ring",
          "Skipet synker eller blir vrak."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-42",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 42,
      "columns": [
        "Enhet",
        "Verdi",
        "Bruk"
      ],
      "rows": [
        [
          "Bit",
          "1",
          "Småmynt og daglige kjøp."
        ],
        [
          "Halvmark",
          "6 bit",
          "Praktisk regneenhet; kan være en faktisk mynt lokalt."
        ],
        [
          "Mark",
          "12 bit",
          "Vanlig sølv- eller vektenhet."
        ],
        [
          "Dobbeltmark",
          "24 bit",
          "Praktisk prissteg."
        ],
        [
          "Skokk",
          "5 mark = 60 bit",
          "Verdifull betaling, våpen og bestikkelser."
        ],
        [
          "Krone",
          "12 mark = 144 bit",
          "Formue, rustning, dyr og større handel."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-43",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 43,
      "columns": [
        "Pris",
        "Nivå",
        "Typisk kjøp"
      ],
      "rows": [
        [
          "1 bit",
          "Småpenger",
          "Brød, øl, lys."
        ],
        [
          "3 bit",
          "Billig",
          "Måltid, fakkel, enkel tjeneste."
        ],
        [
          "6 bit",
          "Vanlig",
          "Dagsrasjon, enkel seng."
        ],
        [
          "1 mark",
          "Betydelig",
          "Dolk, privat rom, mindre behandling."
        ],
        [
          "2 mark",
          "Kostbart",
          "Hjelm, skjold, bue, verktøy."
        ],
        [
          "1 skokk",
          "Verdifullt",
          "Sverd, lett rustning, alvorlig bestikkelse."
        ],
        [
          "1 krone",
          "Formue",
          "Brynje, ridehest, sjelden ingrediens."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-44",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 44,
      "columns": [
        "Utstyr",
        "Pris"
      ],
      "rows": [
        [
          "Sverd",
          "1 skokk"
        ],
        [
          "Lær eller herdet skinn",
          "1 skokk"
        ],
        [
          "Dolk",
          "1 mark"
        ],
        [
          "Skjold",
          "2 mark"
        ],
        [
          "Kappe og soveteppe",
          "6 bit"
        ],
        [
          "Seks rasjoner",
          "6 bit"
        ],
        [
          "Vannskinn",
          "3 bit"
        ],
        [
          "Seks fakler",
          "3 bit"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-45",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 45,
      "columns": [
        "Situasjon",
        "Bruk"
      ],
      "rows": [
        [
          "Ingen interessant risiko",
          "Ikke kast; beskriv resultatet."
        ],
        [
          "Enkel handling, men katastrofe mulig",
          "Triviell. Bare bekreftet kritisk feil stopper handlingen."
        ],
        [
          "Vanlig farlig eller usikker handling",
          "Normal. Slå 1T12."
        ],
        [
          "Tydelig overtak, god plan, hjelp eller godt verktøy",
          "Lett. Slå 2T12 og behold laveste."
        ],
        [
          "Alvorlig hinder, press, mørke, liten åpning eller dårlig posisjon",
          "Vanskelig. Slå 2T12 og behold høyeste."
        ],
        [
          "Nesten utenkelig handling",
          "Umulig. Bare bekreftet kritisk suksess lykkes."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-46",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 46,
      "columns": [
        "Feiltype",
        "Mulig konsekvens"
      ],
      "rows": [
        [
          "Kamp",
          "Utsatt, Nede, mist våpen, tap Pust, fienden får posisjon."
        ],
        [
          "Ruin",
          "Alarm, felle, tid går, forsyninger brukes."
        ],
        [
          "Sosialt",
          "Pris øker, rykte skades, feil person hører det."
        ],
        [
          "Magi",
          "Skygge, feil mål, varslet makt, svekket binding."
        ],
        [
          "Reise",
          "Tapt tid, tapt Pust, sykdom, farlig vær, ny fareklokke."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-47",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 47,
      "columns": [
        "Klokke",
        "Bruk"
      ],
      "rows": [
        [
          "6",
          "Kort fare: alarm, brann, gift, vakter som nærmer seg."
        ],
        [
          "12",
          "Scene eller rom: jakt, felle, duell, mindre rite, lås under press."
        ],
        [
          "24",
          "Døgn eller område: reise, beleiring, byuro, utforskning."
        ],
        [
          "60",
          "Kampanjeplan: kult, felttog, stor rite, ekspedisjon."
        ],
        [
          "144",
          "Kosmisk eller kongerikeknakkende katastrofe."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-48",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 48,
      "columns": [
        "SLP",
        "Ini / Kastmål",
        "Pust / Blod",
        "Vold / Vern",
        "Særtrekk"
      ],
      "rows": [
        [
          "Håndlanger",
          "+2 / 4",
          "2 / 2",
          "2–3 / 0",
          "Handler i gruppe; flykter lett."
        ],
        [
          "Vakt eller soldat",
          "+2 / 5",
          "4 / 4",
          "3 / 1",
          "Skjold eller spyd."
        ],
        [
          "Veteran",
          "+3 / 7",
          "6 / 6",
          "3 / 2",
          "Forsvarsreaksjon."
        ],
        [
          "Trollmann",
          "+2 / 5",
          "6 / 4",
          "2 / 0",
          "Mysterier 7; to Hemmeligheter."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-49",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 49,
      "columns": [
        "Ting",
        "Spørsmål"
      ],
      "rows": [
        [
          "Felle",
          "Hva utløser den? Hva varsler den? Hva gjør den? Hvordan kan den unngås?"
        ],
        [
          "Fare",
          "Styrke? Rammer? Tid? Varighet? Hva gjør den Lett eller Vanskelig?"
        ],
        [
          "Relikvie",
          "Hva gjør den? Hva koster den? Hvem vil ha den? Hva skjer ved Bakslag?"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-50",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 50,
      "columns": [
        "Grad",
        "Typiske årsaker"
      ],
      "rows": [
        [
          "Lett",
          "Godt verktøy, tid, hjelp, overtak, stort mål, god informasjon."
        ],
        [
          "Vanskelig",
          "Mørke, hastverk, smerte, Tynget, liten åpning, dårlig posisjon, skjult mål."
        ],
        [
          "Triviell",
          "Bare kritisk feil ville vært interessant."
        ],
        [
          "Umulig",
          "Bare et mirakel ville være interessant, og konsekvensen ved feil er stor."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-51",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 51,
      "columns": [
        "Forbedring",
        "Kostnad"
      ],
      "rows": [
        [
          "Ferdighet 0 -> 1",
          "1 erfaring"
        ],
        [
          "Ferdighet 1 -> 2",
          "2 erfaring"
        ],
        [
          "Ferdighet 2 -> 3",
          "3 erfaring"
        ],
        [
          "Ferdighet 3 -> 4",
          "6 erfaring"
        ],
        [
          "Ferdighet 4 -> 5",
          "12 erfaring + stor bragd"
        ],
        [
          "Egenskap 1 -> 2",
          "2 erfaring"
        ],
        [
          "Egenskap 2 -> 3",
          "4 erfaring"
        ],
        [
          "Egenskap 3 -> 4",
          "6 erfaring"
        ],
        [
          "Egenskap 4 -> 5",
          "12 erfaring"
        ],
        [
          "Egenskap 5 -> 6",
          "24 erfaring + legendarisk bragd"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-52",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 52,
      "columns": [
        "Valget du kjøper nå",
        "Kostnad"
      ],
      "rows": [
        [
          "3. valg totalt",
          "6 erfaring"
        ],
        [
          "4. valg totalt",
          "12 erfaring"
        ],
        [
          "5. valg totalt",
          "24 erfaring + tydelig bragd"
        ],
        [
          "6. valg totalt eller senere",
          "48 erfaring + legendarisk bragd"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-53",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 53,
      "columns": [
        "Vurderingsområde",
        "Hva spillederen vurderer"
      ],
      "rows": [
        [
          "Rollefasthet",
          "Ble bakgrunn, mål, holdninger, bånd og svakheter synlige i rollepersonens valg og handlinger?"
        ],
        [
          "Meningsfulle valg",
          "Tok rollepersonen valg som skapte risiko, kostnad, konflikt eller varige følger?"
        ],
        [
          "Samspill",
          "Bidro spilleren til scener, reagerte på de andre rollepersonene og ga andre plass til å påvirke historien?"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-54",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 54,
      "columns": [
        "Sum av karakterene",
        "Erfaring"
      ],
      "rows": [
        [
          "3-4",
          "1"
        ],
        [
          "5-7",
          "2"
        ],
        [
          "8-10",
          "3"
        ],
        [
          "11-12",
          "4"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-55",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 55,
      "columns": [
        "+1 erfaring for",
        "Spørsmål"
      ],
      "rows": [
        [
          "Rollefasthet",
          "Ble mål, bakgrunn, bånd, brist, tro eller holdning synlig i et faktisk valg?"
        ],
        [
          "Meningsfullt valg",
          "Tok rollepersonen et valg som skapte risiko, kostnad, konflikt eller varige følger?"
        ],
        [
          "Samspill",
          "Bidro spilleren til andres scener, reagerte på andre rollepersoner eller ga andre plass?"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-56",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 56,
      "columns": [
        "Tema",
        "Regel"
      ],
      "rows": [
        [
          "Handlingskast",
          "T12. Mål = fast egenskap + ferdighet; 1-mål lykkes, og 12 mislykkes alltid."
        ],
        [
          "Rene egenskapskast",
          "Bare når ingen ferdighet tydelig dekker handlingen. Hvis en ferdighet passer, brukes den selv om den er lav. Slå mot egenskapen alene, ett trinn lettere: Normal 2T12 lavest; Vanskelig 1T12; Lett 3T12 lavest."
        ],
        [
          "12",
          "Alltid feil på handlingskast."
        ],
        [
          "1 + ekko",
          "Kritisk suksess dersom ekkoet er lik eller under målet."
        ],
        [
          "12 + ekko",
          "Kritisk feil dersom ekkoet er over målet."
        ],
        [
          "Triviell / Lett / Normal / Vanskelig / Umulig",
          "Triviell feiler bare på bekreftet kritisk feil; Lett 2T12 lavest; Normal 1T12; Vanskelig 2T12 høyest; Umulig lykkes bare på bekreftet kritisk suksess."
        ],
        [
          "Pust",
          "Stål + List; starter full. Overskytende tvunget Pust-tap går til Blod; Pust som betales som kostnad gjør ikke det uten uttrykkelig regel. Kort pause krever faktisk trygghet."
        ],
        [
          "Blod",
          "Stål + Vilje; starter full; 0 betyr nedkjempet og døende. Overskytende Blod-tap ved 0 og nytt Blod-tap mens figuren er døende gir dødsmerker. Første tidsbaserte dødsmerke kommer ved slutten av omgangen etter fallet, eller ved slutten av neste scene utenfor kamp (se 5.2)."
        ],
        [
          "Skygge / Skyggegrense",
          "Skygge starter på 0. Skyggegrense = List + Vilje. Ved halv Skyggegrense er figuren Merket: Gru-kast er Lette, men merket synes. Når Skygge når Skyggegrensen, er rollepersonen tapt og spilleren lager en ny."
        ],
        [
          "Initiativ",
          "Rolleperson: 1T6 + List. SLP eller skapning: 1T6 + Ini per initiativmarkør. Rull hver omgang og tell 12 → 1. En gruppe småfiender bruker én markør; hvert medlem handler på gruppens time."
        ],
        [
          "Treff",
          "Våpenets Vold mot Blod etter eventuell forsvarsreaksjon."
        ],
        [
          "Rustning",
          "Flytt inntil Vern skade fra Blod til Pust."
        ],
        [
          "Farer",
          "Farer beskrives med Styrke, Rammer, Tid og Varighet. Fall bruker Stål + Ferd. Passive farer bruker motstandskast mot Pust, Blod eller Skyggegrense; Håndverk kan hjelpe mot gift og sykdom."
        ],
        [
          "Kritisk treff",
          "+1 Vold, ignorer 1 Vern, våpentagg eller tilstand."
        ],
        [
          "Magi",
          "Betal Pust; slå Vilje + Mysterier. Tegn virker straks. Hold én Besvergelse til neste aktivering, eller løs den straks for 2 ekstra Pust. Vanlig feil på Tegn/Besvergelse kan tvinges gjennom for 1 Skygge + Bakslag; kritisk feil og ritekast kan ikke. Ritekast binder betalt Pust til klokken fullføres/tømmes (8.3)."
        ],
        [
          "Gru (fare)",
          "Slå et Mysterier-kast (Vilje + Mysterier), ikke vanlig motstandskast. Feil gir Instinkt eller Skygge; suksess i Mysterier-feltene kan avsløre binding, svakhet eller sannhet."
        ],
        [
          "Stor fiende",
          "Flere Blodringer og flere initiativmarkører."
        ],
        [
          "Penger",
          "12 bit = 1 mark; 5 mark = 1 skokk; 12 mark = 1 krone."
        ],
        [
          "Startkapital",
          "1 krone + Rang mark + 6 bit; vanlige klær, enkel pung og ett personlig minne er gratis. Kjøp resten i Appendiks A."
        ],
        [
          "Tilstander",
          "Nede, Avvæpnet, Presset, Fastholdt og Utsatt er standard kamp-tilstander; se 6.3."
        ],
        [
          "Forsvarsreaksjon",
          "Én per omgang, koster 1 Pust, mål høyst 6: Dukke unna med Stål + Ferd; Blokkere med Stål + Strid. Ved feil kan Vern ikke flytte skaden."
        ],
        [
          "Last",
          "Tynget når Last er høyere enn gjeldende Pust; sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
        ],
        [
          "Spillederverktøy",
          "Kast når utfallet er usikkert og konsekvensen interessant. Feil endrer posisjon, tid, ressurser, fare, rykte eller kontroll. Bruk klokker 6, 12, 24, 60 og 144 for press."
        ],
        [
          "Erfaring",
          "Standard: tre vurderinger fra 1-4, summer, del på 3 og avrund. Alternativ: 1 erfaring for deltakelse; +1 for Rollefasthet, +1 for Meningsfullt valg og +1 for Samspill."
        ],
        [
          "Heling",
          "Naturlig heling gir 1 Blod per dag dersom figuren tar det med ro. Behandlet heling: suksess gir 2 Blod, kritisk suksess 4 Blod, feil gir ingen heling, og kritisk feil gjør at pasienten mister 2 Blod."
        ],
        [
          "Særpreg",
          "To startvalg er gratis. Etter start teller Særpreg og Hemmeligheter på samme progressive spor: 6, 12, 24, 48 erfaring."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-57",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 57,
      "columns": [],
      "rows": [
        [
          "Kjernen\nPust er det du kan bruke. Blod er det volden har gjort med deg. Skygge viser hvor langt mørket har fått tak i deg. Når Skygge når Skyggegrensen, er rollepersonen tapt. Klokken viser når du handler; Dukke unna og Blokkere avgjør om stålet når frem - og 12 er alltid farlig."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-58",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 58,
      "columns": [
        "Våpen",
        "Pris",
        "Last",
        "Vold",
        "Tagger"
      ],
      "rows": [
        [
          "Neve, spark, grep",
          "–",
          "0",
          "1",
          "Ublodig"
        ],
        [
          "Improvisert våpen",
          "–",
          "1",
          "2",
          "Skjørt"
        ],
        [
          "Kniv eller dolk",
          "1 mark",
          "0",
          "2",
          "Skjult, Stikk"
        ],
        [
          "Kølle eller kampstav",
          "3 bit",
          "1",
          "2",
          "Knusende"
        ],
        [
          "Kastespyd",
          "1 mark",
          "1",
          "2",
          "Kastbar, Stikk"
        ],
        [
          "Håndøks",
          "2 mark",
          "1",
          "3",
          "Hogg, Kastbar"
        ],
        [
          "Stridskølle",
          "2 mark",
          "1",
          "3",
          "Knusende"
        ],
        [
          "Sverd, sabel, krumsabel",
          "1 skokk",
          "1",
          "3",
          "Hogg, Stikk"
        ],
        [
          "Spyd",
          "2 mark",
          "2",
          "3",
          "Lang, Stikk"
        ],
        [
          "Lanse",
          "1 skokk",
          "2",
          "3",
          "Lang, Rytter"
        ],
        [
          "Storøks",
          "1 skokk",
          "2",
          "5",
          "Tung, Hogg"
        ],
        [
          "Tohåndssverd",
          "1 krone",
          "2",
          "5",
          "Tung, Hogg, Stikk"
        ],
        [
          "Pike eller hellebard",
          "1 skokk",
          "2",
          "5",
          "Tung, Lang"
        ],
        [
          "Nett",
          "1 mark",
          "1",
          "–",
          "Kastbar, Fangende"
        ],
        [
          "Harpun",
          "2 mark",
          "2",
          "3",
          "Kastbar, Fangende"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-59",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 59,
      "columns": [
        "Våpen",
        "Pris",
        "Last",
        "Vold",
        "Tagger"
      ],
      "rows": [
        [
          "Slynge",
          "6 bit",
          "0",
          "2",
          "Skudd"
        ],
        [
          "Kortbue",
          "2 mark",
          "1",
          "3",
          "Skudd"
        ],
        [
          "Krigsbue",
          "1 skokk",
          "2",
          "4",
          "Skudd, Tung"
        ],
        [
          "Armbrøst",
          "1 skokk",
          "2",
          "5",
          "Skudd, Langsom"
        ],
        [
          "Blåserør",
          "1 mark",
          "0",
          "–",
          "Skjult, Skudd"
        ],
        [
          "Kastkniver, seks",
          "2 mark",
          "1",
          "2",
          "Skjult, Kastbar"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-60",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 60,
      "columns": [
        "Utstyr",
        "Pris",
        "Last",
        "Vern",
        "Merknad"
      ],
      "rows": [
        [
          "Polstring, lær, herdet skinn",
          "1 skokk",
          "1",
          "1",
          "Kan skjules under tunge klær."
        ],
        [
          "Brynjeskjorte, skjell, brystplate",
          "1 krone",
          "2",
          "2",
          "Vanlig krigsrustning."
        ],
        [
          "Tung brynje med plater",
          "2 kroner",
          "3",
          "3",
          "Tung: sprint, svømming, krevende klatring og Dukke unna er Vanskelig."
        ],
        [
          "Hjelm",
          "2 mark",
          "1",
          "-",
          "Kan bulkes for å stoppe kritisk +1 Vold."
        ],
        [
          "Skjold",
          "2 mark",
          "1",
          "+1",
          "Mot synlige angrep; Blokkering er Lett, også mot Skudd; kan knuses."
        ],
        [
          "Stort skjold",
          "1 skokk",
          "2",
          "+1",
          "Som skjold; gir også dekning til én person bak."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-61",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 61,
      "columns": [
        "Utstyr",
        "Pris",
        "Last",
        "Bruk"
      ],
      "rows": [
        [
          "Vanlige klær og sandaler",
          "6 bit",
          "0",
          "Hverdagsklær."
        ],
        [
          "Fine klær",
          "2 mark",
          "1",
          "Nødvendig ved enkelte hoff."
        ],
        [
          "Kappe og soveteppe",
          "6 bit",
          "1",
          "Vanlig utendørs hvile."
        ],
        [
          "Seks dagsrasjoner",
          "6 bit",
          "1",
          "Mat for én person."
        ],
        [
          "Vannskinn",
          "3 bit",
          "1",
          "Én dags reserve i varmt klima."
        ],
        [
          "Seks fakler",
          "3 bit",
          "1",
          "Seks perioder med lys."
        ],
        [
          "Oljelampe, seks fyllinger",
          "1 mark",
          "1",
          "Stabilt lys."
        ],
        [
          "Tolv favner tau",
          "1 mark",
          "1",
          "Klatring, binding og redning."
        ],
        [
          "Krok og knutetau",
          "2 mark",
          "1",
          "Gjør vanskelige bestigninger mulige."
        ],
        [
          "Brekkjern",
          "1 mark",
          "1",
          "Bedre effekt mot dører og kister."
        ],
        [
          "Hammer og kiler",
          "1 mark",
          "1",
          "Stein, dører og sikring."
        ],
        [
          "Spade eller hakke",
          "1 mark",
          "2",
          "Graver og ruiner."
        ],
        [
          "Lite tomannstelt",
          "2 mark",
          "2",
          "Beskyttelse mot alvorlig vær."
        ],
        [
          "Jernlenke",
          "2 mark",
          "2",
          "Tolv favner."
        ],
        [
          "Lås og nøkkel",
          "1 mark",
          "0",
          "Vanlig sikkerhet."
        ],
        [
          "Lenker eller håndjern",
          "2 mark",
          "1",
          "Fastholder en person."
        ],
        [
          "Fiskesnøre og kroker",
          "3 bit",
          "0",
          "Skaffe mat ved vann."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-62",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 62,
      "columns": [
        "Utstyr",
        "Pris",
        "Last",
        "Bruk"
      ],
      "rows": [
        [
          "Tyveverktøy",
          "2 mark",
          "1",
          "Låser, små feller og mekanismer."
        ],
        [
          "Klatreutstyr",
          "2 mark",
          "1",
          "Kroker, plugger, remmer og tau."
        ],
        [
          "Legeveske",
          "2 mark",
          "1",
          "Seks behandlinger."
        ],
        [
          "Jakt- og fiskesett",
          "1 mark",
          "1",
          "Feller, slakting og matsanking."
        ],
        [
          "Skriver- og lærdsett",
          "2 mark",
          "1",
          "Blekk, papyrus, voks og måleredskap."
        ],
        [
          "Forkledningssett",
          "2 mark",
          "1",
          "Seks større forkledninger."
        ],
        [
          "Navigatørsett",
          "1 skokk",
          "1",
          "Kart, loddsnor og stjernevinkel."
        ],
        [
          "Håndverkersett",
          "1 skokk",
          "2",
          "Velg smed, tømrer, murer eller annen disiplin."
        ],
        [
          "Alkymi- og giftsett",
          "1 skokk",
          "2",
          "Kjente blandinger og identifikasjon."
        ],
        [
          "Ritualsett",
          "1 skokk",
          "1",
          "Røkelse, kritt, skåler og seks reagensbruk."
        ],
        [
          "Bandasjer og urter, seks",
          "1 mark",
          "1",
          "Etterfyller legeveske."
        ],
        [
          "Røykkrukke",
          "2 mark",
          "0",
          "Skaper dekning i et lite område."
        ],
        [
          "Alkymisk ild",
          "1 skokk",
          "0",
          "Kastbar; Vold 3 og antenner målet. Fra neste omgang: ildfare Styrke 2 mot Blod."
        ],
        [
          "Vanlig gift, én dose",
          "2 mark",
          "0",
          "Virkning bestemmes av gifttypen."
        ],
        [
          "Motgift, én dose",
          "2 mark",
          "0",
          "Må passe den aktuelle giften."
        ],
        [
          "Beskyttelsesamulett",
          "1 skokk",
          "0",
          "Knus den for å forhindre 1 Skygge."
        ],
        [
          "Svart lotus, én dose",
          "1 krone+",
          "0",
          "Sjelden, ulovlig og dødelig."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-63",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 63,
      "columns": [
        "Dyr / kjøretøy",
        "Pris",
        "Kapasitet",
        "Merknad"
      ],
      "rows": [
        [
          "Esel eller pakkdyr",
          "1 krone",
          "12 Last",
          "Ikke egnet i kamp."
        ],
        [
          "Muldyr",
          "2 kroner",
          "12 Last",
          "Pålitelig i ulendt terreng."
        ],
        [
          "Ridehest",
          "2 kroner",
          "Rytter + 6 Last",
          "Kan skremmes i kamp."
        ],
        [
          "Kamel",
          "2 kroner",
          "Rytter + 12 Last",
          "Egnet i ørken."
        ],
        [
          "Krigshest",
          "5 kroner",
          "Rytter + 6 Last",
          "Trenet for stormløp."
        ],
        [
          "Kjerre",
          "2 kroner",
          "24 Last",
          "Krever trekkdyr."
        ],
        [
          "Stridsvogn",
          "5 kroner",
          "12 Last + 2 personer",
          "Rask på egnet underlag."
        ],
        [
          "Robåt eller kano",
          "2 kroner",
          "24 Last",
          "Elv og kyst."
        ],
        [
          "Lite seilskip",
          "12 kroner",
          "60 Last",
          "Bruker delklokker i kamp."
        ],
        [
          "Handelsskip / galley",
          "60 kroner+",
          "Kampanjeverdi",
          "Større aktivum, mannskap og vedlikehold."
        ],
        [
          "Trenet elefant",
          "12 kroner",
          "24 Last + fører",
          "Stor skapning med flere Blodringer."
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-64",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 64,
      "columns": [
        "Tjeneste",
        "Pris"
      ],
      "rows": [
        [
          "Brød, øl eller enkel gatetallerken",
          "1 bit"
        ],
        [
          "Godt måltid eller seng i fellesrom",
          "3 bit"
        ],
        [
          "Måltid og vanlig seng",
          "6 bit"
        ],
        [
          "Privat rom",
          "1 mark"
        ],
        [
          "Stallplass og fôr",
          "3 bit per dag"
        ],
        [
          "Bærer eller ufaglært arbeider",
          "3 bit per dag"
        ],
        [
          "Vakt, sjømann eller roer",
          "6 bit per dag"
        ],
        [
          "Guide, håndverker eller leiesoldat",
          "1 mark per dag"
        ],
        [
          "Lege, skriver eller tolk",
          "2 mark per dag eller oppdrag"
        ],
        [
          "Passasje på vanlig skip",
          "1 mark per reisedag"
        ],
        [
          "Mindre bestikkelse",
          "1-2 mark"
        ],
        [
          "Alvorlig bestikkelse",
          "1 skokk eller mer"
        ]
      ],
      "auditStatus": "verified"
    },
    {
      "id": "v046-table-65",
      "source": "skokk_t12_blod_og_bronse_regelutkast_v0_49.pdf",
      "index": 65,
      "columns": [
        "Stikkord",
        "Side",
        "Stikkord",
        "Side"
      ],
      "rows": [
        [
          "Aktivering",
          "12-13",
          "Nede",
          "13"
        ],
        [
          "Ammunisjon",
          "33",
          "Ordliste",
          "31"
        ],
        [
          "Avstand, våpen",
          "17, 32",
          "Penger",
          "24"
        ],
        [
          "Avvæpnet",
          "13, 31",
          "Presset",
          "13"
        ],
        [
          "Bakslag",
          "21-22, 27",
          "Pust",
          "5, 11, 13-17, 23-25"
        ],
        [
          "Beredskap",
          "13",
          "Rammer, farer",
          "18-19"
        ],
        [
          "Besvergelser",
          "22",
          "Rang",
          "4, 9"
        ],
        [
          "Blod",
          "4, 11-12",
          "Relikvier",
          "27"
        ],
        [
          "Blodringer",
          "23",
          "Rene egenskapskast",
          "7"
        ],
        [
          "Blokkere",
          "14-15",
          "Riter",
          "21-22"
        ],
        [
          "Brudd",
          "23, 28",
          "Rolleark",
          "36"
        ],
        [
          "Dukke unna",
          "14-15",
          "Rollepersonskaping",
          "7"
        ],
        [
          "Dødsmerker",
          "11",
          "Rustning",
          "17, 32"
        ],
        [
          "Døende",
          "11",
          "Samle mot",
          "20"
        ],
        [
          "Egenskaper",
          "4, 7",
          "Skapelsespoeng",
          "7"
        ],
        [
          "Ekko",
          "4",
          "Skikk",
          "4, 8, 20"
        ],
        [
          "Erfaring",
          "28-30",
          "Skjold",
          "17, 33"
        ],
        [
          "Fall",
          "18-19",
          "Skygge",
          "5, 11-12, 18-23"
        ],
        [
          "Farer",
          "18-21, 27",
          "Skyggegrense",
          "5, 18, 21"
        ],
        [
          "Fastholdt",
          "13",
          "SLP",
          "27"
        ],
        [
          "Feller",
          "27",
          "Småfiender",
          "14"
        ],
        [
          "Ferdigheter",
          "4-5, 5",
          "Soner og forflytning",
          "13"
        ],
        [
          "Ferdighetsklokke",
          "4-5",
          "Startkapital",
          "25"
        ],
        [
          "Forbannede steder",
          "21",
          "Store skapninger",
          "23"
        ],
        [
          "Forsvarsreaksjoner",
          "14-15",
          "Strid",
          "4, 12-15"
        ],
        [
          "Fullt forsvar",
          "14",
          "Stål",
          "4-5"
        ],
        [
          "Følge og leiefolk",
          "25",
          "Sult, tørst, kulde og hete",
          "20"
        ],
        [
          "Gift",
          "18-19",
          "Sykdom",
          "19"
        ],
        [
          "Gjeldende Pust",
          "25",
          "Særpreg",
          "8-10, 28"
        ],
        [
          "Gru",
          "20",
          "Særtrekk (SLP)",
          "27"
        ],
        [
          "Hemmeligheter",
          "21-23, 28",
          "T12",
          "3-6"
        ],
        [
          "Hjelm",
          "17, 33",
          "Tegn",
          "22"
        ],
        [
          "Ild",
          "19",
          "Tilstander",
          "13, 31"
        ],
        [
          "Initiativklokken",
          "12-15",
          "Triviell",
          "6"
        ],
        [
          "Instinkt (Gru)",
          "20",
          "Trolldom",
          "22"
        ],
        [
          "Kamp",
          "12-17",
          "Tynget",
          "25"
        ],
        [
          "Klokker",
          "4-5, 23, 26",
          "Tyveri",
          "4"
        ],
        [
          "Kritisk feil",
          "6, 13-14, 18-21",
          "Umulig",
          "7"
        ],
        [
          "Kritisk suksess",
          "6, 15, 18-21",
          "Utsatt",
          "13-16"
        ],
        [
          "Last",
          "24-25, 32-33",
          "Utstyr",
          "24-25, 32-33"
        ],
        [
          "Lett",
          "6",
          "Valører",
          "24"
        ],
        [
          "Magi",
          "21-24",
          "Vanskelig",
          "6"
        ],
        [
          "Manøver",
          "13-16",
          "Vern",
          "17"
        ],
        [
          "Merket av mørket",
          "12, 20",
          "Vilje",
          "4, 11"
        ],
        [
          "Minibestiarium",
          "28",
          "Vold",
          "16-17"
        ],
        [
          "Moral",
          "15",
          "Våpen",
          "16-17, 32"
        ],
        [
          "Motstandskast",
          "18-21",
          "Våpentagger",
          "17, 32"
        ],
        [
          "Mysterier",
          "4, 21",
          "",
          ""
        ]
      ],
      "auditStatus": "verified"
    }
  ],
  "ruleVersion": "0.49",
  "equipmentVersion": "0.49",
  "equipmentSource": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
  "equipmentCatalogCount": 506,
  "equipmentCompendium": {
    "type": "skokk-equipment-compendium",
    "version": "0.49",
    "rulesVersion": "0.49",
    "source": "skokk_t12_blod_og_bronse_utstyrskompendium_v0_49.pdf",
    "sourceModified": "2026-08-10T22:08:39.823Z",
    "catalogCount": 506,
    "newEntryCount": 43,
    "nonPortableCount": 115,
    "editorialStatus": {
      "Grunnlag": "Masterlisten i CSV (507 rader) var grunnlaget; v0.49 er regelharmonisert mot regelutkast v0.49.",
      "Resultat": "506 kanoniske oppføringer etter fjerning av to dubletter og gjeninnføring av det manglende Handelsskipet.",
      "Kanon": "Tagger følger 7.4; ild, syre og gift følger 7.5; hjelmer og skjold følger 7.3; priser følger 10.2.",
      "Forbehold": "Dette er ikke en juridisk rettighetsklarering; kontroller listen redaksjonelt før offentlig publisering."
    },
    "sections": [
      {
        "title": "Bruk av utstyr",
        "bullets": [
          "Et godt verktøy gjør først og fremst en handling mulig. Det gir ikke automatisk bonusfelt. Riktig kvalitet, rett materiale eller godt forarbeid kan gjøre en prøve Lett når fiksjonen støtter det.",
          "Prisene bruker Blod & Bronse-økonomien: 12 bit = 1 mark, 5 mark = 1 skokk, 12 mark = 1 krone. Last er praktisk bærevekt ved bordet, ikke presis vekt. Tilgang-kolonnen sier hvor varen finnes; se nedenfor."
        ]
      },
      {
        "title": "Materiale: bronse og jern",
        "bullets": [
          "Materiale er fiksjon og pris, ikke statlinje. Alle våpen og rustninger finnes i bronse- og jernutgaver med samme Vold, Vern og tagger. I strøk der metallet er vanlig, koster begge det samme; som importvare, antikvitet eller statussymbol koster den fremmede utgaven ett prisnivå mer. Spillederen kan la egg av bronse sløves mot jern ved kritisk feil – som fiksjon, ikke som egen regel."
        ]
      },
      {
        "title": "Tilgang",
        "bullets": [
          "Hver vare har ett av fire tilgangstrinn, koblet til markedstilstandene i regelutkastet 10.2:"
        ]
      },
      {
        "title": "Kvalitet",
        "bullets": [
          "Én kvalitetsregel erstatter prisvarianter av samme gjenstand. Prisnivåene følger stigen i kapittel 2. Over 1 krone fortsetter stigen med 2 kroner, 5 kroner, 12 kroner og 60 kroner. Flytt ett trinn per prisnivå; priser mellom trinnene rundes opp."
        ]
      },
      {
        "title": "Tagger",
        "bullets": [
          "Alle tagger i dette kompendiet er definert i regelutkastet 7.4: Skjult, Lang, Kastbar, Skudd, Tung, Langsom, Fangende, Rytter, Hogg, Stikk, Knusende, Ublodig og Skjørt. Ingen andre tagger brukes."
        ]
      }
    ],
    "accessLevels": {
      "name": "Tilgang",
      "columns": [
        "Trinn",
        "Betydning"
      ],
      "rows": [
        [
          "– (vanlig)",
          "Finnes de fleste steder med håndverk eller marked; markedstilstanden avgjør prisen som normalt."
        ],
        [
          "By",
          "Krever by, tempel, hoff eller karavane. Utenfor slike miljøer er varen Knapp (dobbel pris) eller utilgjengelig."
        ],
        [
          "Sjelden",
          "Krever kontakt, læremester eller flaks; alltid minst Knapp, ofte en scene å oppdrive."
        ],
        [
          "Forbudt",
          "Krever smugler eller kontakt etter 10.2; kan ikke kjøpes ved start uten spillederens godkjenning."
        ]
      ]
    },
    "qualityLevels": {
      "name": "Kvalitet",
      "columns": [
        "Kvalitet",
        "Regel"
      ],
      "rows": [
        [
          "Dårlig",
          "Halv pris. Våpen og verktøy får Skjørt; annet utstyr kan svikte ved kritisk feil."
        ],
        [
          "Vanlig",
          "Oppgitt pris og linje."
        ],
        [
          "Mesterverk",
          "+2 prisnivåer. Gjør én relevant prøve Lett per scene når kvaliteten faktisk betyr noe."
        ]
      ]
    },
    "priceReference": {
      "name": "Prisnivåer",
      "columns": [
        "Pris",
        "Typisk betydning"
      ],
      "rows": [
        [
          "1 bit",
          "Småkjøp, enkel mat, lys, korte tjenester."
        ],
        [
          "3 bit",
          "Billig utstyr, enkel overnatting, små forbruksvarer."
        ],
        [
          "6 bit",
          "Vanlige dagsbehov, rasjoner, enkel proviant."
        ],
        [
          "1 mark",
          "Betydelig kjøp: dolk, verktøy, privat rom."
        ],
        [
          "2 mark",
          "Kostbart: skjold, bue, spesialistredskap."
        ],
        [
          "1 skokk",
          "Verdifullt: sverd, lett rustning, komplett sett."
        ],
        [
          "1 krone",
          "Formue: middels rustning, ridedyr, bok, sjelden ingrediens."
        ],
        [
          "Flere kroner",
          "Større aktivum: verksted, vogn, skip, luksus."
        ]
      ]
    },
    "loadReference": {
      "name": "Last",
      "columns": [
        "Last",
        "Tolkning"
      ],
      "rows": [
        [
          "0",
          "Lommeformat, klær eller småting. Seks slike teller samlet som 1 Last."
        ],
        [
          "1",
          "Kan pakkes eller bæres i én hånd."
        ],
        [
          "2",
          "Uhåndterlig eller tohåndsbåret."
        ],
        [
          "3",
          "Tungt for én person; slippes ofte før kamp."
        ],
        [
          "4+",
          "Gruppeutstyr, dyrelast eller kjøretøylast."
        ],
        [
          "–",
          "Bæres ikke: tjeneste, dyr, fast anlegg eller last på dyr og vogn."
        ]
      ]
    },
    "hirelings": {
      "name": "Leiefolk i kamp",
      "columns": [
        "Leiefolk",
        "Dagslønn",
        "Ini/Kastmål",
        "Pust/Blod",
        "Vold/Vern",
        "Særtrekk"
      ],
      "rows": [
        [
          "Bærer eller arbeidskar",
          "3 bit",
          "+2 / 4",
          "2 / 2",
          "1 / 0",
          "Slåss ikke; bærer 6 Last ekstra."
        ],
        [
          "Vakt, sjømann eller roer",
          "6 bit",
          "+2 / 5",
          "4 / 4",
          "3 / 1",
          "Skjold eller spyd."
        ],
        [
          "Leiesoldat",
          "1 mark",
          "+2 / 5",
          "4 / 4",
          "3 / 1",
          "Skjold eller spyd; holder linjen så lenge lønnen går."
        ],
        [
          "Veteran",
          "2 mark + del av byttet",
          "+3 / 7",
          "6 / 6",
          "3 / 2",
          "Forsvarsreaksjon (6.4)."
        ]
      ]
    }
  },
  "violenceRange": {
    "min": 1,
    "max": 6
  }
};
