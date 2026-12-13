export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    PROFILE: "/auth/profile",
  },
  DASHBOARD: {
    SUMMARY: "/dashboard",
  },
  HOUSEKEEPING: {
    LIST: "/housekeeping",
    DETAIL: (id) => `/housekeeping/${id}`,
  },
  LICENSES: {
    LIST: "/licenses",
    DETAIL: (id) => `/licenses/${id}`,
  },
  SUPPLIES: {
    LIST: "/supplies",
    DETAIL: (id) => `/supplies/${id}`,
    STOCK: "/supplies/stock",
  },
  PURCHASING: {
    LIST: "/purchasing",
    DETAIL: (id) => `/purchasing/${id}`,
  },
  TRIPS: {
    LIST: "/trips",
    DETAIL: (id) => `/trips/${id}`,
  },
  SOPS: {
    LIST: "/sops",
    DETAIL: (id) => `/sops/${id}`,
  },
  USERS: {
    LIST: "/users",
    DETAIL: (id) => `/users/${id}`,
  },
  BUSINESS_UNITS: {
    LIST: "/business_units",
    DETAIL: (id) => `/business_units/${id}`,
  },
  OFFICE_BOYS: {
    LIST: "/office_boys",
    DETAIL: (id) => `/office_boys/${id}`,
  },
  VENDORS: {
    LIST: "/vendors",
    DETAIL: (id) => `/vendors/${id}`,
  },
  DEPARTMENTS: {
    LIST: "/departments",
    DETAIL: (id) => `/departments/${id}`,
  },
  TASKS: {
    LIST: "/tasks",
    DETAIL: (id) => `/tasks/${id}`,
  },
  ITEMS: {
    LIST: "/items",
    DETAIL: (id) => `/items/${id}`,
    BULK: "/items/bulk",
  },
};
