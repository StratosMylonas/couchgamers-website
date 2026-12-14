/** Greek UI strings: header, footer, consent and shared components. Page copy lives with each page view. */
export const el = {
  meta: {
    title: "CouchGamersGR — Gaming, ψυχαγωγία & gaming culture",
    description:
      "Οι CouchGamers είναι ελληνικό gaming creator duo: videos, livestreams στο Twitch, reviews και άρθρα για την ιστορία και τη βιομηχανία του gaming.",
    rss: "CouchGamersGR — Άρθρα & Reviews",
  },
  a11y: {
    skipToContent: "Μετάβαση στο περιεχόμενο",
    newTab: "(ανοίγει σε νέα καρτέλα)",
    logoHome: "CouchGamersGR — Αρχική",
  },
  nav: {
    main: [
      { href: "/articles", label: "Άρθρα" },
      { href: "/reviews", label: "Reviews" },
      { href: "/videos", label: "Videos" },
      { href: "/live", label: "Live" },
      { href: "/about", label: "Η ομάδα" },
      { href: "/partnerships", label: "Συνεργασίες" },
    ],
    home: { href: "/", label: "Αρχική" },
    contact: { href: "/contact", label: "Επικοινωνία" },
    partnerships: { href: "/partnerships", label: "Συνεργασίες" },
    mainLabel: "Κύρια πλοήγηση",
    mobileLabel: "Κύρια πλοήγηση (κινητό)",
    openMenu: "Άνοιγμα μενού",
    closeMenu: "Κλείσιμο μενού",
    menuDialog: "Μενού πλοήγησης",
    menu: "Μενού",
  },
  header: {
    liveNow: (title: string) => `Live τώρα στο Twitch: ${title}`,
    streams: "Livestreams στο Twitch",
  },
  language: {
    label: "Γλώσσα",
    switchTo: "Read in English",
  },
  footer: {
    discordTitle: "Έλα στο Discord μας",
    discordText: "Κουβέντα για games, ειδοποιήσεις για streams και η κοινότητα των CouchGamers.",
    discordCta: "Μπες στον server",
    columns: [
      {
        title: "Περιεχόμενο",
        links: [
          { href: "/articles", label: "Άρθρα" },
          { href: "/reviews", label: "Reviews" },
          { href: "/videos", label: "Videos" },
          { href: "/live", label: "Livestreams" },
        ],
      },
      {
        title: "CouchGamers",
        links: [
          { href: "/about", label: "Ποιοι είμαστε" },
          { href: "/partnerships", label: "Συνεργασίες" },
          { href: "/contact", label: "Επικοινωνία" },
          { href: "/feed.xml", label: "RSS" },
        ],
      },
      {
        title: "Νομικά",
        links: [
          { href: "/privacy-policy", label: "Πολιτική απορρήτου" },
          { href: "/cookie-policy", label: "Πολιτική cookies" },
          { href: "/terms", label: "Όροι χρήσης" },
        ],
      },
    ],
    rights: "Με επιφύλαξη παντός δικαιώματος.",
  },
  consent: {
    region: "Ρυθμίσεις cookies",
    title: "Cookies & στατιστικά",
    text: "Θέλεις να μας βοηθήσεις να καταλάβουμε τι διαβάζεται περισσότερο; Με τη συγκατάθεσή σου χρησιμοποιούμε το Google Analytics για ανώνυμα στατιστικά. Χωρίς αυτήν, δεν φορτώνεται κανένα tracking script.",
    more: "Περισσότερα",
    moreHref: "/cookie-policy",
    accept: "Αποδοχή",
    reject: "Απόρριψη",
    settings: "Ρυθμίσεις cookies",
  },
  share: {
    label: "Κοινοποίηση",
    on: "Κοινοποίηση στο {network} (νέα καρτέλα)",
    copy: "Αντιγραφή συνδέσμου",
    copyPrompt: "Αντιγραφή συνδέσμου:",
    copied: "Ο σύνδεσμος αντιγράφηκε",
  },
  common: {
    breadcrumbHome: "Αρχική",
    seeAll: "Δες όλα",
    sampleNoticeTitle: "Περιεχόμενο δείγματος",
    sampleNotice: (kind: "article" | "review") =>
      `Αυτό το ${kind === "review" ? "review" : "άρθρο"} είναι δείγμα που δημιουργήθηκε για την παρουσίαση του site και μπορεί να αντικατασταθεί ή να διαγραφεί από το Sanity Studio.`,
    by: "Από",
    updated: "Ενημέρωση",
    readingTime: (minutes: number) => `${minutes} λεπτ${minutes === 1 ? "ό" : "ά"} ανάγνωσης`,
    author: "Συντάκτης",
    aboutAuthors: "Για τους συντάκτες",
    review: "Review",
    featuredReview: "Προτεινόμενο review",
    lastUpdated: "Τελευταία ενημέρωση",
  },
  score: {
    aria: (score: string, max: number) => `Βαθμολογία ${score} στα ${max}`,
    outOf: (max: number) => `στα ${max}`,
    pending: "Σε αξιολόγηση",
    illustrative: "Ενδεικτική",
    legacy: "Βαθμολογία πριν το CouchGamers Review Framework",
    sampleValues: "Ενδεικτικές τιμές δείγματος",
    weighted: "Σταθμισμένος μέσος όρος 6 κατηγοριών",
    breakdown: "Ανάλυση βαθμολογίας",
    weightsAria: "Βάρη κατηγοριών",
    weightsTitle: "Πόσο μετράει κάθε κατηγορία",
    breakdownNote: "Σταθμισμένος μέσος όρος, στρογγυλοποιημένος στο 0,5· οι κατηγορίες N/A δεν μετράνε.",
    howWeScore: "Πώς βαθμολογούμε",
  },
  legal: {
    draft: "Το κείμενο αυτό είναι προσχέδιο και βρίσκεται υπό νομικό έλεγχο. Για οποιαδήποτε απορία επικοινώνησε μαζί μας.",
  },
};

export type Dictionary = typeof el;
