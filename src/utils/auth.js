export const setToken = (token) => {
  localStorage.setItem("token", token);
};

export const getToken = () => {
  const token = localStorage.getItem("token");
  if (!token || token === "undefined" || token === "null") {
    return null;
  }
  return token;
};

export const setUserRole = (role) => {
  if (role) {
    localStorage.setItem("userRole", role.toUpperCase());
  }
};

export const getUserRole = () => {
  return (localStorage.getItem("userRole") || "USER").toUpperCase();
};

export const isAdmin = () => {
  return isLoggedIn() && getUserRole() === "ADMIN";
};

export const setUserAccess = (access) => {
  if (access) {
    localStorage.setItem("userAccess", JSON.stringify(access));
  }
};

export const getUserAccess = () => {
  try {
    const raw = localStorage.getItem("userAccess");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const isLoggedIn = () => {
  return !!getToken();
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
  localStorage.removeItem("userAccess");
  localStorage.removeItem("userEmail");
};
