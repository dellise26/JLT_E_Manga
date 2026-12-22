import { ApiCodeResponse, ApiException } from '@common/api';

export class PanierQuantiteInvalideException extends ApiException {
  constructor() {
    super(ApiCodeResponse.PANIER_QUANTITE_INVALIDE, 400);
  }
}

export class PanierArticleIndisponibleException extends ApiException {
  constructor() {
    super(ApiCodeResponse.PANIER_ARTICLE_INDISPONIBLE, 409);
  }
}

export class PanierPrecommandeLimiteException extends ApiException {
  constructor() {
    super(ApiCodeResponse.PANIER_PRECOMMANDE_LIMITE, 400);
  }
}

export class PanierVideException extends ApiException {
  constructor() {
    super(ApiCodeResponse.PANIER_VIDE, 400);
  }
}
