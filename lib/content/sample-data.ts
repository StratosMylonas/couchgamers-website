/**
 * SAMPLE CONTENT — for development and for the period before Sanity is connected.
 *
 * - Every article / review / video / stream here is flagged `isSample: true` and is
 *   rendered with a visible «Δείγμα» badge.
 * - The review category scores, pros, cons and verdict are illustrative placeholders,
 *   NOT an editorial opinion.
 * - Video entries link to the official channel pages because the exact video URLs
 *   were not supplied; replace them with the real URLs in Sanity.
 * - `npm run seed` imports this same content into Sanity so it can be edited or
 *   deleted from the Studio.
 */
import type {
  AboutPage,
  Article,
  Author,
  Category,
  HomePage,
  ImageData,
  LegalPage,
  Livestream,
  MediaKit,
  PartnershipStats,
  PartnershipsPage,
  Review,
  SiteSettings,
  Tag,
  Video,
} from "@/types/content";
import type { PillarScoresInput } from "@/lib/reviews/framework";
import { resolveScoring } from "@/lib/reviews/scoring";
import { pt } from "./pt";

const img = (src: string, width: number, height: number, alt: string, extra: Partial<ImageData> = {}): ImageData => ({
  src,
  width,
  height,
  alt,
  ...extra,
});

const social = (platform: string, name: string, alt: string, portrait = false, extra: Partial<ImageData> = {}) =>
  img(`/images/social/${platform}/${name}.jpg`, portrait ? 720 : 1280, portrait ? 1280 : 720, alt, extra);

// ---------------------------------------------------------------------------
// People & taxonomy
// ---------------------------------------------------------------------------

export const sampleAuthors: Author[] = [
  {
    slug: "stratos",
    name: "Στράτος",
    role: "Co-founder · Creator",
    shortBio:
      "Το ένα μισό των CouchGamers. Μπροστά στην κάμερα, στο stream και πίσω από πολλά από τα κείμενα του site — με αδυναμία στο hardware, στα retro games και στις άβολες ερωτήσεις για τη βιομηχανία.",
    image: img("/images/creators/stratos.jpg", 800, 800, "Ο Στράτος των CouchGamers στο στούντιο", { hotspot: { x: 0.5, y: 0.4 } }),
    socials: [{ platform: "instagram", url: "https://www.instagram.com/couchgamersgr/" }],
  },
  {
    slug: "karmelina",
    name: "Καρμελίνα",
    role: "Co-founder · Creator",
    shortBio:
      "Το άλλο μισό των CouchGamers. Φέρνει τον ρυθμό στα livestreams, τις αντιδράσεις στα horror games και την άποψη που δεν μασάει στα λόγια.",
    image: img("/images/creators/karmelina.jpg", 800, 800, "Η Καρμελίνα των CouchGamers σε συζήτηση", { hotspot: { x: 0.5, y: 0.4 } }),
    socials: [{ platform: "instagram", url: "https://www.instagram.com/couchgamersgr/" }],
  },
];

const [stratos, karmelina] = sampleAuthors as [Author, Author];

export const sampleCategories: Category[] = [
  {
    slug: "gaming-nea",
    title: "Gaming Νέα",
    description: "Τα σημαντικά νέα του gaming, με σύντομο σχόλιο για το τι σημαίνουν για όσους παίζουν.",
  },
  {
    slug: "istoria-tou-gaming",
    title: "Ιστορία του Gaming",
    description: "Παιχνίδια, κονσόλες και άνθρωποι που διαμόρφωσαν το gaming όπως το ξέρουμε σήμερα.",
  },
  {
    slug: "industry-kai-apopseis",
    title: "Industry & Απόψεις",
    description: "Αναλύσεις και άρθρα γνώμης για τις αποφάσεις των εταιρειών και τις τάσεις της βιομηχανίας.",
  },
  {
    slug: "texnologia",
    title: "Τεχνολογία",
    description: "Hardware, κονσόλες, PC και gaming τεχνολογία — εξηγημένα χωρίς περιττή ορολογία.",
  },
  { slug: "odigoi", title: "Οδηγοί", description: "Πρακτικοί οδηγοί για παιχνίδια, ρυθμίσεις και αγορές gaming εξοπλισμού." },
  {
    slug: "psychagogia-kai-pop-culture",
    title: "Ψυχαγωγία & Pop Culture",
    description: "Σειρές, ταινίες και pop culture που συναντούν τον κόσμο των games.",
  },
];

const cat = (slug: string) => sampleCategories.find((c) => c.slug === slug);

export const sampleTags: Tag[] = [
  { slug: "steam", title: "Steam" },
  { slug: "valve", title: "Valve" },
  { slug: "hardware", title: "Hardware" },
  { slug: "codemasters", title: "Codemasters" },
  { slug: "rally", title: "Rally" },
  { slug: "retro", title: "Retro" },
  { slug: "playstation", title: "PlayStation" },
  { slug: "psifiaka-paixnidia", title: "Ψηφιακά παιχνίδια" },
  { slug: "horror", title: "Horror" },
];

const tags = (...slugs: string[]) => sampleTags.filter((t) => slugs.includes(t.slug));

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

