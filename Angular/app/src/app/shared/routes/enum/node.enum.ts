export enum AppNode {
  AUTHENTICATED = 'dashboard',
  PUBLIC = 'account',
  REDIRECT_TO_PUBLIC = AppNode.PUBLIC,
  REDIRECT_TO_AUTHENTICATED = AppNode.AUTHENTICATED,
  SIGN_IN = 'signin',
  CATALOGUE = 'catalogue',
  COFFRETS = 'coffrets',
  A_PARAITRE = 'a-paraitre',
  CONTACT = 'contact',
  CGV = 'cgv',
  FALL_BACK = '**'
}
