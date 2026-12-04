import { SITE } from "@/lib/site";

/** TailorX product page (/tailorx) and its privacy policy (/tailorx/privacy). Change the app's details here. */
export const TX = {
  name: "TailorX",
  fullName: "TailorX Management",
  path: "/tailorx",
  /** the public address: links, canonical URLs and the Play Console all use this (nexvorasolutions.tech/tailorx redirects here) */
  url: "https://tailorx.nexvorasolutions.tech",
  /** Google Play / App Store links. While empty, the download buttons download the APK instead. */
  playStoreUrl: "",
  appStoreUrl: "",
  /** the Android APK for direct install, kept on Google Drive (shared: anyone with the link) */
  apkUrl: "https://drive.google.com/file/d/19FcZf6hgSoc1UyYrkhTCRIJV_Zhl80dW/view?usp=sharing",
  /** the packages page of the TailorX web app (the price cards' buttons open it) */
  plansUrl: "https://app.tailorx.nexvorasolutions.tech/plans",
  /** the web app (same account and data as the phone app) */
  webAppUrl: "https://app.tailorx.nexvorasolutions.tech/login",
  whatsapp: `${SITE.whatsapp}?text=${encodeURIComponent("Hi, I want to use the TailorX app for my tailor shop.")}`,
  email: "hussainmujahid3@gmail.com",
  colors: {
    primary: "#0E6B5A",
    primaryLight: "#2A9D86",
    mint: "#6FD8C0",
    hero: "#11332B",
    paper: "#F4F1EA",
    paperDeep: "#ECE7DA",
    ink: "#16130E",
    inkSoft: "#5C564A",
    muted: "#948C7C",
    border: "#E2DCCD",
    gold: "#C9962B",
  },
  privacyUpdated: "3 December 2026",
} as const;

/** Where "Get the app" points: the Google Play link from Dashboard > SEO when set, otherwise the Android APK. */
export const txDownloadUrl = (playStore?: string) => playStore?.trim() || TX.playStoreUrl || TX.apkUrl || TX.whatsapp;

/* ── structured data (JSON-LD) shared by the TailorX pages ── */
export const TX_ORG_ID = `${SITE.url}/#organization`;
/** The company behind TailorX (Nexvora Solutions), with the support contact. */
export const txOrganization = () => ({
  "@type": "Organization",
  "@id": TX_ORG_ID,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/images/nexvora-logo-transparent.png`,
  email: TX.email,
  telephone: SITE.phone,
  address: { "@type": "PostalAddress", addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.countryCode },
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: TX.email, telephone: SITE.phone, url: `${TX.url}/support`, areaServed: "PK", availableLanguage: ["English", "Urdu"] },
});
/** Home > … trail for search results. items: [name, absolute url] */
export const txBreadcrumb = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["TailorX", `${TX.url}/`] as [string, string], ...items].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

/** Same text as the app's Privacy screen (tailor-management: src/constants/helpContent.ts). "#" lines are headings. */
export const TX_PRIVACY = `# What we store
Shop details (shop name, owner name, phone, email, address), the password in encrypted (hashed) form, and the data you enter about your clients: names, phone numbers, family members, measurements, orders, payments and digital invoices.

# What stays only on your phone
Employee records (including CNIC pictures), their work and advances, and reference pictures attached to orders are kept on your phone only. They are never uploaded to our server.

# Why
Only to run the app for you: sign-in, saving and syncing your records, sending verification codes and package notifications, and verifying subscription payments.

# Email
We send verification codes and account notices by email. We do not send advertising emails.

# Sharing
We do not sell or rent your data, and the app has no ads or trackers. It is processed only by the services that run the app: Microsoft Azure (hosting, database and email) and the Expo notification service. PDFs are shared only when you choose to share them.

# Camera and photos
The app asks for the camera and photos only when you choose to attach a picture (for example a CNIC, a profile photo or a reference design). CNIC and order pictures stay on your phone; only your profile photo is saved on our server. Pictures are not used for anything else.

# Notifications
The app can show notifications about orders and your package. You can switch them off in your phone's settings.

# Security
All connections between the app and our server are encrypted (HTTPS / TLS). Your data is stored on Microsoft Azure, encrypted at rest. Passwords are stored hashed, so nobody can read them. Each shop can only see its own data, and sign-in is verified with a code sent to your email.

# How long
Your data is kept while your account is active. When you delete your account, your clients, measurements, orders, payments and invoices are erased from our server at once, and encrypted backups are cleared within 7 days. Records of package payments are kept for accounting, with your name, phone, email, address and payment screenshots removed.

# Deleting your account
In the app: Settings, then Delete my account. On the web: tailorx.nexvorasolutions.tech/delete-account (you confirm your email with a code).

# Your rights
You can view and correct your details in the app, delete your account at any time, and ask for a copy of your data through our support page.

# Children
The app is made for shop owners and their staff. It is not meant for children under 13, and we do not knowingly collect their data.

# Changes
If this policy changes we will show a notice in the app and update the date on this page.`;
