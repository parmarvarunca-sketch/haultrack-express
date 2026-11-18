import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "fr";
const en = {
  home: "Home", book: "Book", history: "History", account: "Account", dispatch: "Dispatch",
  hello: "Good morning", active: "Active shipments", scheduled: "Scheduled pickups",
  newLoad: "Request a new load", getQuote: "Get a quote", eta: "ETA", live: "Live",
  confirmed: "Confirmed", toPickup: "En route to pickup", loaded: "Loaded", inTransit: "In transit", delivered: "Delivered",
  delay: "Delay", shareLink: "Share tracking link", copied: "Link copied!", trackTitle: "Shipment tracking",
  readOnly: "Read-only tracking shared by the shipper", notFound: "Tracking link not found",
  truck: "Truck", driver: "Driver", lastUpdate: "Updated",
  bookTitle: "Book a load", bookSub: "Your request lands in our dispatch queue for quick approval.",
  booking: "Booking", quote: "Quote only", origin: "Pickup address", destination: "Drop-off address",
  date: "Date", windowFrom: "Window from", windowTo: "Window to", freightType: "Freight type",
  weight: "Weight (lbs)", dockNotes: "Special dock notes", useSaved: "Use a saved facility",
  submit: "Submit request", sent: "Request sent to dispatch! You'll be notified once approved.",
  dry: "Dry van", reefer: "Refrigerated", flatbed: "Flatbed", ltl: "LTL / pallets",
  historyTitle: "POD & invoice vault", pod: "POD", bol: "Signed BOL", invoice: "Invoice",
  facilities: "Saved docks & facilities", addFacility: "Add facility", name: "Name", address: "Address",
  dockHours: "Dock hours", gateCode: "Gate code", forklift: "Forklift available", yes: "Yes", no: "No",
  save: "Save", required: "Please fill the required fields",
  alerts: "Automatic alerts", arrivedPickup: "Driver arrives at pickup", departed: "Driver departs pickup",
  majorDelay: "Major delay (traffic, bridges)", completed: "Delivery completed", sms: "SMS", email: "Email",
  language: "Language", langNote: "Screens, alerts and PDFs use this language.",
  queue: "Dispatch queue", pending: "Pending", approved: "Approved", approve: "Approve", noRequests: "No requests yet.",
} as const;
export type Key = keyof typeof en;
const fr: Record<Key, string> = {
  home: "Accueil", book: "Réserver", history: "Documents", account: "Compte", dispatch: "Répartition",
  hello: "Bonjour", active: "Expéditions actives", scheduled: "Cueillettes prévues",
  newLoad: "Demander un chargement", getQuote: "Obtenir un prix", eta: "Arrivée", live: "En direct",
  confirmed: "Confirmé", toPickup: "En route vers la cueillette", loaded: "Chargé", inTransit: "En transit", delivered: "Livré",
  delay: "Retard", shareLink: "Partager le suivi", copied: "Lien copié!", trackTitle: "Suivi d'expédition",
  readOnly: "Suivi en lecture seule partagé par l'expéditeur", notFound: "Lien de suivi introuvable",
  truck: "Camion", driver: "Chauffeur", lastUpdate: "Mis à jour",
  bookTitle: "Réserver un chargement", bookSub: "Votre demande arrive dans notre file de répartition pour approbation rapide.",
  booking: "Réservation", quote: "Soumission", origin: "Adresse de cueillette", destination: "Adresse de livraison",
  date: "Date", windowFrom: "Plage de", windowTo: "Plage à", freightType: "Type de marchandise",
  weight: "Poids (lb)", dockNotes: "Notes spéciales pour le quai", useSaved: "Utiliser un site enregistré",
  submit: "Envoyer la demande", sent: "Demande envoyée à la répartition! Vous serez avisé dès l'approbation.",
  dry: "Fourgon sec", reefer: "Réfrigéré", flatbed: "Plateau", ltl: "Groupage / palettes",
  historyTitle: "Coffre POD et factures", pod: "POD", bol: "Connaissement signé", invoice: "Facture",
  facilities: "Quais et sites enregistrés", addFacility: "Ajouter un site", name: "Nom", address: "Adresse",
  dockHours: "Heures du quai", gateCode: "Code de la barrière", forklift: "Chariot élévateur disponible", yes: "Oui", no: "Non",
  save: "Enregistrer", required: "Veuillez remplir les champs requis",
  alerts: "Alertes automatiques", arrivedPickup: "Chauffeur arrivé à la cueillette", departed: "Chauffeur parti de la cueillette",
  majorDelay: "Retard majeur (trafic, ponts)", completed: "Livraison complétée", sms: "Texto", email: "Courriel",
  language: "Langue", langNote: "Les écrans, alertes et PDF utilisent cette langue.",
  queue: "File de répartition", pending: "En attente", approved: "Approuvé", approve: "Approuver", noRequests: "Aucune demande.",
};
const dict = { en, fr };

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({
  lang: "en", setLang: () => {}, t: (k) => en[k],
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const s = localStorage.getItem("lang");
    if (s === "fr" || s === "en") setLangState(s);
  }, []);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("lang", l); };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[lang][k] }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
export const translate = (lang: Lang, k: Key) => dict[lang][k];
