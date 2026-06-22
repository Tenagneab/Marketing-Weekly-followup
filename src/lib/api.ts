import { User, UserFile } from "../types";

let activeToken = localStorage.getItem("active_authorized_token") || "";

// Standalone generic response parser to prevent any TS compilation errors
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "An error occurred";
    try {
      const errorData = await response.json();
      message = errorData.error || message;
    } catch (e) {
      // ignore
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export const api = {
  setToken(token: string) {
    activeToken = token;
    if (token) {
      localStorage.setItem("active_authorized_token", token);
    } else {
      localStorage.removeItem("active_authorized_token");
    }
  },

  getToken() {
    return activeToken;
  },

  getHeaders() {
    return {
      "Content-Type": "application/json",
      ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
    };
  },

  async register(payload: any): Promise<{ token: string; user: User }> {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await handleResponse<{ token: string; user: User }>(res);
    this.setToken(data.token);
    return data;
  },

  async login(payload: any): Promise<{ token: string; user: User }> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await handleResponse<{ token: string; user: User }>(res);
    this.setToken(data.token);
    return data;
  },

  async getMe(): Promise<{ user: User }> {
    const res = await fetch("/api/auth/me", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      },
    });
    if (!res.ok) {
      this.setToken(""); // clear token if expired/invalid
      throw new Error("Session expired.");
    }
    return handleResponse<{ user: User }>(res);
  },

  async logout(): Promise<void> {
    try {
      if (activeToken) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
          },
        });
      }
    } catch (e) {
      // ignore network errors on logout
    } finally {
      this.setToken("");
    }
  },

  async getFiles(): Promise<{ files: UserFile[] }> {
    const res = await fetch("/api/files", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      },
    });
    return handleResponse<{ files: UserFile[] }>(res);
  },

  async uploadFile(file: File): Promise<{ file: UserFile }> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/files/upload", {
      method: "POST",
      headers: {
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        // Let browser set the boundary for multipart/form-data
      },
      body: formData,
    });
    return handleResponse<{ file: UserFile }>(res);
  },

  async deleteFile(id: string): Promise<void> {
    const res = await fetch(`/api/files/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      },
    });
    await handleResponse<any>(res);
  },

  async downloadFileBlob(id: string): Promise<Blob> {
    const res = await fetch(`/api/files/download/${id}`, {
      method: "GET",
      headers: {
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      },
    });
    if (!res.ok) {
      throw new Error("Failed to download file. Please check permissions.");
    }
    return res.blob();
  },

  async getFileObjectUrl(id: string): Promise<string> {
    const blob = await fetch(`/api/files/${id}`, {
      method: "GET",
      headers: {
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      },
    }).then((r) => {
      if (!r.ok) throw new Error("File unauthorized.");
      return r.blob();
    });
    return URL.createObjectURL(blob);
  },

  async clearSupervisors(): Promise<void> {
    const res = await fetch("/api/auth/clear-supervisors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    await handleResponse<any>(res);
  },

  async checkSupervisor(): Promise<{ hasSupervisor: boolean }> {
    const res = await fetch("/api/auth/check-supervisor", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    return handleResponse<{ hasSupervisor: boolean }>(res);
  },
};
