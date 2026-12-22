export interface SignUpDto {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  conditions: boolean;
  adresse?: string;
  code_postal?: string;
  ville?: string;
}
