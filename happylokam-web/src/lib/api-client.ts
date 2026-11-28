export function getStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  const keys = ['token', 'admin_token', 'accessToken'];
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      for (const key of keys) {
        const raw = storage.getItem(key)?.trim();
        if (raw && raw !== 'null' && raw !== 'undefined') {
          const clean = raw.replace(/^Bearer\s+/i, '').trim();
          if (clean && clean !== 'null' && clean !== 'undefined') {
            return clean;
          }
        }
      }
    } catch {
      // Storage may be restricted
    }
  }
  return null;
}

const getBaseUrl = (): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  return 'https://happylokam.com';
};

interface RequestOptions extends RequestInit {
  data?: any;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { data, headers, ...customConfig } = options;

  const config: RequestInit = {
    ...customConfig,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    credentials: 'include', // Needed for HttpOnly cookies
  };

  // Add stored token if available (Fixes localhost cross-port cookie drop)
  if (typeof window !== 'undefined') {
    const token = getStoredAuthToken();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`
      };
    }
  }

  if (data) {
    config.body = JSON.stringify(data);
  }

  const baseUrl = getBaseUrl();
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let fullUrl: string;
  if (baseUrl.endsWith('/api/v1')) {
    if (normalizedEndpoint.startsWith('/api/v1')) {
      fullUrl = `${baseUrl.replace(/\/api\/v1$/, '')}${normalizedEndpoint}`;
    } else {
      fullUrl = `${baseUrl}${normalizedEndpoint}`;
    }
  } else {
    if (normalizedEndpoint.startsWith('/api/v1')) {
      fullUrl = `${baseUrl}${normalizedEndpoint}`;
    } else {
      fullUrl = `${baseUrl}/api/v1${normalizedEndpoint}`;
    }
  }

  const response = await fetch(fullUrl, config);

  let responseData;
  try {
    responseData = await response.json();
  } catch (error) {
    responseData = null;
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      const lowerUrl = fullUrl.toLowerCase();
      if (lowerUrl.includes('/auth/me') || lowerUrl.includes('/auth/refresh')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    const error = new Error(responseData?.error || responseData?.message || 'An error occurred while fetching the data.');
    (error as any).status = response.status;
    (error as any).data = responseData;
    throw error;
  }

  return responseData;
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) => request<T>(endpoint, { ...options, method: 'GET' }),
  post: <T>(endpoint: string, data: any, options?: RequestOptions) => request<T>(endpoint, { ...options, method: 'POST', data }),
  put: <T>(endpoint: string, data: any, options?: RequestOptions) => request<T>(endpoint, { ...options, method: 'PUT', data }),
  patch: <T>(endpoint: string, data?: any, options?: RequestOptions) => request<T>(endpoint, { ...options, method: 'PATCH', data }),
  delete: <T>(endpoint: string, options?: RequestOptions) => request<T>(endpoint, { ...options, method: 'DELETE' }),
};