export const sampleArticles: Article[] = [
  {
    id: "sample-article-steam-machines",
    slug: "apo-ta-steam-machines-sto-steam-deck",
    title: "Από τα Steam Machines στο Steam Deck: η μεγάλη διαδρομή της Valve στο σαλόνι",
    subtitle: "Πώς μια αποτυχημένη ιδέα του 2015 έγινε, δέκα χρόνια μετά, το σχέδιο της Valve για τον καναπέ μας.",
    excerpt:
      "Η Valve προσπάθησε να φέρει το PC στο σαλόνι το 2015 και απέτυχε. Το Steam Deck και το Proton άλλαξαν τα δεδομένα — και η νέα Steam Machine δείχνει ότι η εταιρεία δεν τα παράτησε ποτέ.",
    image: social("youtube", "steam-machine", "Η νέα Steam Machine της Valve σε μπλε φόντο με το λογότυπο του Steam"),
    category: cat("istoria-tou-gaming"),
    tags: tags("steam", "valve", "hardware"),
    authors: [stratos],
    publishedAt: "2026-11-20T10:00:00+02:00",
    readingTime: 4,
    featured: true,
    isSample: true,
    language: "el",
    seo: {
      focusKeyword: "ιστορία Steam Machine",
      secondaryKeywords: ["Steam Deck", "SteamOS", "Valve hardware"],
      description:
        "Η ιστορία των Steam Machines: από την αποτυχία του 2015 στο Steam Deck, το Proton και τη νέα Steam Machine της Valve.",
    },
    body: pt([
      "Τον Σεπτέμβριο του 2013 η Valve ανακοίνωσε κάτι που έμοιαζε με δήλωση πολέμου προς τις κονσόλες: το **SteamOS**, ένα λειτουργικό βασισμένο σε Linux, και μια σειρά από υπολογιστές για το σαλόνι που θα το έτρεχαν. Τα έλεγε **Steam Machines** και δεν θα τα έφτιαχνε η ίδια, αλλά συνεργάτες της.",
      ["h2", "2015: η πρώτη απόπειρα"],
      "Τα πρώτα Steam Machines κυκλοφόρησαν τον Νοέμβριο του 2015, μαζί με το Steam Controller και το Steam Link. Στα χαρτιά, η ιδέα ήταν ελκυστική: η βιβλιοθήκη του Steam στην τηλεόραση, με εμπειρία κονσόλας.",
      "Στην πράξη, τα προβλήματα ήταν πολλά. Οι τιμές και οι προδιαγραφές διέφεραν πολύ από κατασκευαστή σε κατασκευαστή, και κυρίως, το μεγαλύτερο μέρος της βιβλιοθήκης του Steam δεν έτρεχε σε Linux. Όποιος αγόραζε ένα Steam Machine έπαιρνε, ουσιαστικά, πρόσβαση σε ένα μικρό κομμάτι των παιχνιδιών του.",
      "Το 2018 η Valve αφαίρεσε την ενότητα των Steam Machines από την κεντρική πλοήγηση του Steam. Η ιδέα έμοιαζε τελειωμένη.",
      ["h2", "Το Proton αλλάζει τους κανόνες"],
      "Αυτό που δεν φαινόταν τότε ήταν η δουλειά που γινόταν στο παρασκήνιο. Το 2018 η Valve παρουσίασε το **Proton**, ένα compatibility layer βασισμένο στο Wine, που επιτρέπει σε παιχνίδια φτιαγμένα για Windows να τρέχουν σε Linux χωρίς να χρειάζεται port από τον developer.",
      ["quote", { quote: "Το πρόβλημα των Steam Machines δεν ήταν το hardware. Ήταν ότι τα παιχνίδια δεν έτρεχαν." }],
      "Με το Proton, το μεγαλύτερο εμπόδιο της πρώτης προσπάθειας άρχισε να υποχωρεί. Και η Valve είχε πλέον τον λόγο να ξαναδοκιμάσει — αυτή τη φορά με δικό της hardware.",
      ["h2", "Steam Deck: η επιτυχία που χρειαζόταν"],
      "Το **Steam Deck** κυκλοφόρησε τον Φεβρουάριο του 2022 με το SteamOS 3, βασισμένο στο Arch Linux, και το Proton ενσωματωμένο. Ήταν φορητό, είχε ξεκάθαρη τιμή και ένα σύστημα αξιολόγησης («Deck Verified») που έλεγε στον χρήστη τι θα τρέξει καλά.",
      "Η επιτυχία του έδειξε ότι το SteamOS μπορούσε να σταθεί ως πλατφόρμα παιχνιδιού. Το 2023 ακολούθησε το Steam Deck OLED.",
      ["h2", "Η νέα Steam Machine"],
      "Τον Νοέμβριο του 2025 η Valve ανακοίνωσε μια νέα **Steam Machine** — αυτή τη φορά σχεδιασμένη από την ίδια — μαζί με νέο Steam Controller και το VR headset Steam Frame. Δέκα χρόνια μετά την πρώτη απόπειρα, η ιδέα του «PC στο σαλόνι» επιστρέφει, με το λογισμικό πλέον έτοιμο να τη στηρίξει.",
      [
        "callout",
        {
          tone: "note",
          title: "Σημείωση σύνταξης",
          text: "Αυτό είναι άρθρο δείγματος για την ανάπτυξη του site. Αντικαταστήστε ή διαγράψτε το από το Sanity Studio.",
        },
      ],
      "Αν η πρώτη Steam Machine ήταν μια ιδέα πριν από την εποχή της, η δεύτερη είναι το αποτέλεσμα μιας δεκαετίας προετοιμασίας. Το αν θα πετύχει θα το δείξουν η τιμή και η υποδοχή του κοινού — αλλά αυτή τη φορά, τα παιχνίδια τρέχουν.",
    ]),
  },
  {
    id: "sample-article-physical-digital",
    slug: "fysika-i-psifiaka-paixnidia",
    title: "Φυσικά ή ψηφιακά παιχνίδια; Η κουβέντα αφορά πια την ιδιοκτησία",
    subtitle: "Το δίλημμα δεν είναι πια «κουτί ή download», αλλά τι ακριβώς αγοράζουμε όταν πληρώνουμε ένα παιχνίδι.",
    excerpt:
      "Κονσόλες χωρίς οδηγό δίσκου, κουτιά που περιέχουν μόνο έναν κωδικό και παιχνίδια που εξαφανίζονται από τις βιβλιοθήκες. Γιατί η συζήτηση για τα φυσικά παιχνίδια είναι πιο σημαντική από ποτέ.",
    image: social("youtube", "physical-digital", "Τρία φυσικά παιχνίδια PlayStation με τη λέξη «Τέλος εποχής»"),
    category: cat("industry-kai-apopseis"),
    tags: tags("psifiaka-paixnidia", "playstation"),
    authors: [karmelina, stratos],
    publishedAt: "2026-11-12T12:00:00+02:00",
    readingTime: 4,
    featured: false,
    isSample: true,
    language: "el",
    seo: {
      focusKeyword: "φυσικά ή ψηφιακά παιχνίδια",
      secondaryKeywords: ["ψηφιακές αγορές games", "game key cards", "ιδιοκτησία παιχνιδιών"],
      description:
        "Φυσικά ή ψηφιακά παιχνίδια; Κονσόλες χωρίς δίσκο, game-key cards και άδειες χρήσης: τι πραγματικά αγοράζουμε σήμερα.",
    },
    body: pt([
      "Για χρόνια, η συζήτηση «φυσικό ή ψηφιακό» ήταν θέμα προτίμησης. Κάποιοι ήθελαν το κουτί στο ράφι και τη δυνατότητα να το δανείσουν ή να το πουλήσουν. Άλλοι προτιμούσαν την ευκολία του download και τις εκπτώσεις των ψηφιακών καταστημάτων. Σήμερα, το ερώτημα έχει αλλάξει.",
      ["h2", "Το hardware έχει ήδη διαλέξει πλευρά"],
      "Το Xbox Series S και το PlayStation 5 Digital Edition κυκλοφόρησαν το 2020 χωρίς οδηγό δίσκου. Το PlayStation 5 Pro, το 2024, κυκλοφόρησε επίσης χωρίς ενσωματωμένο οδηγό, με τον δίσκο να πωλείται ξεχωριστά. Το μήνυμα των κατασκευαστών είναι σαφές: το φυσικό μέσο είναι πια προαιρετικό αξεσουάρ.",
      ["h2", "Όταν το «φυσικό» δεν είναι πραγματικά φυσικό"],
      "Ακόμα και στα ράφια, το φυσικό παιχνίδι δεν σημαίνει πάντα αυτό που νομίζουμε. Αρκετές εκδόσεις περιέχουν μόνο έναν κωδικό λήψης, ενώ άλλες χρειάζονται μεγάλο day-one patch για να είναι πλήρεις. Το Nintendo Switch 2 έφερε τις **Game-Key Cards**: κάρτες που λειτουργούν ως «κλειδί» και κατεβάζουν το παιχνίδι από το διαδίκτυο, αντί να το περιέχουν.",
      ["h2", "Το ζήτημα της ιδιοκτησίας"],
      "Το πιο σημαντικό ερώτημα όμως είναι νομικό και όχι τεχνικό. Όταν αγοράζουμε ένα ψηφιακό παιχνίδι, στην πραγματικότητα αγοράζουμε μια άδεια χρήσης. Η διαφορά έγινε ορατή το 2024, όταν η Ubisoft έκλεισε τους servers του _The Crew_ και το παιχνίδι έπαψε να είναι διαθέσιμο ακόμα και σε όσους το είχαν αγοράσει.",
      "Η Καλιφόρνια ψήφισε το 2024 νόμο που υποχρεώνει τα ψηφιακά καταστήματα να ξεκαθαρίζουν ότι ο αγοραστής αποκτά άδεια και όχι ιδιοκτησία. Είναι μια μικρή αλλά χαρακτηριστική αλλαγή.",
      ["quote", { quote: "Το ερώτημα δεν είναι πού είναι αποθηκευμένο το παιχνίδι. Είναι ποιος αποφασίζει αν θα μπορείς να το παίξεις σε δέκα χρόνια." }],
      ["h2", "Τι μπορούμε να κάνουμε ως παίκτες"],
      [
        "ul",
        [
          "Να ελέγχουμε τι περιέχει πραγματικά μια φυσική έκδοση πριν την αγοράσουμε.",
          "Να στηρίζουμε καταστήματα και εκδόσεις χωρίς DRM, όπου υπάρχουν.",
          "Να υποστηρίζουμε τις προσπάθειες διατήρησης παιχνιδιών (game preservation).",
        ],
      ],
      [
        "callout",
        {
          tone: "note",
          title: "Άρθρο δείγματος",
          text: "Το κείμενο αυτό δημιουργήθηκε ως δείγμα για τη δομή ενός άρθρου γνώμης. Η τελική άποψη των CouchGamers θα γραφτεί από την ομάδα.",
        },
      ],
    ]),
  },
  {
    id: "sample-article-colin-mcrae",
    slug: "colin-mcrae-rally-istoria",
    title: "Colin McRae Rally: το παιχνίδι που έφερε το ράλι στον καναπέ",
    subtitle: "Πώς η Codemasters και ένας παγκόσμιος πρωταθλητής άλλαξαν τα racing games στα τέλη των ’90s.",
    excerpt:
      "Το 1998 η Codemasters κυκλοφόρησε ένα racing game με το όνομα του Colin McRae. Η ρεαλιστική οδήγηση και ο συνοδηγός στο αυτί έκαναν το ράλι υπόθεση για όλους.",
    image: social("instagram", "colin-mcrae", "Ο Στράτος κρατά το Colin McRae Rally 2.0 για το PlayStation", true, {
      hotspot: { x: 0.5, y: 0.62 },
    }),
    category: cat("istoria-tou-gaming"),
    tags: tags("codemasters", "rally", "retro", "playstation"),
    authors: [stratos],
    publishedAt: "2026-10-30T18:00:00+02:00",
    readingTime: 3,
    featured: false,
    isSample: true,
    language: "el",
    seo: {
      focusKeyword: "Colin McRae Rally ιστορία",
      secondaryKeywords: ["Codemasters", "rally games", "PlayStation 1"],
      description: "Η ιστορία του Colin McRae Rally: πώς η Codemasters και ο πρωταθλητής του WRC έφεραν το ράλι στο PlayStation.",
    },
    body: pt([
      "Στα τέλη της δεκαετίας του ’90 τα racing games κυριαρχούνταν από πίστες και γρήγορους γύρους. Η Codemasters ήθελε κάτι διαφορετικό: χώμα, χαλίκι, χιόνι και έναν συνοδηγό που διαβάζει τις οδηγίες της διαδρομής.",
      ["h2", "Ένας πρωταθλητής στο εξώφυλλο"],
      "Ο **Colin McRae** είχε γίνει παγκόσμιος πρωταθλητής ράλι το 1995 με τη Subaru, ο νεότερος πρωταθλητής της εποχής του. Το όνομά του έδωσε στο παιχνίδι αξιοπιστία και αναγνωρισιμότητα, ειδικά στην Ευρώπη.",
      "Το _Colin McRae Rally_ κυκλοφόρησε το 1998 για PlayStation και PC. Ο συνοδηγός του McRae, **Nicky Grist**, έδωσε τη φωνή του στις οδηγίες διαδρομής, προσθέτοντας μια αυθεντικότητα που λίγα παιχνίδια είχαν τότε.",
      ["h2", "Το 2.0 και η χρυσή εποχή"],
      "Το _Colin McRae Rally 2.0_ ακολούθησε το 2000 και για πολλούς παραμένει η κορυφή της σειράς στο πρώτο PlayStation, με βελτιωμένα γραφικά και πιο προσιτή οδήγηση.",
      ["h2", "Η κληρονομιά"],
      "Ο Colin McRae σκοτώθηκε σε ατύχημα με ελικόπτερο τον Σεπτέμβριο του 2007. Η σειρά συνέχισε ως _DiRT_ και αργότερα ως _DiRT Rally_, ενώ η Codemasters, που εξαγοράστηκε από την Electronic Arts το 2021, συνεχίζει να φτιάχνει rally games.",
      "Για μια ολόκληρη γενιά, όμως, το ράλι θα έχει πάντα τη φωνή ενός συνοδηγού που φωνάζει «easy right» από ένα CRT.",
      [
        "callout",
        { tone: "note", title: "Άρθρο δείγματος", text: "Δείγμα περιεχομένου για την ανάπτυξη. Επεξεργαστείτε ή διαγράψτε το από το Sanity Studio." },
      ],
    ]),
  },
];

