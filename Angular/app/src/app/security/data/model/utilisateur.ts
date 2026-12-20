export interface Utilisateur {
  id_utilisateur: string;
  nom: string;
  prenom: string;
  email: string;
  role: 'client' | 'administrateur';
  adresse: string | null;
  code_postal: string | null;
  ville: string | null;
  actif: boolean;
  date_inscription: string;
  hasPassword?: boolean;
  hasGoogleAccount?: boolean;
}
