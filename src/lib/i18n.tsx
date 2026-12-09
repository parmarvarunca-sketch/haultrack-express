import { supabase } from "@/integrations/supabase/client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "fr";
const en = {
  asCustomer: "Customer", asEmployee: "Employee", employeeSub: "Staff sign-in for dispatch. Accounts are created by the office.", notEmployee: "This account doesn't have employee access.",
  signIn: "Sign in", createAccount: "Create account", authSub: "Customer portal for bookings, tracking and documents.",
  withGoogle: "Continue with Google", withLovable: "Continue with Lovable", or: "or", password: "Password (8+ characters)",
  company: "Company name", contactName: "Contact name", noAccount: "New customer? Create an account", haveAccount: "Already have an account? Sign in",
  checkEmail: "Check your email to confirm your account.", authInvalid: "Enter a valid email and a password of at least 8 characters.",
  signOut: "Sign out", profile: "Company profile", phoneNum: "Phone", saved: "Saved!", notDispatcher: "Only dispatchers can see this page.",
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
  estimate: "Estimated price", estimateNote: "before GST/QST · final price confirmed by dispatch", estimating: "Calculating…", estimateHint: "Enter pickup and drop-off to see an estimate.", estimateFail: "The map service is unavailable. Please try again shortly.",
  estimatePickupFail: "Pickup address not found. Enter the building number, street and city.",
  estimateDropoffFail: "Drop-off address not found. Enter the building number, street and city.",
} as const;
export type Key = keyof typeof en;
const fr: Record<Key, string> = {
  asCustomer: "Client", asEmployee: "Employé", employeeSub: "Connexion du personnel pour la répartition. Les comptes sont créés par le bureau.", notEmployee: "Ce compte n'a pas d'accès employé.",
  signIn: "Se connecter", createAccount: "Créer un compte", authSub: "Portail client pour réservations, suivi et documents.",
  withGoogle: "Continuer avec Google", withLovable: "Continuer avec Lovable", or: "ou", password: "Mot de passe (8 caractères et +)",
  company: "Nom de l'entreprise", contactName: "Personne-ressource", noAccount: "Nouveau client? Créer un compte", haveAccount: "Déjà un compte? Se connecter",
  checkEmail: "Vérifiez vos courriels pour confirmer votre compte.", authInvalid: "Entrez un courriel valide et un mot de passe d'au moins 8 caractères.",
  signOut: "Se déconnecter", profile: "Profil de l'entreprise", phoneNum: "Téléphone", saved: "Enregistré!", notDispatcher: "Seuls les répartiteurs peuvent voir cette page.",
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
  estimate: "Prix estimé", estimateNote: "avant TPS/TVQ · prix final confirmé par la répartition", estimating: "Calcul…", estimateHint: "Entrez la cueillette et la livraison pour voir une estimation.", estimateFail: "Le service de cartographie est indisponible. Réessayez dans un instant.",
  estimatePickupFail: "Adresse de cueillette introuvable. Entrez le numéro, la rue et la ville.",
  estimateDropoffFail: "Adresse de livraison introuvable. Entrez le numéro, la rue et la ville.",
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
    const load = async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("profiles").select("language").eq("id", u.user.id).maybeSingle();
      if (data?.language === "fr" || data?.language === "en") { setLangState(data.language); localStorage.setItem("lang", data.language); }
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN") load(); });
    return () => sub.subscription.unsubscribe();
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l); localStorage.setItem("lang", l);
    supabase.auth.getUser().then(({ data }) => { if (data.user) supabase.from("profiles").update({ language: l }).eq("id", data.user.id).then(() => {}); });
  };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[lang][k] }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
export const translate = (lang: Lang, k: Key) => dict[lang][k];
