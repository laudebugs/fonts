/**
 * Curated global open-source fonts & regional origin mappings extracted from
 * open-source-fonts-comprehensive-report.md.
 * Kept in a dedicated module so scripts/build-font-catalog.mjs stays well under 800 lines.
 */

export const REPORT_FONTS = [
  // ---- EUROPE: FRANCE (Velvetyne, Tunera, Indies) ----
  { name: "Minipax", designer: "Raphaël Ronot / Velvetyne", region: "Europe", country: "France", category: "serif", foundryUrl: "https://v-fonts.com/publishers/velvetyne-type-foundry", variable: true, desc: "Variable spur-serif (Weight 100–600) inspired by a 1984 edition of George Orwell's Nineteen Eighty-Four." },
  { name: "TINY", designer: "Jack Halten Fahnestock / Velvetyne", region: "Europe", country: "France", category: "pixel", foundryUrl: "https://v-fonts.com/publishers/velvetyne-type-foundry", variable: true, desc: "Modular dot-matrix variable pixel face modeled on the HandJet EBS-250 industrial printer." },
  { name: "Le Murmure", designer: "Jérémy Landes / Velvetyne", region: "Europe", country: "France", category: "display", foundryUrl: "https://velvetyne.fr/fonts/le-murmure/", desc: "Ultra-condensed editorial display face with exaggerated reverse-contrast terminals." },
  { name: "Sporting Grotesque", designer: "Lucas Le Bihan / Velvetyne", region: "Europe", country: "France", category: "sans", foundryUrl: "https://velvetyne.fr/fonts/sporting-grotesque/", desc: "Wide expressive grotesque from France's pioneering libre type collective Velvetyne." },
  { name: "Pilowlava", designer: "Anton Moglia & Jérémy Landes / Velvetyne", region: "Europe", country: "France", category: "display", foundryUrl: "https://velvetyne.fr/fonts/pilowlava/", desc: "Organic magma-inspired geometric display typeface released under SIL OFL 1.1." },
  { name: "Avara", designer: "Raphaël Bastide / Velvetyne", region: "Europe", country: "France", category: "serif", foundryUrl: "https://velvetyne.fr/fonts/avara/", desc: "Angular contemporary serif exploring sharp diagonal stress and ink-trap geometry." },
  { name: "Karrik", designer: "Jean-Baptiste Morizot & Lucas Le Bihan / Velvetyne", region: "Europe", country: "France", category: "sans", foundryUrl: "https://velvetyne.fr/fonts/karrik/", desc: "Humanist neo-grotesque avoiding rigid optical correction for raw editorial character." },
  { name: "Basteleur", designer: "Keussel / Velvetyne", region: "Europe", country: "France", category: "display", foundryUrl: "https://velvetyne.fr/fonts/basteleur/", desc: "Bold calligraphic display typeface inspired by Tarot de Marseille typography." },
  { name: "Redaction", designer: "Titus Kaphar, Reginald Dwayne Betts & Jeremy Mickel", region: "Europe", country: "France", category: "serif", foundryUrl: "https://velvetyne.fr/fonts/redaction/", desc: "Variable-degradation serif created for the Redaction justice exhibition and distributed via Velvetyne." },
  { name: "VG5000", designer: "Justin Bihan / Velvetyne", region: "Europe", country: "France", category: "mono", foundryUrl: "https://velvetyne.fr/fonts/vg5000/", desc: "Retro computing monospace inspired by the 1984 Philips VG5000 home computer." },
  { name: "Tanklager", designer: "Ariel Martín Pérez / Tunera", region: "Europe", country: "France", category: "display", foundryUrl: "https://www.tunera.xyz/", desc: "Ultra-bold sculptural display face from Tunera Type Foundry." },
  { name: "Vespera", designer: "Ariel Martín Pérez / Tunera", region: "Europe", country: "France", category: "serif", foundryUrl: "https://www.tunera.xyz/", desc: "Contemporary serif with flared wedge-like terminals under SIL OFL 1.1." },
  { name: "Baste", designer: "Ariel Martín Pérez / Tunera", region: "Europe", country: "France", category: "display", foundryUrl: "https://www.tunera.xyz/", desc: "Asymmetrical sculptural display serif by Tunera Type Foundry." },
  { name: "Destra", designer: "Cédric Rossignol-Brunet", region: "Europe", country: "France", category: "display", foundryUrl: "https://uncut.wtf/display/destra/", desc: "Two-cut angular high-contrast display typeface distributed via UNCUT.wtf." },
  { name: "Spectral", designer: "Production Type", region: "Europe", country: "France", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Spectral", desc: "Screen-first editorial serif engineered in Paris for Google Workspace." },
  { name: "B612", designer: "ENAC & intactile DESIGN (Airbus)", region: "Europe", country: "France", category: "sans", foundryUrl: "https://b612-font.com/", desc: "High-legibility open-source avionics sans commissioned by Airbus for cockpit displays." },

  // ---- EUROPE: ITALY (Collletttivo) ----
  { name: "Sprat", designer: "Ethan Nakache / Collletttivo", region: "Europe", country: "Italy", category: "serif", foundryUrl: "https://github.com/collletttivo/sprat", githubRepo: "collletttivo/sprat", variable: true, desc: "Wide high-contrast variable display serif with fluid width and weight axes." },
  { name: "Ortica Linear", designer: "Collletttivo", region: "Europe", country: "Italy", category: "sans", foundryUrl: "https://www.collletttivo.it/", desc: "Sharp technical grotesque with prominent functional ink traps at glyph intersections." },
  { name: "Vercetti", designer: "Filippos Fragkogiannis / Collletttivo", region: "Europe", country: "Italy", category: "sans", foundryUrl: "https://www.collletttivo.it/", desc: "Clean humanist sans engineered for dense body copy and micro-UI legibility." },
  { name: "Apfel Grotezk", designer: "Luigi Gorlero / Collletttivo", region: "Europe", country: "Italy", category: "sans", foundryUrl: "https://www.collletttivo.it/", desc: "Neo-grotesque sans-serif from Milan's Collletttivo open-source incubator." },
  { name: "Halibut", designer: "Collletttivo", region: "Europe", country: "Italy", category: "serif", foundryUrl: "https://www.collletttivo.it/", variable: true, desc: "Chiselled serif with a variable width axis spanning condensed to expanded." },

  // ---- EUROPE: POLAND (Warsaw Types & Lato) ----
  { name: "Bajaderka", designer: "Beata Kurek / Warsaw Types", region: "Europe", country: "Poland", category: "script", foundryUrl: "https://kroje.org/en/", githubRepo: "warsawtypes/bajaderka", desc: "Calligraphic brush script digitized from hand-painted storefront signage tablets in Warsaw." },
  { name: "Cyrulik", designer: "Maciej Połczyński / Warsaw Types", region: "Europe", country: "Poland", category: "display", foundryUrl: "https://kroje.org/en/", desc: "Four-style stencil and rounded display face drawn from Warsaw electrical stencils and prewar Cyklop." },
  { name: "Lombard", designer: "Ania Wieluńska / Warsaw Types", region: "Europe", country: "Poland", category: "script", foundryUrl: "https://kroje.org/en/", desc: "Display script blending Warsaw neon sign swashes with blocky artisan shop-front lettering." },
  { name: "Zaklad", designer: "Warsaw Types", region: "Europe", country: "Poland", category: "display", foundryUrl: "https://kroje.org/en/", desc: "Art Deco geometric display face capturing post-war Warsaw commercial lettering." },
  { name: "Lato", designer: "Łukasz Dziedzic & Adam Twardoch", region: "Europe", country: "Poland", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Lato", desc: "Warm semi-rounded humanist sans supporting 100+ Latin and 50+ Cyrillic languages." },

  // ---- EUROPE: GERMANY, DENMARK, NETHERLANDS, CZECHIA ----
  { name: "Fira Sans", designer: "Erik Spiekermann & Ralph du Carrois", region: "Europe", country: "Germany", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Fira+Sans", desc: "Humanist sans-serif engineered in Berlin for Mozilla FirefoxOS legibility." },
  { name: "Fira Mono", designer: "Erik Spiekermann & Ralph du Carrois", region: "Europe", country: "Germany", category: "mono", foundryUrl: "https://fonts.google.com/specimen/Fira+Mono", desc: "Monospaced companion to Fira Sans designed for code and technical data." },
  { name: "Yanone Kaffeesatz", designer: "Jan Gerber (Yanone)", region: "Europe", country: "Germany", category: "display", foundryUrl: "https://fonts.google.com/specimen/Yanone+Kaffeesatz", variable: true, desc: "Condensed coffeehouse display sans inspired by 1920s German packaging lettering." },
  { name: "CAT Fraktur", designer: "Peter Wiegel / CAT Fonts", region: "Europe", country: "Germany", category: "display", license: "OFL-1.1", foundryUrl: "http://www.peter-wiegel.de/", desc: "19th-century German blackletter revival preserved under dual SIL OFL / GPL Font Exception." },
  { name: "Uncut Sans", designer: "Kasper Nordkvist / UNCUT.wtf", region: "Europe", country: "Denmark", category: "sans", foundryUrl: "https://uncut.wtf/sans-serif/uncut-sans/", githubRepo: "kaspernordkvist/uncut_sans", variable: true, desc: "12-cut variable neo-grotesque designed in Copenhagen as the flagship UI face for UNCUT.wtf." },
  { name: "Zilla Slab", designer: "Typotheque", region: "Europe", country: "Netherlands", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Zilla+Slab", desc: "Contemporary slab serif commissioned by Mozilla from The Hague's Typotheque." },
  { name: "Nabla", designer: "Just Van Rossum & Arthur Reinders Folmer", region: "Europe", country: "Netherlands", category: "display", foundryUrl: "https://fonts.google.com/specimen/Nabla", variable: true, desc: "3D isometric COLRv1 color variable display typeface by Typearture." },
  { name: "Yrsa", designer: "Rosetta Type", region: "Europe", country: "Czechia", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Yrsa", variable: true, desc: "Open-source companion editorial serif pairing European Latin with Gujarati (Rasa)." },

  // ---- ASIA: VIETNAM, INDIA, JAPAN ----
  { name: "Finesse", designer: "Behalf Studio / Republish", region: "Asia", country: "Vietnam", category: "script", foundryUrl: "https://republi.sh/", desc: "Flat-brush script modeled on Saigon watch fixer Hoài Minh Phương's hand-painted cart lettering." },
  { name: "Ben Thanh", designer: "Behalf Studio / Republish", region: "Asia", country: "Vietnam", category: "display", foundryUrl: "https://republi.sh/", desc: "Retro Southern Vietnamese vernacular display revival from Ho Chi Minh City." },
  { name: "Poppins", designer: "Indian Type Foundry", region: "Asia", country: "India", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Poppins", desc: "Geometric Devanagari + Latin sans-serif by Ahmedabad's Indian Type Foundry." },
  { name: "Hind", designer: "Indian Type Foundry", region: "Asia", country: "India", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Hind", desc: "Open-source humanist UI sans crafted in India for crisp Devanagari and Latin display." },
  { name: "Rajdhani", designer: "Indian Type Foundry", region: "Asia", country: "India", category: "display", foundryUrl: "https://fonts.google.com/specimen/Rajdhani", desc: "Squared condensed display sans engineered for headlines and interfaces." },
  { name: "Teko", designer: "Indian Type Foundry", region: "Asia", country: "India", category: "display", foundryUrl: "https://fonts.google.com/specimen/Teko", variable: true, desc: "Square-proportioned condensed display family for signage and poster typography." },
  { name: "Cambay", designer: "Pooja Saxena / MatraType", region: "Asia", country: "India", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Cambay", desc: "Multilingual Devanagari + Latin humanist sans designed in India." },
  { name: "Chilanka", designer: "Santhosh Thottingal / SMC", region: "Asia", country: "India", category: "script", foundryUrl: "https://fonts.google.com/specimen/Chilanka", desc: "Handwriting-style Malayalam and Latin typeface from Swathanthra Malayalam Computing." },
  { name: "Martel", designer: "Dan Reynolds & Matthieu Réguer", region: "Asia", country: "India", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Martel", desc: "Sturdy Devanagari + Latin serif designed for screen reading and small sizes." },
  { name: "Biryani", designer: "Dan Reynolds & Matthieu Réguer", region: "Asia", country: "India", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Biryani", desc: "Wide contemporary Devanagari + Latin sans-serif companion to Martel." },
  { name: "Kumbh Sans", designer: "Saurabh Sharma", region: "Asia", country: "India", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Kumbh+Sans", variable: true, desc: "Geometric variable sans featuring Weight and YOPQ stroke-contrast thinning." },
  { name: "Aileron", designer: "Sora Sagano / DOT COLON", region: "Asia", country: "Japan", category: "sans", license: "CC0-1.0", foundryUrl: "https://dotcolon.net/fonts/aileron/", desc: "14-style Swiss aviation-inspired neo-grotesque dedicated to the public domain (CC0 1.0)." },
  { name: "Mioya", designer: "Sora Sagano / DOT COLON", region: "Asia", country: "Japan", category: "serif", foundryUrl: "https://dotcolon.net/fonts/mioya/", variable: true, desc: "Soft old-style variable serif pairing high x-height contours with crisp serif terminals." },
  { name: "FA-1", designer: "Sora Sagano / DOT COLON", region: "Asia", country: "Japan", category: "pixel", foundryUrl: "https://dotcolon.net/fonts/fa_1/", desc: "Futuristic 45° modular bitmap display font inspired by Sentō Yōsei Yukikaze." },
  { name: "BIZ UDGothic", designer: "Morisawa", region: "Asia", country: "Japan", category: "sans", foundryUrl: "https://fonts.google.com/specimen/BIZ+UDGothic", desc: "Universal-design Japanese and Latin sans commissioned by Google for education and readability." },
  { name: "BIZ UDMincho", designer: "Morisawa", region: "Asia", country: "Japan", category: "serif", foundryUrl: "https://fonts.google.com/specimen/BIZ+UDMincho", desc: "Universal-design Japanese and Latin Mincho serif engineered by Morisawa." },

  // ---- AFRICA: ZIMBABWE, CÔTE D'IVOIRE, PAN-AFRICAN LITERACY ----
  { name: "Sankofa Display", designer: "Batsi / Sankofa Design System", region: "Africa", country: "Zimbabwe", category: "display", foundryUrl: "https://github.com/batsimadz/Sankofa-Display", githubRepo: "batsimadz/Sankofa-Display", desc: "Geometric cultural display inspired by Zimbabwean hungwe stone bird carvings, pottery, and Zulu beadwork." },
  { name: "Matemasie", designer: "Dr. Adam Yeo", region: "Africa", country: "Côte d'Ivoire", category: "display", foundryUrl: "https://github.com/YADAMSS/Matemasie-Font", githubRepo: "YADAMSS/Matemasie-Font", desc: "Heavy display face inspired by the Akan Adinkra symbol Matemasie and West African brass weights." },
  { name: "Andika", designer: "SIL International WSTech", region: "Africa", country: "Pan-African / SIL", category: "sans", foundryUrl: "https://software.sil.org/andika/", desc: "Named after Swahili 'Write!'; literacy-focused humanist sans built for African orthographies and new readers." },
  { name: "Doulos SIL", designer: "SIL Global", region: "Africa", country: "Pan-African / SIL", category: "serif", foundryUrl: "https://software.sil.org/doulos/", desc: "Linguistic serif with dynamic stacked diacritics supporting African Latin and IPA notation." },
  { name: "Gentium Plus", designer: "Victor Gaultney / SIL International", region: "Africa", country: "Pan-African / SIL", category: "serif", foundryUrl: "https://software.sil.org/gentium/", desc: "Award-winning flared book serif engineered for multi-script academic and Pan-African publishing." },
  { name: "Charis SIL", designer: "SIL International", region: "Africa", country: "Pan-African / SIL", category: "serif", foundryUrl: "https://software.sil.org/charis/", desc: "Durable proportional book serif designed for clear print and screen reading across African languages." },
  { name: "ADLaM Display", designer: "Neil Patel, Mark Jamra & Andrew Footit", region: "Africa", country: "West Africa / Fulani", category: "display", foundryUrl: "https://fonts.google.com/specimen/ADLaM+Display", desc: "Open-source display typeface commissioned for the West African ADLaM (Fulani) script." },
  { name: "Molengo", designer: "Denis Moyogo Jacquerye", region: "Africa", country: "DR Congo / Pan-African", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Molengo", desc: "Humanist sans-serif with pre-composed characters covering African and European Latin orthographies." },
  { name: "Questrial", designer: "Joe Prince", region: "Africa", country: "Pan-African / Global", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Questrial", desc: "Clean geometric sans-serif noted for broad Latin and Pan-African orthography coverage." },

  // ---- MIDDLE EAST: UAE, EGYPT, REGIONAL ----
  { name: "Zain", designer: "Mourad & Arlette Boutros / Boutros Fonts", region: "Middle East", country: "UAE", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Zain", desc: "8-style rounded Arabic + Latin sans harmonizing Arabic calligraphy with geometric Latin across 352 languages." },
  { name: "Cairo", designer: "Mohamed Gaber / Alif Type", region: "Middle East", country: "Egypt", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Cairo", variable: true, desc: "Wide contemporary Arabic + Latin geometric sans engineered in Egypt for bilingual web UIs." },
  { name: "Gulzar", designer: "Borna Izadpanah, Alice Savoie & Simon Cozens", region: "Middle East", country: "Iran / Regional", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Gulzar", desc: "Contemporary Urdu Nasta'liq and Latin typeface commissioned by Google under SIL OFL." },

  // ---- NORTH AMERICA: USA (League, ETC, Indestructible, Accessibility, Tech) ----
  { name: "Ostrich Sans", designer: "Tyler Finck / League of Moveable Type", region: "North America", country: "USA", category: "display", foundryUrl: "https://www.theleagueofmoveabletype.com/ostrich-sans", desc: "Tall condensed inline display sans from The League of Moveable Type." },
  { name: "League Mono", designer: "Tyler Finck / League of Moveable Type", region: "North America", country: "USA", category: "mono", foundryUrl: "https://www.theleagueofmoveabletype.com/league-mono", variable: true, desc: "Variable coding monospace with Weight and Width axes." },
  { name: "Goudy Bookletter 1911", designer: "Barry Schwartz / League of Moveable Type", region: "North America", country: "USA", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Goudy+Bookletter+1911", desc: "Historic literary serif revival of Frederic Goudy's Kennerley Old Style." },
  { name: "Epilogue", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "sans", foundryUrl: "https://etceteratype.co/pages/epilogue", githubRepo: "Etcetera-Type-Co/Epilogue", variable: true, desc: "18-style variable grotesque (Weight 100–900) crafted in Ithaca, New York." },
  { name: "Grandstander", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "display", foundryUrl: "https://etceteratype.co/pages/grandstander", variable: true, desc: "Playful variable display inspired by mid-century children's book lettering." },
  { name: "Imbue", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "serif", foundryUrl: "https://etceteratype.co/pages/imbue", variable: true, desc: "Condensed editorial serif featuring a dramatic Optical Size axis from 10pt to 100pt." },
  { name: "Trispace", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "mono", foundryUrl: "https://etceteratype.co/pages/trispace", variable: true, desc: "Variable monospace combining condensed, normal, and expanded widths in one file." },
  { name: "Gluten", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "display", foundryUrl: "https://fonts.google.com/specimen/Gluten", variable: true, desc: "Chunky hand-drawn variable display face with Weight and Slant axes." },
  { name: "Sono", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "mono", foundryUrl: "https://fonts.google.com/specimen/Sono", variable: true, desc: "Soft proportional-to-monospace variable sans by Etcetera Type Co." },
  { name: "Tourney", designer: "Tyler Finck / Etcetera Type Co", region: "North America", country: "USA", category: "display", foundryUrl: "https://fonts.google.com/specimen/Tourney", variable: true, desc: "Athletic collegiate variable display with Weight and Width axes." },
  { name: "Besley", designer: "Owen Earl / Indestructible Type*", region: "North America", country: "USA", category: "serif", foundryUrl: "https://indestructibletype.com/Besley.html", variable: true, desc: "Clarendonian slab serif variable font built for sturdy editorial headlines." },
  { name: "Jost", designer: "Owen Earl / Indestructible Type*", region: "North America", country: "USA", category: "sans", foundryUrl: "https://indestructibletype.com/Jost.html", variable: true, desc: "Geometric variable sans inspired by Paul Renner's early Futura drawings." },
  { name: "Atkinson Hyperlegible", designer: "Braille Institute", region: "North America", country: "USA", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Atkinson+Hyperlegible", desc: "Engineered for low-vision readers by sharply distinguishing 0/O and I/l/1 (SIL OFL on Google Fonts)." },
  { name: "National Park", designer: "Design Outside Studio", region: "North America", country: "USA", category: "sans", foundryUrl: "https://nationalparktypeface.com/", variable: true, desc: "Digital revival of classic US National Park CNC-routed wooden signage." },
  { name: "Cooper Hewitt", designer: "Chester Jenkins", region: "North America", country: "USA", category: "sans", foundryUrl: "https://www.cooperhewitt.org/open-source-at-cooper-hewitt/cooper-hewitt-the-typeface-by-chester-jenkins/", desc: "Contemporary grotesque commissioned by the Smithsonian Design Museum." },
  { name: "Mona Sans", designer: "Degarism / GitHub", region: "North America", country: "USA", category: "sans", foundryUrl: "https://github.com/mona-sans", githubRepo: "github/mona-sans", variable: true, desc: "GitHub's open-source variable grotesque with Weight and Width axes." },
  { name: "Hubot Sans", designer: "Degarism / GitHub", region: "North America", country: "USA", category: "sans", foundryUrl: "https://github.com/hubot-sans", githubRepo: "github/hubot-sans", variable: true, desc: "Geometric technical sidekick to Mona Sans by GitHub." },
  { name: "Intel One Mono", designer: "Frere-Jones Type / Intel", region: "North America", country: "USA", category: "mono", foundryUrl: "https://github.com/intel/intel-one-mono", githubRepo: "intel/intel-one-mono", homebrewCask: "font-intel-one-mono", desc: "Expressive low-vision-friendly coding monospace designed with visually impaired developers." },
  { name: "Work Sans", designer: "Wei Huang", region: "North America", country: "USA", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Work+Sans", variable: true, desc: "Early grotesque inspired sans-serif optimized for web body copy and display headings." },
  { name: "Bungee", designer: "David Jonathan Ross (DJR)", region: "North America", country: "USA", category: "display", foundryUrl: "https://fonts.google.com/specimen/Bungee", desc: "Urban signage display typeface engineered for horizontal and vertical stacking." },
  { name: "Host Grotesk", designer: "Mike LaGattuta", region: "North America", country: "USA", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Host+Grotesk", variable: true, desc: "Clean editorial neo-grotesque variable sans for modern web interfaces." },
  { name: "Barlow", designer: "Jeremy Tribby", region: "North America", country: "USA", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Barlow", desc: "18-style slightly rounded grotesque commissioned by the Electronic Frontier Foundation." },
  { name: "News Cycle", designer: "Nathan Willis", region: "North America", country: "USA", category: "sans", foundryUrl: "https://fonts.google.com/specimen/News+Cycle", desc: "Open-source revival of ATF's classic 1908 News Gothic." },

  // ---- LATIN AMERICA: ARGENTINA (Omnibus-Type, Impallari) ----
  { name: "Chivo", designer: "Héctor Gatti / Omnibus-Type", region: "Latin America", country: "Argentina", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Chivo", variable: true, desc: "Confident editorial grotesque crafted in Buenos Aires for headlines and long reading." },
  { name: "Asap", designer: "Omnibus-Type", region: "Latin America", country: "Argentina", category: "sans", foundryUrl: "https://fonts.google.com/specimen/Asap", variable: true, desc: "90-style variable sans with standardized character widths so bolding never shifts line length." },
  { name: "Saira", designer: "Héctor Gatti / Omnibus-Type", region: "Latin America", country: "Argentina", category: "display", foundryUrl: "https://fonts.google.com/specimen/Saira", variable: true, desc: "Modular condensed variable sans superfamily built for high-density headlines and UIs." },
  { name: "Manuale", designer: "Omnibus-Type", region: "Latin America", country: "Argentina", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Manuale", variable: true, desc: "Contemporary book and editorial serif engineered in Argentina." },
  { name: "Hepta Slab", designer: "Mike LaGattuta / Impallari Type", region: "Latin America", country: "Argentina", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Hepta+Slab", variable: true, desc: "Variable Egyptian slab serif with wide geometric proportions." },
  { name: "Libre Bodoni", designer: "Impallari Type / Element Type", region: "Latin America", country: "Argentina", category: "serif", foundryUrl: "https://fonts.google.com/specimen/Libre+Bodoni", variable: true, desc: "High-contrast variable Didone editorial serif inspired by Morris Fuller Benton's Bodoni." }
];

/** Exact country/region overrides by font slug for our existing curated catalog. */
export const SLUG_ORIGIN_MAP = {
  "geist": { region: "North America", country: "USA / Argentina" },
  "geist-mono": { region: "North America", country: "USA / Argentina" },
  "geist-pixel": { region: "North America", country: "USA / Argentina" },
  "geist-serif": { region: "North America", country: "USA / Argentina" },
  "inter": { region: "Europe", country: "Sweden" },
  "roboto-flex": { region: "North America", country: "USA" },
  "fraunces": { region: "North America", country: "USA" },
  "recursive": { region: "North America", country: "USA" },
  "bricolage-grotesque": { region: "Europe", country: "France" },
  "newsreader": { region: "Europe", country: "France" },
  "doto": { region: "Europe", country: "Spain" },
  "ibm-plex-sans": { region: "North America", country: "USA" },
  "ibm-plex-serif": { region: "North America", country: "USA" },
  "ibm-plex-mono": { region: "North America", country: "USA" },
  "jetbrains-mono": { region: "Europe", country: "Czechia" },
  "source-sans-3": { region: "North America", country: "USA" },
  "source-serif-4": { region: "North America", country: "USA" },
  "source-code-pro": { region: "North America", country: "USA" },
  "space-grotesk": { region: "Europe", country: "Czechia" },
  "space-mono": { region: "Europe", country: "UK" },
  "plus-jakarta-sans": { region: "Asia", country: "Indonesia" },
  "dm-sans": { region: "Europe", country: "UK" },
  "syne": { region: "Europe", country: "France" },
  "unbounded": { region: "Europe", country: "UK" },
  "instrument-serif": { region: "Latin America", country: "Argentina" },
  "playfair-display": { region: "Europe", country: "Denmark" },
  "archivo": { region: "Latin America", country: "Argentina" },
  "anybody": { region: "North America", country: "USA" },
  "inconsolata": { region: "North America", country: "USA" },
  "silkscreen": { region: "North America", country: "USA" },
  "vt323": { region: "North America", country: "USA" },
  "league-spartan": { region: "North America", country: "USA" },
  "league-gothic": { region: "North America", country: "USA" },
  "manrope": { region: "Europe", country: "Russia / Global" },
  "outfit": { region: "Latin America", country: "Argentina" },
  "lora": { region: "Europe", country: "Ukraine / Global" },
  "cascadia-code": { region: "North America", country: "USA" },
  "fira-code": { region: "Europe", country: "Russia / Global" },
  "cardo": { region: "North America", country: "USA" },
  "zed-mono": { region: "North America", country: "USA" },
  "zed-sans": { region: "North America", country: "USA" },
  "operator-mono": { region: "North America", country: "USA" },
  "dank-mono": { region: "Europe", country: "Germany" },
  "monolisa": { region: "Europe", country: "Austria" },
  "gintronic": { region: "Europe", country: "Germany" },
  "sf-mono": { region: "North America", country: "USA" },
  "moderat": { region: "Europe", country: "Switzerland" },
  "agrandir": { region: "North America", country: "Canada" },
  "baron-neue": { region: "Europe", country: "Netherlands" },
  "whirlybats": { region: "North America", country: "USA" },
  "satoshi": { region: "Asia", country: "India / Indonesia" },
  "switzer": { region: "Latin America", country: "Argentina" }
};

const HOST_ORIGIN_RULES = [
  [/fontshare\.com$/, "Asia", "India"],
  [/pangrampangram\.com$/, "North America", "Canada"],
  [/atipofoundry\.com$/, "Europe", "Spain"],
  [/fontfabric\.com$/, "Europe", "Bulgaria"],
  [/dirtylinestudio\.com$/, "Asia", "Indonesia"],
  [/pixelsurplus\.com$/, "Europe", "UK"],
  [/losttype\.com$/, "North America", "USA"],
  [/hanken\.co$/, "Asia", "Philippines"],
  [/blazetype\.eu$/, "Europe", "France"],
  [/velvetyne\.fr$/, "Europe", "France"],
  [/tunera\.xyz$/, "Europe", "France"],
  [/collletttivo\.it$/, "Europe", "Italy"],
  [/uncut\.wtf$/, "Europe", "Denmark"],
  [/republi\.sh$/, "Asia", "Vietnam"],
  [/dotcolon\.net$/, "Asia", "Japan"],
  [/omnibus-type\.com$/, "Latin America", "Argentina"],
  [/kroje\.org$/, "Europe", "Poland"],
  [/\.fr$/, "Europe", "France"],
  [/\.it$/, "Europe", "Italy"],
  [/\.de$/, "Europe", "Germany"],
  [/\.es$/, "Europe", "Spain"],
  [/\.pl$/, "Europe", "Poland"],
  [/\.nl$/, "Europe", "Netherlands"],
  [/\.ch$/, "Europe", "Switzerland"],
  [/\.dk$/, "Europe", "Denmark"],
  [/\.uk$/, "Europe", "UK"],
  [/\.eu$/, "Europe", "Europe"],
  [/\.jp$/, "Asia", "Japan"],
  [/\.vn$/, "Asia", "Vietnam"],
  [/\.in$/, "Asia", "India"],
  [/\.br$/, "Latin America", "Brazil"],
  [/\.ar$/, "Latin America", "Argentina"],
  [/\.za$/, "Africa", "South Africa"],
  [/\.ke$/, "Africa", "Kenya"],
  [/\.ng$/, "Africa", "Nigeria"]
];

export function inferOrigin(font) {
  if (font.region && font.country) {
    return { region: font.region, country: font.country };
  }
  if (SLUG_ORIGIN_MAP[font.slug]) {
    return SLUG_ORIGIN_MAP[font.slug];
  }
  if (font.sources?.includes("fontshare")) {
    return { region: "Asia", country: "India" };
  }
  try {
    const host = new URL(font.foundryUrl).hostname.toLowerCase().replace(/^www\./, "");
    for (const [re, region, country] of HOST_ORIGIN_RULES) {
      if (re.test(host)) return { region, country };
    }
  } catch {
    // Fallback below
  }
  return { region: "Global", country: "International" };
}

export const KNOWN_AXES = {
  "geist": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 }
  ],
  "geist-mono": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 }
  ],
  "geist-pixel": [
    {
      tag: "ELSH",
      name: "Element Shape",
      min: 0,
      max: 100,
      def: 1,
      step: 1,
      stops: [
        { label: "Square", value: 1 },
        { label: "Circle", value: 20 },
        { label: "Grid", value: 40 },
        { label: "Triangle", value: 60 },
        { label: "Line", value: 80 }
      ]
    }
  ],
  "geist-serif": [
    {
      tag: "ELSH",
      name: "Element Shape",
      min: 0,
      max: 100,
      def: 0,
      step: 1,
      stops: [
        { label: "Regular", value: 0 },
        { label: "Square", value: 25 },
        { label: "Triangle", value: 50 },
        { label: "Heart", value: 100 }
      ]
    }
  ],
  "inter": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 14, max: 32, def: 24, step: 1, unit: "pt" }
  ],
  "roboto-flex": [
    { tag: "wght", name: "Weight", min: 100, max: 1000, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 25, max: 151, def: 100, step: 1, unit: "%" },
    { tag: "GRAD", name: "Grade / Thickness", min: -200, max: 150, def: 0, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 8, max: 144, def: 48, step: 1, unit: "pt" },
    { tag: "slnt", name: "Slant", min: -10, max: 0, def: 0, step: 0.5, unit: "°" }
  ],
  "fraunces": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 9, max: 144, def: 48, step: 1, unit: "pt" },
    { tag: "SOFT", name: "Softness", min: 0, max: 100, def: 0, step: 1 },
    { tag: "WONK", name: "Wonky", min: 0, max: 1, def: 1, step: 1 }
  ],
  "recursive": [
    { tag: "wght", name: "Weight", min: 300, max: 1000, def: 400, step: 1 },
    { tag: "CASL", name: "Casual", min: 0, max: 1, def: 0, step: 0.01 },
    { tag: "MONO", name: "Monospace", min: 0, max: 1, def: 1, step: 0.01 },
    { tag: "slnt", name: "Slant", min: -15, max: 0, def: 0, step: 0.5, unit: "°" },
    { tag: "CRSV", name: "Cursive", min: 0, max: 1, def: 0.5, step: 0.5 }
  ],
  "bricolage-grotesque": [
    { tag: "wght", name: "Weight", min: 200, max: 800, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 100, def: 100, step: 1, unit: "%" },
    { tag: "opsz", name: "Optical Size", min: 12, max: 96, def: 48, step: 1, unit: "pt" }
  ],
  "newsreader": [
    { tag: "wght", name: "Weight", min: 200, max: 800, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 6, max: 72, def: 36, step: 1, unit: "pt" }
  ],
  "dm-sans": [
    { tag: "wght", name: "Weight", min: 100, max: 1000, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 9, max: 40, def: 24, step: 1, unit: "pt" }
  ],
  "archivo": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 62, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "anybody": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 500, step: 1 },
    { tag: "wdth", name: "Width", min: 50, max: 150, def: 100, step: 1, unit: "%" }
  ],
  "inconsolata": [
    { tag: "wght", name: "Weight", min: 200, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 50, max: 200, def: 100, step: 1, unit: "%" }
  ],
  "doto": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 600, step: 1 },
    { tag: "ROND", name: "Roundness", min: 0, max: 100, def: 50, step: 1 }
  ],
  "kumbh-sans": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "YOPQ", name: "Stroke Thinning", min: 40, max: 300, def: 300, step: 1 }
  ],
  "imbue": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 10, max: 100, def: 48, step: 1, unit: "pt" }
  ],
  "trispace": [
    { tag: "wght", name: "Weight", min: 100, max: 800, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "asap": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "saira": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 50, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "mona-sans": [
    { tag: "wght", name: "Weight", min: 200, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "hubot-sans": [
    { tag: "wght", name: "Weight", min: 200, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "tourney": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 600, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "nabla": [
    { tag: "EDPT", name: "Depth", min: 0, max: 200, def: 100, step: 1 },
    { tag: "EHLT", name: "Highlight", min: 0, max: 24, def: 12, step: 1 }
  ]
};
