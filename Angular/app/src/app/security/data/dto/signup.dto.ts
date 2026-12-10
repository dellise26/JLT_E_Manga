export interface SignUpDto {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  adresse?: string;
  code_postal?: string;
  ville?: string;
}