// ---------------------------------------------------------------------------
// Review
// ---------------------------------------------------------------------------

/**
 * Illustrative category scores, used only to demonstrate the layout of the review framework.
 * They are not a CouchGamers review; every page using them shows a sample notice.
 */
const SAMPLE_PILLAR_SCORES: PillarScoresInput = {
  gameplay: { score: 7 },
  story: { score: 9 },
  visuals: { score: 8.5 },
  audio: { score: 9.5 },
  content: { score: 6.5 },
  technical: { score: 8 },
};

export const sampleReviews: Review[] = [
  {
    id: "sample-review-still-wakes-the-deep",
    slug: "still-wakes-the-deep-review",
    gameTitle: "Still Wakes the Deep",
    headline: "Still Wakes the Deep review: τρόμος σε μια πλατφόρμα της Βόρειας Θάλασσας",
    summary:
      "Το narrative horror της The Chinese Room μας στέλνει στο 1975, σε μια εξέδρα πετρελαίου που κάτι έχει ξυπνήσει από τον βυθό. [Δείγμα δομής review: η ετυμηγορία θα γραφτεί από την ομάδα.]",
    image: social("twitch", "still-wakes-the-deep", "Ο Στράτος μπροστά από artwork του Still Wakes the Deep με την εξέδρα πετρελαίου"),
    scoring: resolveScoring(SAMPLE_PILLAR_SCORES),
    platforms: ["pc", "ps5", "xbox-series"],
    genres: ["Horror", "Narrative adventure"],
    releaseDate: "2024-06-18",
    publishedAt: "2026-11-05T17:00:00+02:00",
    authors: [stratos, karmelina],
    featured: true,
    isSample: true,
    language: "el",
    developer: "The Chinese Room",
    publisher: "Secret Mode",
    reviewedPlatforms: ["pc"],
    buildVersion: "[Δείγμα] έκδοση που δοκιμάστηκε",
    reviewDate: "2026-11-01",
    body: pt([
      "[Δείγμα] Εδώ μπαίνει η εισαγωγή του review: η κεντρική εντύπωση του παιχνιδιού σε δύο-τρεις προτάσεις, γραμμένη από την ομάδα.",
      "Το _Still Wakes the Deep_ είναι narrative horror της **The Chinese Room**, του studio πίσω από τα _Dear Esther_ και _Everybody’s Gone to the Rapture_. Κυκλοφόρησε στις 18 Ιουνίου 2024 για PC, PlayStation 5 και Xbox Series X|S.",
      "Είναι Δεκέμβριος του 1975. Ο Cameron «Caz» McLeary δουλεύει ως ηλεκτρολόγος στην εξέδρα πετρελαίου **Beira D**, στα ανοιχτά της Σκωτίας. Όταν η γεώτρηση χτυπά κάτι που δεν έπρεπε, η εξέδρα αρχίζει να καταρρέει, και κάτι αρχίζει να αλλάζει το πλήρωμα.",
      ["image", { ...social("twitch", "still-wakes-the-deep", "Thumbnail του livestream Still Wakes the Deep"), caption: "Από το livestream μας στο Twitch." }],
      ["h2", "Πώς παίζεται"],
      "Το παιχνίδι παίζεται σε πρώτο πρόσωπο και δεν έχει όπλα: ο παίκτης σκαρφαλώνει, κρύβεται και τρέχει μέσα σε στενούς διαδρόμους και εκτεθειμένα καταστρώματα.",
      "[Δείγμα] Εδώ η ομάδα γράφει ελεύθερα για το gameplay, την ιστορία, τα γραφικά, τον ήχο, το περιεχόμενο και την τεχνική απόδοση, με τη σειρά και τους υπότιτλους που ταιριάζουν στο παιχνίδι.",
      ["callout", { tone: "spoiler", title: "Spoilers", text: "[Δείγμα] Ό,τι αποκαλύπτει την πλοκή μπαίνει σε τέτοιο πλαίσιο, με σαφή προειδοποίηση." }],
      ["h2", "Ατμόσφαιρα"],
      "[Δείγμα] Περισσότερο κείμενο με φωτογραφίες όπου χρειάζονται.",
      [
        "gallery",
        [
          social("twitch", "still-wakes-the-deep", "Thumbnail του livestream Still Wakes the Deep"),
          social("twitch", "silent-hill-townfall", "Οι CouchGamers σε horror livestream με κόκκινο φωτισμό"),
        ],
      ],
    ]),
    pros: [
      "[Δείγμα] Θετικό σημείο 1, συμπληρώνεται από τη συντακτική ομάδα",
      "[Δείγμα] Θετικό σημείο 2, συμπληρώνεται από τη συντακτική ομάδα",
    ],
    cons: ["[Δείγμα] Αρνητικό σημείο, συμπληρώνεται από τη συντακτική ομάδα"],
    verdict:
      "[Δείγμα] Εδώ μπαίνει η τελική ετυμηγορία της ομάδας: σύνοψη της εμπειρίας και τα βασικά υπέρ και κατά. Οι βαθμολογίες αυτής της σελίδας είναι ενδεικτικές τιμές για τον έλεγχο του design και δεν αποτελούν κριτική των CouchGamers.",
    whoShouldPlay: "[Δείγμα] Για ποιον είναι το παιχνίδι.",
    seo: {
      focusKeyword: "Still Wakes the Deep review",
      secondaryKeywords: ["The Chinese Room", "horror game 2024"],
    },
  },
];

