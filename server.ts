import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { User, UserFile } from "./src/types";

const app = express();
const PORT = 3000;

// Enable JSON body parsing
app.use(express.json());

// Directories definitions
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const DB_FILE = path.join(process.cwd(), "database.json");

// Ensure essential directories exist
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Persistent sessions store helper mapped in database.json
interface AppDatabase {
  users: User[];
  files: UserFile[];
  sessions?: Record<string, User>;
}

const SESSIONS = new Map<string, User>();

function readDB(): AppDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data) as AppDatabase;
      if (!parsed.sessions) {
        parsed.sessions = {};
      }
      return parsed;
    }
  } catch (error) {
    console.error("Error reading database file:", error);
  }
  // Default database seed state
  const defaultDB: AppDatabase = {
    users: [],
    files: [],
    sessions: {},
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2), "utf-8");
  return defaultDB;
}

function writeDB(data: AppDatabase) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

// Initial DB read/creation & sessions hydration
const initialDB = readDB();
if (initialDB.sessions) {
  for (const [token, user] of Object.entries(initialDB.sessions)) {
    SESSIONS.set(token, user);
  }
}

function saveSession(token: string, user: User) {
  SESSIONS.set(token, user);
  const dbData = readDB();
  if (!dbData.sessions) {
    dbData.sessions = {};
  }
  dbData.sessions[token] = user;
  writeDB(dbData);
}

function deleteSession(token: string) {
  SESSIONS.delete(token);
  const dbData = readDB();
  if (dbData.sessions) {
    delete dbData.sessions[token];
    writeDB(dbData);
  }
}

// Config Multer storage
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      // Safe unique filename
      const uniqueSuffix = crypto.randomUUID();
      cb(null, `${uniqueSuffix}_${file.originalname}`);
    },
  }),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB file limit
  },
});

// Authentication middleware to authenticate token in Auth header
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. Token missing." });
  }

  const user = SESSIONS.get(token);
  if (!user) {
    return res.status(401).json({ error: "Session expired or invalid token." });
  }

  // Attach authenticated user details to request
  (req as any).user = user;
  next();
};

/* =========================================
   AUTHENTICATION ENDPOINTS
   ========================================= */

