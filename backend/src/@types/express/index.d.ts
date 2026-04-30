declare global {
  namespace Express {
    interface Request {
      token?: unknown;
      user?: unknown;
    }
  }
}
