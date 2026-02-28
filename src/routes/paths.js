// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
  BLOG: '/blog',
  PROJECT: '/project',
};

// ----------------------------------------------------------------------

export const paths = {
  // AUTH
  auth: {
    signIn: `${ROOTS.AUTH}/sign-in`,
    resetPassword: `${ROOTS.AUTH}/reset-password`,
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
  },
  blog: {
    list: `${ROOTS.BLOG}/list`,
    new: `${ROOTS.BLOG}/new`,
    edit: (id) => `${ROOTS.BLOG}/${id}/edit`,
  },
  project: {
    list: `${ROOTS.PROJECT}/list`,
    new: `${ROOTS.PROJECT}/new`,
    edit: (id) => `${ROOTS.PROJECT}/${id}/edit`,
  }
};
