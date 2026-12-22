import { ApiCodeResponse, ApiException } from '@common/api';

export class NoTokenFoundedException extends ApiException {
    constructor() {
        super(ApiCodeResponse.NO_TOKEN_FOUNDED, 401);
    }
}
export class UserNotFoundException extends ApiException {
    constructor() {
        super(ApiCodeResponse.USER_NOT_FOUND, 200);
    }
}

export class TokenExpiredException extends ApiException {
    constructor() {
        super(ApiCodeResponse.TOKEN_EXPIRED, 401);
    }
}

export class SignupException extends ApiException {
    constructor() {
        super(ApiCodeResponse.SIGNUP_ERROR, 200);
    }
}

export class CredentialDeleteException extends ApiException {
    constructor() {
        super(ApiCodeResponse.CREDENTIAL_DELETE_ERROR, 200);
    }
}

export class UserAlreadyExistException extends ApiException {
    constructor() {
        super(ApiCodeResponse.USER_ALREADY_EXIST, 200);
    }
}

export class TokenGenerationException extends ApiException {
    constructor() {
        super(ApiCodeResponse.TOKEN_GEN_ERROR, 500);
    }
}

export class InvalidPasswordException extends ApiException {
    constructor() {
        super(ApiCodeResponse.INVALID_PASSWORD, 200);
    }
}

export class GoogleAuthNotConfiguredException extends ApiException {
    constructor() {
        super(ApiCodeResponse.GOOGLE_AUTH_NOT_CONFIGURED, 503);
    }
}

export class GoogleAuthInvalidException extends ApiException {
    constructor() {
        super(ApiCodeResponse.GOOGLE_AUTH_INVALID, 401);
    }
}

export class GoogleAccountConflictException extends ApiException {
    constructor() {
        super(ApiCodeResponse.GOOGLE_ACCOUNT_CONFLICT, 409);
    }
}

export class AccountDisabledException extends ApiException {
    constructor() {
        super(ApiCodeResponse.ACCOUNT_DISABLED, 403);
    }
}