// User registration
app.post("/api/auth/register", (req, res) => {
  try {
    const { username, password, name, role, division } = req.body;

    if (!username || !password || !name || !role || !division) {
      return res.status(400).json({ error: "All profile registration fields are required." });
    }

    const dbData = readDB();
    
    // Check duplication
    const userExists = dbData.users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (userExists) {
      return res.status(400).json({ error: "Username is already taken." });
    }

    // Single supervisor enforcement
    if (role === "supervisor" && dbData.users.some((u) => u.role === "supervisor")) {
      return res.status(400).json({ error: "A supervisor admin already exists." });
    }

    // Hash or simply secure password (using standard SHA-256 for secure, pure-node, no-C-addon password hashing)
    const salt = crypto.randomBytes(16).toString("hex");
    const hashedPassword = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");

    const newUser: User = {
      id: `user_${crypto.randomUUID()}`,
      username: username.toLowerCase(),
      name,
      role,
      division,
      password: `${salt}:${hashedPassword}`, // Safe storage format
      createdAt: new Date().toISOString(),
    };

    dbData.users.push(newUser);
    writeDB(dbData);

    // Automatically create session
    const sessionToken = crypto.randomBytes(24).toString("hex");
    
        // Omit password hash for security before storing session & responding
    const clientUser = { ...newUser };
    delete clientUser.password;
    saveSession(sessionToken, clientUser);

    return res.status(201).json({
      message: "Registration successful!",
      token: sessionToken,
      user: clientUser,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server register error." });
  }
});

// Check if a supervisor already exists
app.get("/api/auth/check-supervisor", (req, res) => {
  try {
    const dbData = readDB();
    const hasSupervisor = dbData.users.some((u) => u.role === "supervisor");
    return res.json({ hasSupervisor });
  } catch (error: any) {
    return res.status(500).json({ error: "Error checking supervisor status." });
  }
});

// User sign-in
app.post("/api/auth/login", (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const dbData = readDB();
    const cleanInput = username.toLowerCase().trim();
    
    // Find account with a flexible match to avoid login frustration
    let user = dbData.users.find(
      (u) => u.username.toLowerCase() === cleanInput
    );

    if (!user) {
      user = dbData.users.find((u) => {
        const reg = u.username.toLowerCase();
        // 1. Check if input contains the registered username as a substring (e.g. entering email tenagneab0@gmail.com for username tenagneab)
        if (cleanInput.includes(reg)) return true;
        // 2. Check if registered username contains the input
        if (reg.includes(cleanInput)) return true;
        // 3. Check prefix if input is an email
        if (cleanInput.includes("@")) {
          const prefix = cleanInput.split("@")[0];
          if (prefix.includes(reg) || reg.includes(prefix)) return true;
        }
        return false;
      });
    }

    if (!user || !user.password) {
      return res.status(401).json({ error: "Invalid username or password credentials." });
    }

    // Verify hashed password
    const [salt, storedHash] = user.password.split(":");
    const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");

    if (verifyHash !== storedHash) {
      return res.status(401).json({ error: "Invalid username or password credentials." });
    }

    // Issue session token
    const sessionToken = crypto.randomBytes(24).toString("hex");
    
        // Omit sensitive details
    const clientUser = { ...user };
    delete clientUser.password;
    saveSession(sessionToken, clientUser);

    return res.json({
      message: "Logged in successfully!",
      token: sessionToken,
      user: clientUser,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server login error." });
  }
});

// Check/authenticate user profile by active token
app.get("/api/auth/me", authenticateToken, (req, res) => {
  const user = (req as any).user;
  return res.json({ user });
});

// Logout user session
app.post("/api/auth/logout", authenticateToken, (req, res) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (token) {
    deleteSession(token);
  }
  return res.json({ message: "Sign out successful." });
});

/* =========================================
   FILE MANAGEMENT & STORAGE ENDPOINTS
   ========================================= */

// Get file list for the authenticated user (SECURITY ASSURED)
app.get("/api/files", authenticateToken, (req, res) => {
  try {
    const user = (req as any).user as User;
    const dbData = readDB();

    // SECURITY RULE: Users can only see their own files.
    // Supervisors can optionally see all files, or we can restrict based on request requirements. Let's make it so users access their own, and supervisors can access all for portal workflow.
    let userFiles = dbData.files;
    if (user.role !== "supervisor") {
      userFiles = dbData.files.filter((f) => f.ownerId === user.id);
    }

    return res.json({ files: userFiles });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server files fetch error." });
  }
});

// Upload a new file (STORAGE & DATABASE METADATA WRITES)
app.post("/api/files/upload", authenticateToken, upload.single("file"), (req, res) => {
  try {
    const file = req.file;
    const user = (req as any).user as User;

    if (!file) {
      return res.status(400).json({ error: "No file was uploaded." });
    }

    const dbData = readDB();

    // Create file metadata record
    const newFileRecord: UserFile = {
      id: `file_${crypto.randomUUID()}`,
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      uploadDate: new Date().toISOString(),
      ownerId: user.id, // Securely set to the authenticated active user
    };

    // Store physical disk path securely mapped to file record id by storing the generated filename on disk
    // We update database records
    dbData.files.push(newFileRecord);
    
    // Save generated physical name as safe file identifier
    const fileDetails = {
      ...newFileRecord,
      diskName: file.filename,
    };

    // Store custom field for our filesystem usage (using as safe reference)
    (newFileRecord as any).diskName = file.filename;

    writeDB(dbData);

    return res.status(201).json({
      message: "File uploaded successfully!",
      file: newFileRecord,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server upload error." });
  }
});

// Securely view/download/render file (SECURITY RULE CHECKED)
app.get("/api/files/:id", authenticateToken, (req, res) => {
  try {
    const user = (req as any).user as User;
    const { id } = req.params;

    const dbData = readDB();
    const fileRecord = dbData.files.find((f) => f.id === id);

    if (!fileRecord) {
      return res.status(404).json({ error: "File not found." });
    }

    // SECURITY RULE ENFORCEMENT: A user can only access their own files.
    if (user.role !== "supervisor" && fileRecord.ownerId !== user.id) {
      return res.status(403).json({ error: "Security Exception: You do not have permissions to access this file." });
    }

    const diskName = (fileRecord as any).diskName;
    const physicalPath = path.join(UPLOADS_DIR, diskName);

    if (!fs.existsSync(physicalPath)) {
      return res.status(404).json({ error: "Physical file does not exist on disk." });
    }

    // Serve file safely
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(fileRecord.name)}"`);
    res.setHeader("Content-Type", fileRecord.mimeType);
    return res.sendFile(physicalPath);
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server file retrieval error." });
  }
});

// Securely delete file (SECURITY RULE CHECKED)
app.get("/api/files/download/:id", authenticateToken, (req, res) => {
  try {
    const user = (req as any).user as User;
    const { id } = req.params;

    const dbData = readDB();
    const fileRecord = dbData.files.find((f) => f.id === id);

    if (!fileRecord) {
      return res.status(404).json({ error: "File not found." });
    }

    // SECURITY RULE ENFORCEMENT: A user can only access their own files.
    if (user.role !== "supervisor" && fileRecord.ownerId !== user.id) {
      return res.status(403).json({ error: "Security Exception: You do not have permissions to download this file." });
    }

    const diskName = (fileRecord as any).diskName;
    const physicalPath = path.join(UPLOADS_DIR, diskName);

    if (!fs.existsSync(physicalPath)) {
      return res.status(404).json({ error: "Physical file does not exist on disk." });
    }

    // Serve file for download
    return res.download(physicalPath, fileRecord.name);
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server download retrieval error." });
  }
});

app.delete("/api/files/:id", authenticateToken, (req, res) => {
  try {
    const user = (req as any).user as User;
    const { id } = req.params;

    const dbData = readDB();
    const fileIndex = dbData.files.findIndex((f) => f.id === id);

    if (fileIndex === -1) {
      return res.status(404).json({ error: "File record not found." });
    }

    const fileRecord = dbData.files[fileIndex];

    // SECURITY RULE ENFORCEMENT: A user can only access/delete their own files.
    if (user.role !== "supervisor" && fileRecord.ownerId !== user.id) {
      return res.status(403).json({ error: "Security Exception: You do not have permission to delete this file." });
    }

    // Delete physically from disk
    const diskName = (fileRecord as any).diskName;
    const physicalPath = path.join(UPLOADS_DIR, diskName);
    if (fs.existsSync(physicalPath)) {
      fs.unlinkSync(physicalPath);
    }

    // Delete record from database JSON
    dbData.files.splice(fileIndex, 1);
    writeDB(dbData);

    return res.json({ message: "File securely deleted successfully!" });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server file deletion error." });
  }
});

// Admin-level seed clean up (Reset all supervisors action from frontend)
app.post("/api/auth/clear-supervisors", (req, res) => {
  try {
    const dbData = readDB();
    const supervisors = dbData.users.filter((u) => u.role === "supervisor");
    if (supervisors.length === 0) {
      return res.status(400).json({ error: "No supervisor accounts exist currently." });
    }

    // Filter out supervisors
    dbData.users = dbData.users.filter((u) => u.role !== "supervisor");
    writeDB(dbData);

        // Revoke corresponding active sessions as well
    for (const [token, user] of Array.from(SESSIONS.entries())) {
      if (user.role === "supervisor") {
        deleteSession(token);
      }
    }

    return res.json({ message: "All existing supervisor accounts reset successfully!" });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server supervisor reset error." });
  }
});

// Route checks for standard Vite app integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CreativeOps Portal Backend] Running securely on port ${PORT}`);
  });
}

startServer();
