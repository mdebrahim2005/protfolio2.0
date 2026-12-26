const NAME = "admin_session";

function options(env) {
  return {
    httpOnly: true, // page scripts cannot read it
    secure: env.NODE_ENV === "production", // only over https (localhost has none)
    sameSite: "lax", // other websites cannot send it with a POST, PUT or DELETE
    path: "/",
  };
}

export function setSessionCookie(res, env, { token, expiresAt }) {
  res.cookie(NAME, token, { ...options(env), expires: expiresAt });
}

export function clearSessionCookie(res, env) {
  res.clearCookie(NAME, options(env));
}

export function readSessionCookie(req) {
  const pairs = (req.headers.cookie ?? "").split(";").map((pair) => pair.trim().split("="));
  return pairs.find(([name]) => name === NAME)?.[1];
}
