export const MAX_RETRY = 3;

export const LogEvents = {
  auth: {
    getClaims:     'auth.get_claims',
    loginSuccess:  'auth.login.success',
    loginFailed:   'auth.login.failed',
    logout:        'auth.logout',
  },
  notes: {
    fetch:         'notes.fetch',
    create:        'notes.create',
    update:        'notes.update',
    delete:        'notes.delete',
  },
} as const;
