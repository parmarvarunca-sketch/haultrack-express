import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Lang = "en" | "fr";
const dict = {
  en: {
    home: "Home", book: "Book", history: "History", account: "Account",
    hello: "Good morning", active: "Active shipments", scheduled: "Scheduled pickups",
    newLoad: "Request a new load", getQuote: "Get a quote", inTransit: "In transit",
    pickup: "Pickup", delivery: "Delivery", eta: "ETA",
    bookTitle: "Book a load", bookSub: "Submit a pickup/delivery job or ask for a rate.",
    requestType: "Request type", booking: "Booking", quote: "Quote only",
    origin: "Pickup address", destination: "Delivery address", date: "Pickup date",
    freight: "Freight description", weight: "Weight (lbs)", pallets: "Pallets",
    notes: "Notes", submit: "Submit request", sent: "Request sent! We'll contact you shortly.",
    historyTitle: "Shipment history & docs", delivered: "Delivered",
    locations: "Saved locations", prefs: "Contact preferences", language: "Language",
    email: "Email", sms: "SMS", phone: "Phone call", addLocation: "Add location",
    name: "Name", address: "Address", save: "Save", required: "Required field",
  },
  fr: {
    home: "Accueil", book: "Réserver", history: "Historique", account: "Compte",
    hello: "Bonjour", active: "Expéditions actives", scheduled: "Cueillettes prévues",
    newLoad: "Demander un chargement", getQuote: "Obtenir un prix", inTransit: "En transit",
    pickup: "Cueillette", delivery: "Livraison", eta: "Arrivée",
    bookTitle: "Réserver un chargement", bookSub: "Soumettez une cueillette/livraison ou demandez un tarif.",
    requestType: "Type de demande", booking: "Réservation", quote: "Soumission",
    origin: "Adresse de cueillette", destination: "Adresse de livraison", date: "Date de cueillette",
    freight: "Description de la marchandise", weight: "Poids (lb)", pallets: "Palettes",
    notes: "Notes", submit: "Envoyer la demande", sent: "Demande envoyée! Nous vous contacterons sous peu.",
    historyTitle: "Historique et documents", delivered: "Livré",
    locations: "Adresses enregistrées", prefs: "Préférences de contact", language: "Langue",
    email: "Courriel", sms: "Texto", phone: "Appel", addLocation: "Ajouter une adresse",
    name: "Nom", address: "Adresse", save: "Enregistrer", required: "Champ requis",
  },
} as const;
export type Key = keyof typeof dict.en;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({
  lang: "en", setLang: () => {}, t: (k) => dict.en[k],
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