// ---------------------------------------------------------------------------
// Videos & streams
// ---------------------------------------------------------------------------

const YT = "https://www.youtube.com/@couchgamersgr";
const TT = "https://www.tiktok.com/@couchgamers";
const IG = "https://www.instagram.com/couchgamersgr/";
const TW = "https://www.twitch.tv/couchgamersgr";

const v = (
  id: string,
  title: string,
  platform: Video["platform"],
  url: string,
  thumbnail: ImageData,
  category: string,
  featured = false,
): Video => ({ id: `sample-video-${id}`, title, platform, url, thumbnail, category, featured, isSample: true });

export const sampleVideos: Video[] = [
  v("steam-machine", "Steam Machine: πόσο θα κοστίσει τελικά;", "youtube", YT, social("youtube", "steam-machine", "Thumbnail: η Steam Machine με την τιμή €1428 και ερωτηματικό"), "Τεχνολογία & Hardware", true),
  v("roadtrip", "Roadtrip: 2000km μετά…", "youtube", YT, social("youtube", "roadtrip-2025-final", "Η Καρμελίνα και ο Στράτος σε ορεινό δρόμο, thumbnail roadtrip"), "Vlog", true),
  v("physical-digital", "Τέλος εποχής για τα φυσικά παιχνίδια;", "youtube", YT, social("youtube", "physical-digital", "Φυσικά παιχνίδια PlayStation με τίτλο «Τέλος εποχής»"), "Απόψεις"),
  v("9070xt", "Αναβάθμιση gaming PC με RX 9070 XT", "youtube", YT, social("youtube", "pc-9070xt-3", "Κάρτα γραφικών 9070 XT μπροστά από gaming PC"), "Τεχνολογία & Hardware"),
  v("monsgeek", "«Αυτό είναι cheat!» — δοκιμάζουμε πληκτρολόγιο MonsGeek", "youtube", YT, social("youtube", "monsgeek", "Μηχανικό πληκτρολόγιο με RGB φωτισμό και τίτλο «Αυτό είναι cheat»"), "Τεχνολογία & Hardware"),
  v("gta-paradox", "Το παράδοξο του GTA 6", "tiktok", TT, social("tiktok", "gta-vi-paradox", "Ο Στράτος με τίτλο «GTA 6 Paradox»", true), "Απόψεις", true),
  v("aku-aku", "Τι λέει ο Aku Aku;", "tiktok", TT, social("tiktok", "aku-aku", "Ο Στράτος με τη μάσκα Aku Aku από το Crash Bandicoot", true), "Χιούμορ"),
  v("steam-sales", "Αλλάζουν οι εκπτώσεις του Steam", "tiktok", TT, social("tiktok", "steam-sales-change", "Ο Στράτος με τίτλο «Steam sales change»", true), "Gaming"),
  v("what-to-play", "Τι να παίξω;", "tiktok", TT, social("tiktok", "what-to-play-final", "Ο Στράτος μπροστά σε βιβλιοθήκη παιχνιδιών με τίτλο «What to play?»", true), "Χιούμορ"),
  v("consoles-1000", "Κονσόλες πάνω από €1000;", "instagram", IG, social("instagram", "new-gen-consoles", "Ο Στράτος με τίτλο «€1000+ κονσόλες»", true), "Τεχνολογία & Hardware", true),
  v("colin-mcrae", "Colin McRae Rally 2.0: η νοσταλγία", "instagram", IG, social("instagram", "colin-mcrae", "Ο Στράτος κρατά το Colin McRae Rally 2.0", true), "Ιστορία του gaming"),
  v("gta-story", "Η ιστορία του GTA", "instagram", IG, social("instagram", "gta-story", "Ο Στράτος με τίτλο «GTA Story»", true), "Ιστορία του gaming"),
  v("gamer-alone", "Gamer alone", "instagram", IG, social("instagram", "gamer-alone-2", "Η Καρμελίνα μιλά καθισμένη σε καναπέ", true), "Χιούμορ"),
  v("twitch-fishing", "Πάμε για ψάρεμα — stream highlights", "twitch", TW, social("twitch", "how-to-fish", "Ο Στράτος και η Καρμελίνα ψαρεύουν σε βάρκα, thumbnail stream"), "Livestream highlights"),
];

