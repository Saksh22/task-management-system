export interface JwtPayload {
  sub: number; // user id
  email: string;
  role: string;
  organizationId: number;
  organizationLevel: number;
  iat?: number;
  exp?: number;
}