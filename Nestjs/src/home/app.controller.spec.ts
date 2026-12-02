import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns the service status', () => {
    expect(new AppController().getHealth()).toEqual({ status: 'ok' });
  });
});