export const sampleLivestreams: Livestream[] = [
  { id: "sample-stream-gta6", title: "GTA VI stream", game: "Grand Theft Auto VI", twitchUrl: TW, status: "completed", isSample: true, thumbnail: social("twitch", "gta-6", "Ο Στράτος και η Καρμελίνα μπροστά από artwork του GTA VI") },
  { id: "sample-stream-silent-hill", title: "Silent Hill: Townfall", game: "Silent Hill: Townfall", twitchUrl: TW, status: "completed", isSample: true, thumbnail: social("twitch", "silent-hill-townfall", "Οι CouchGamers σε horror stream με κόκκινο φωτισμό") },
  { id: "sample-stream-swtd", title: "Still Wakes the Deep", game: "Still Wakes the Deep", twitchUrl: TW, status: "completed", isSample: true, thumbnail: social("twitch", "still-wakes-the-deep", "Ο Στράτος με artwork του Still Wakes the Deep") },
  { id: "sample-stream-repairs", title: "Low Budget Repairs", game: "Low Budget Repairs", twitchUrl: TW, status: "completed", isSample: true, thumbnail: social("twitch", "low-budget-repairs", "Ο Στράτος και η Καρμελίνα σε stream επισκευών") },
  { id: "sample-stream-fishing", title: "Fishing stream", twitchUrl: TW, status: "completed", isSample: true, thumbnail: social("twitch", "how-to-fish", "Ο Στράτος και η Καρμελίνα ψαρεύουν") },
];

