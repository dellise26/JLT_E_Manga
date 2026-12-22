import { ApiCodeResponse, ApiException } from '@common/api';

export class ArticleNotFoundException extends ApiException {
  constructor() {
    super(ApiCodeResponse.ARTICLE_NOT_FOUND, 404);
  }
}

export class ArticleListException extends ApiException {
  constructor() {
    super(ApiCodeResponse.ARTICLE_LIST_ERROR, 500);
  }
}
