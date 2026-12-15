import crypto from "node:crypto";

const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 96 * 1024 * 1024 };
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const COOKIE_NAME = "aevum_admin";
const HASH_PATTERN = /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/;

export function hashPassword(password, salt = crypto.randomBytes(16)) {
  const secret = String(password);
  const key = crypto.scryptSync(secret, salt, 64, SCRYPT_OPTIONS);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export function parsePasswordHash(value) {
  if (typeof value !== "string" || !HASH_PATTERN.test(value)) return null;
  const [, saltHex, keyHex] = value.split("$");
  return { saltHex, keyHex };
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const first = crypto.createHash("sha256").update(a).digest();
  const second = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(first, second);
}

export function createAuth(options = {}) {
  const passwordHash =
    options.passwordHash !== undefined ? options.passwordHash : process.env.ADMIN_PASSWORD_HASH;
  const password =
    options.password !== undefined ? options.password : process.env.ADMIN_PASSWORD;
  const sessionSecret =
    options.sessionSecret !== undefined ? options.sessionSecret : process.env.SESSION_SECRET;

  const parsedHash = parsePasswordHash(passwordHash);
  const plainPassword =
    typeof password === "string" && password.length >= 8 ? password : null;
  const configured = Boolean(parsedHash || plainPassword);

  const secretMaterial = parsedHash
    ? passwordHash
    : plainPassword
      ? `plain:${plainPassword}`
      : null;

  const signingKey = configured
    ? typeof sessionSecret === "string" && sessionSecret.length >= 16
      ? Buffer.from(sessionSecret, "utf8")
      : crypto.scryptSync(secretMaterial, "aevum-admin-session-v1", 32, SCRYPT_OPTIONS)
    : null;

  function verifyPassword(input) {
    if (typeof input !== "string" || input.length === 0 || input.length > 1024) {
      return false;
    }

    if (parsedHash) {
      try {
        const salt = Buffer.from(parsedHash.saltHex, "hex");
        const expected = Buffer.from(parsedHash.keyHex, "hex");
        const actual = crypto.scryptSync(input, salt, expected.length, SCRYPT_OPTIONS);
        return crypto.timingSafeEqual(actual, expected);
      } catch {
        return false;
      }
    }

    if (plainPassword) {
      return safeEqual(input, plainPassword);
    }

    return false;
  }

  function issueToken() {
    if (!configured) return null;
    const payload = {
      role: "admin",
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString("hex"),
    };
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const signature = crypto
      .createHmac("sha256", signingKey)
      .update(encoded)
      .digest("base64url");
    return `${encoded}.${signature}`;
  }

  function verifyToken(token) {
    if (!configured || typeof token !== "string" || token.length > 2048) return false;
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [encoded, signature] = parts;
    try {
      const expected = crypto
        .createHmac("sha256", signingKey)
        .update(encoded)
        .digest("base64url");
      const a = Buffer.from(signature, "utf8");
      const b = Buffer.from(expected, "utf8");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
      const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
      return (
        payload &&
        payload.role === "admin" &&
        typeof payload.exp === "number" &&
        payload.exp > Date.now()
      );
    } catch {
      return false;
    }
  }

  function tokenFromRequest(req) {
    const header = req.headers?.cookie;
    if (typeof header !== "string") return null;
    for (const part of header.split(";")) {
      const [name, ...rest] = part.trim().split("=");
      if (name === COOKIE_NAME) return decodeURIComponent(rest.join("="));
    }
    return null;
  }

  function isAuthenticated(req) {
    return verifyToken(tokenFromRequest(req));
  }

  function cookieHeader(req, token, maxAgeSeconds) {
    const forwardedProto = String(req.headers?.["x-forwarded-proto"] || "")
      .split(",")[0]
      .trim();
    const secure = req.secure || forwardedProto === "https";
    const pieces = [
      `${COOKIE_NAME}=${encodeURIComponent(token || "")}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Strict",
      `Max-Age=${maxAgeSeconds}`,
    ];
    if (secure) pieces.push("Secure");
    return pieces.join("; ");
  }

  return {
    configured,
    cookieName: COOKIE_NAME,
    tokenTtlSeconds: Math.floor(TOKEN_TTL_MS / 1000),
    verifyPassword,
    issueToken,
    verifyToken,
    isAuthenticated,
    setCookie(res, req, token) {
      res.setHeader("Set-Cookie", cookieHeader(req, token, Math.floor(TOKEN_TTL_MS / 1000)));
    },
    clearCookie(res, req) {
      res.setHeader("Set-Cookie", cookieHeader(req, "", 0));
    },
  };
}