// ---------------------------------------------------------------------------
// Pages & settings
// ---------------------------------------------------------------------------

export const sampleSiteSettings: SiteSettings = {
  siteName: "CouchGamersGR",
  tagline: "Gaming, ψυχαγωγία και gaming culture από τον καναπέ μας",
  description:
    "Οι CouchGamers είναι ελληνικό gaming creator duo: videos, livestreams στο Twitch, reviews, άρθρα για την ιστορία και τη βιομηχανία του gaming.",
  contactEmail: "couchgamersgr@gmail.com",
  businessEmail: "couchgamersgr@gmail.com",
  twitchChannel: "couchgamersgr",
  discordUrl: "https://discord.gg/ky8UzYzPHV",
};

export const sampleHomePage: HomePage = {
  heroKicker: "Greek Digital Entertainment Duo",
  heroTitle: "Gaming, ψυχαγωγία και ό,τι συμβαίνει γύρω από τα games.",
  heroText:
    "Είμαστε ο Στράτος και η Καρμελίνα. Παίζουμε, σχολιάζουμε και γράφουμε για τα games από τον καναπέ μας — σε videos, livestreams και άρθρα, με χιούμορ και άποψη.",
  primaryCta: { label: "Δες τα videos", href: "/videos" },
  secondaryCta: { label: "Live στο Twitch", href: "/live" },
  featuredArticles: [],
  featuredReviews: [],
  featuredVideos: [],
  aboutTitle: "Δύο άνθρωποι, ένας καναπές, όλο το gaming",
  aboutText:
    "Οι CouchGamers είναι ένα ελληνικό digital entertainment brand με επίκεντρο το gaming. Συνδυάζουμε livestreams, short-form περιεχόμενο και άρθρα με προσωπικότητα, χιούμορ και σεβασμό για όσους παίζουν.",
  partnershipTitle: "Θέλεις να μιλήσουμε για το επόμενο launch σου;",
  partnershipText:
    "Συνεργαζόμαστε με publishers, brands hardware και agencies για καμπάνιες σε Instagram, TikTok, YouTube, Twitch και Facebook.",
};

