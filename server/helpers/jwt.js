import jwt from "jsonwebtoken"

const jwtSecret = process.env.JWT_SECRET || "rahasia"

export function signToken(payload){
  return jwt.sign(payload, jwtSecret)
}

export function verifyToken(token){
  return jwt.verify(token, jwtSecret)
}
