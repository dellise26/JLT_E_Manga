import { AppNode } from './node.enum';

export enum AppRoutes {
  HOME = '/',
  PUBLIC = `/${AppNode.PUBLIC}`,
  CATALOGUE = `/${AppNode.CATALOGUE}`,
  PANIER = `/${AppNode.PANIER}`,
  COFFRETS = `/${AppNode.COFFRETS}`,
  A_PARAITRE = `/${AppNode.A_PARAITRE}`,
  CONTACT = `/${AppNode.CONTACT}`,
  CGV = `/${AppNode.CGV}`,
  CONFIDENTIALITE = `/${AppNode.CONFIDENTIALITE}`,
  MENTIONS_LEGALES = `/${AppNode.MENTIONS_LEGALES}`,
  AUTHENTICATED = `/${AppNode.AUTHENTICATED}`,
}