export const sampleAboutPage: AboutPage = {
  title: "Ποιοι είναι οι CouchGamers",
  intro:
    "Οι CouchGamers είναι ένα ελληνικό digital entertainment duo με επίκεντρο το gaming: livestreams, short-form περιεχόμενο και διαδραστικά digital shows. Εστιάζουμε σε περιεχόμενο με προσωπικότητα και σταθερή παρουσία σε Instagram, Twitch, TikTok, YouTube και Facebook.",
  heroImage: social("twitch", "gta-6", "Ο Στράτος και η Καρμελίνα χαιρετούν μπροστά από artwork του GTA VI"),
  philosophy: [
    { title: "Προσωπικότητα πρώτα", description: "Δεν είμαστε news portal. Λέμε τη γνώμη μας, γελάμε με τα games και με τον εαυτό μας." },
    { title: "Σεβασμός για τον παίκτη", description: "Ειλικρινείς απόψεις, ξεκάθαρες συνεργασίες, κανένα clickbait που δεν αντέχει το ίδιο το video." },
    { title: "Κοινότητα, όχι κοινό", description: "Το chat, τα σχόλια και το Discord είναι κομμάτι της εκπομπής — όχι κάτι που απλώς διαβάζουμε." },
  ],
  contentCategories: [
    { title: "Livestreams", description: "Co-op, horror, νέες κυκλοφορίες και πολύ κουβέντα στο Twitch." },
    { title: "Short-form", description: "Reels και TikToks για όσα συζητάει το gaming internet." },
    { title: "Απόψεις & industry", description: "Τι σημαίνουν οι αποφάσεις των εταιρειών για όσους παίζουν." },
    { title: "Ιστορία του gaming", description: "Τα παιχνίδια και οι κονσόλες που μας μεγάλωσαν." },
    { title: "Reviews", description: "Κριτικές με ξεκάθαρη βαθμολογία και επιχειρήματα." },
    { title: "Τεχνολογία", description: "Hardware, setups και gadgets — δοκιμασμένα στον καναπέ." },
  ],
  achievements: [],
  creators: sampleAuthors,
  gallery: [
    social("youtube", "roadtrip-2025-final", "Η Καρμελίνα και ο Στράτος σε roadtrip"),
    social("twitch", "how-to-fish", "Ο Στράτος και η Καρμελίνα ψαρεύουν σε stream"),
    social("twitch", "low-budget-repairs", "Οι CouchGamers στο στούντιο livestream"),
  ],
};

export const samplePartnershipsPage: PartnershipsPage = {
  title: "Ας φτιάξουμε κάτι μαζί",
  intro:
    "Οι CouchGamers είναι ένα ταχέως αναπτυσσόμενο ελληνικό digital entertainment brand με ειδίκευση στο live gaming, στο short-form περιεχόμενο και στα διαδραστικά shows. Χτίζουμε ένα ενεργό ελληνικό κοινό που συμμετέχει σε όλες τις πλατφόρμες.",
  heroImage: social("twitch", "how-to-fish", "Ο Στράτος και η Καρμελίνα σε livestream με καλάμια ψαρέματος"),
  audienceSummary: "Ελληνικό κοινό με ενδιαφέρον για gaming και pop culture, κυρίως 18–44 ετών.",
  audience: [
    { label: "Χώρα", value: "Ελλάδα" },
    { label: "25–34", value: "40%" },
    { label: "18–24", value: "21%" },
    { label: "35–44", value: "19%" },
    { label: "Ενδιαφέροντα", value: "Gaming & Pop Culture" },
  ],
  capabilities: [
    { title: "Live gaming", description: "Livestreams με ζωντανή αλληλεπίδραση με το chat και την κοινότητα." },
    { title: "Short-form storytelling", description: "Reels και TikToks γραμμένα, γυρισμένα και μονταρισμένα in-house." },
    { title: "Long-form video", description: "YouTube videos, παρουσιάσεις hardware και vlogs." },
    { title: "Editorial", description: "Άρθρα και reviews στο couchgamers.gr με ξεκάθαρη σήμανση χορηγίας." },
  ],
  formats: [
    { title: "Sponsored short-form videos", description: "Reels και TikToks για launches, προϊόντα και υπηρεσίες." },
    { title: "Instagram & TikTok καμπάνιες", description: "Σειρές περιεχομένου με συντονισμένο πρόγραμμα δημοσίευσης." },
    { title: "YouTube integrations", description: "Ενσωμάτωση μέσα σε υπάρχοντα videos." },
    { title: "Αφιερωμένα YouTube videos", description: "Ολόκληρο video γύρω από το προϊόν ή το παιχνίδι σας." },
    { title: "Twitch activations", description: "Χορηγούμενα streams, gameplay sessions και giveaways." },
    { title: "Product reviews", description: "Ειλικρινείς δοκιμές hardware και περιφερειακών." },
    { title: "Multi-platform καμπάνιες", description: "Συνδυασμός όλων των καναλιών για μέγιστη απήχηση." },
    { title: "Gaming launch καμπάνιες", description: "Teasers, launch streams και follow-up περιεχόμενο." },
  ],
  campaigns: [],
  showRates: false,
};

/**
 * Audience figures are intentionally empty: numbers go stale, so they are only shown once
 * entered in Sanity (Στατιστικά συνεργασιών) together with their source and date.
 * Until then the stats sections are hidden and the media kit PDF carries the figures.
 */
export const samplePartnershipStats: PartnershipStats = { stats: [] };

export const sampleMediaKit: MediaKit = {
  url: "/media-kit/couchgamers-media-kit.pdf",
  fileName: "couchgamers-media-kit.pdf",
  sizeBytes: 146454,
};

// ---------------------------------------------------------------------------
// Legal (fallback copy — requires professional legal review)
// ---------------------------------------------------------------------------

