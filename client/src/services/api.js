const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL || '/api'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function parseResponse(response) {
  const contentType =
    response.headers.get('content-type') || '';

  if (response.status === 204) {
    return null;
  }

  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();

  return text
    ? {
      message: text,
    }
    : null;
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});

  headers.set('Accept', 'application/json');

  const isFormData = options.body instanceof FormData;

  if (
    options.body &&
    !isFormData &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      headers,
      credentials: 'include',
    }
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      data?.message ||
      `Yêu cầu thất bại (${response.status})`,
      response.status,
      data
    );
  }

  return data;
}

function jsonBody(data) {
  return JSON.stringify(data);
}

export const authApi = {
  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: jsonBody(credentials),
    });
  },

  logout() {
    return request('/auth/logout', {
      method: 'POST',
    });
  },
};

export const employeeApi = {
  async list() {
    const data = await request('/employees');

    return Array.isArray(data)
      ? data
      : data?.employees || [];
  },

  async getById(employeeId) {
    const data = await request(
      `/employees/${employeeId}`
    );

    return data?.employee || data;
  },

  create(employee) {
    return request('/employees', {
      method: 'POST',
      body: jsonBody(employee),
    });
  },

  update(employeeId, employee) {
    return request(
      `/employees/${employeeId}`,
      {
        method: 'PUT',
        body: jsonBody(employee),
      }
    );
  },

  remove(employeeId) {
    return request(
      `/employees/${employeeId}`,
      {
        method: 'DELETE',
      }
    );
  },
};

export const profileApi = {
  async get() {
    const data = await request('/profile');

    return {
      user: data?.user || null,
      contacts: data?.contacts || [],
    };
  },

  update(payload) {
    return request('/profile', {
      method: 'PUT',
      body: jsonBody(payload),
    });
  },

  uploadAvatar(file) {
    const formData = new FormData();

    formData.append('avatar', file);

    return request('/profile/avatar', {
      method: 'POST',
      body: formData,
    });
  },

  changePassword(payload) {
    return request(
      '/profile/change-password',
      {
        method: 'POST',
        body: jsonBody(payload),
      }
    );
  },
};


// Department, payroll
export const departmentApi = {
  async list() {
    const data = await request('/departments');

    return Array.isArray(data)
      ? data
      : data?.departments || [];
  },

  async employees(id) {
    const data = await request(`/departments/${id}/employees`);

    return Array.isArray(data)
      ? data
      : data?.employees || [];
  },

  create(department) {
    return request('/departments', {
      method: 'POST',
      body: jsonBody(department),
    });
  },

  update(id, department) {
    return request(`/departments/${id}`, {
      method: 'PUT',
      body: jsonBody(department),
    });
  },

  remove(id) {
    return request(`/departments/${id}`, {
      method: 'DELETE',
    });
  },
};


export const payrollApi = {
  async list() {
    const data = await request('/payroll');

    return Array.isArray(data)
      ? data
      : data?.payrollRecords || [];
  },

  create(record) {
    return request('/payroll', {
      method: 'POST',
      body: jsonBody(record),
    });
  },
};