export const sampleLegalPages: LegalPage[] = [
  {
    slug: "privacy-policy",
    title: "Πολιτική απορρήτου",
    summary: "Πώς συλλέγουμε και χρησιμοποιούμε τα προσωπικά δεδομένα όσων επισκέπτονται το couchgamers.gr.",
    updatedAt: "2026-11-26",
    requiresLegalReview: true,
    body: pt([
      ["h2", "Ποιοι είμαστε"],
      "Υπεύθυνοι επεξεργασίας για το couchgamers.gr είναι οι CouchGamersGR. Για οποιοδήποτε θέμα σχετικά με τα δεδομένα σας μπορείτε να επικοινωνήσετε στο couchgamersgr@gmail.com.",
      ["h2", "Ποια δεδομένα συλλέγουμε"],
      [
        "ul",
        [
          "**Φόρμα επικοινωνίας:** όνομα, email, θέμα και το μήνυμά σας. Τα χρησιμοποιούμε αποκλειστικά για να σας απαντήσουμε.",
          "**Τεχνικά δεδομένα:** η διεύθυνση IP χρησιμοποιείται προσωρινά για την προστασία από spam και κατάχρηση (rate limiting) και δεν αποθηκεύεται μόνιμα από εμάς.",
          "**Analytics:** μόνο εφόσον δώσετε συγκατάθεση, χρησιμοποιούμε Google Analytics 4 για ανώνυμα στατιστικά επισκεψιμότητας.",
        ],
      ],
      ["h2", "Νομική βάση"],
      "Επεξεργαζόμαστε τα δεδομένα της φόρμας επικοινωνίας με βάση το έννομο συμφέρον μας να απαντήσουμε σε αιτήματα που μας στέλνετε, και τα δεδομένα analytics μόνο με τη συγκατάθεσή σας (άρθρο 6 ΓΚΠΔ).",
      ["h2", "Τρίτοι πάροχοι"],
      "Για τη λειτουργία του site χρησιμοποιούμε παρόχους όπως η Vercel (φιλοξενία), η Sanity (διαχείριση περιεχομένου), ο πάροχος αποστολής email της φόρμας και, προαιρετικά, το Cloudflare Turnstile (προστασία από spam). Το ενσωματωμένο περιεχόμενο από YouTube, Twitch, TikTok και Instagram φορτώνει μόνο όταν το ενεργοποιήσετε με κλικ, και τότε ισχύουν οι πολιτικές απορρήτου των αντίστοιχων πλατφορμών.",
      ["h2", "Διάρκεια διατήρησης"],
      "Τα μηνύματα της φόρμας διατηρούνται στο email μας για όσο χρειάζεται για την επικοινωνία και διαγράφονται όταν δεν είναι πλέον απαραίτητα.",
      ["h2", "Τα δικαιώματά σας"],
      "Έχετε δικαίωμα πρόσβασης, διόρθωσης, διαγραφής, περιορισμού, φορητότητας και εναντίωσης, καθώς και δικαίωμα καταγγελίας στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (www.dpa.gr).",
    ]),
  },
  {
    slug: "cookie-policy",
    title: "Πολιτική cookies",
    summary: "Ποια cookies και παρόμοιες τεχνολογίες χρησιμοποιεί το couchgamers.gr.",
    updatedAt: "2026-11-26",
    requiresLegalReview: true,
    body: pt([
      ["h2", "Απαραίτητα"],
      "Το site λειτουργεί χωρίς cookies για τους απλούς επισκέπτες. Η επιλογή σας για τα analytics αποθηκεύεται στον browser σας (localStorage) ώστε να μη σας ρωτάμε ξανά.",
      ["h2", "Analytics (με συγκατάθεση)"],
      "Αν ενεργοποιηθεί και αποδεχτείτε, το Google Analytics 4 τοποθετεί cookies (π.χ. _ga) για τη μέτρηση της επισκεψιμότητας. Μπορείτε να αλλάξετε την επιλογή σας οποιαδήποτε στιγμή από τον σύνδεσμο «Ρυθμίσεις cookies» στο κάτω μέρος της σελίδας.",
      ["h2", "Ενσωματωμένο περιεχόμενο"],
      "Τα videos και ο Twitch player φορτώνουν μόνο όταν πατήσετε για αναπαραγωγή. Από εκείνη τη στιγμή οι πλατφόρμες (YouTube μέσω youtube-nocookie.com, Twitch, TikTok, Instagram) μπορεί να τοποθετήσουν δικά τους cookies.",
      ["h2", "Προστασία από spam"],
      "Αν είναι ενεργό το Cloudflare Turnstile στη φόρμα επικοινωνίας, το Cloudflare μπορεί να επεξεργαστεί τεχνικά δεδομένα για να επιβεβαιώσει ότι δεν είστε bot.",
    ]),
  },
  {
    slug: "terms",
    title: "Όροι χρήσης",
    summary: "Οι όροι με τους οποίους μπορείτε να χρησιμοποιείτε το couchgamers.gr.",
    updatedAt: "2026-11-26",
    requiresLegalReview: true,
    body: pt([
      ["h2", "Πνευματική ιδιοκτησία"],
      "Τα κείμενα, τα videos, τα λογότυπα και το υπόλοιπο πρωτότυπο περιεχόμενο του site ανήκουν στους CouchGamersGR. Τα ονόματα, τα λογότυπα και οι εικόνες παιχνιδιών ανήκουν στους αντίστοιχους δικαιούχους και χρησιμοποιούνται για σκοπούς σχολιασμού και κριτικής.",
      ["h2", "Απόψεις και κριτικές"],
      "Τα reviews και τα άρθρα γνώμης εκφράζουν την προσωπική άποψη των συντακτών. Οι χορηγούμενες συνεργασίες επισημαίνονται πάντα με σαφήνεια.",
      ["h2", "Σύνδεσμοι προς τρίτους"],
      "Το site περιέχει συνδέσμους και ενσωματώσεις από πλατφόρμες τρίτων. Δεν ευθυνόμαστε για το περιεχόμενο ή τις πολιτικές τους.",
      ["h2", "Αλλαγές"],
      "Μπορεί να ενημερώνουμε τους όρους. Η ημερομηνία τελευταίας ενημέρωσης εμφανίζεται στην κορυφή της σελίδας.",
    ]),
  },
];
