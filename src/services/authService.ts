import { delay } from "@/services/delay";
import type { AuthTokens, User } from "@/types";
import { cybersoftApi,CYBERSOFT_MA_NHOM  } from "@/lib/cybersoftApi";

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  email: string;
  phone: string;
  fullName: string;
}

function makeTokens(user: User): AuthTokens {
  return {
    accessToken: `mock-access-${user.id}-${Date.now()}`,
    refreshToken: `mock-refresh-${user.id}-${Date.now()}`,
  };
}

export class InvalidCredentialsError extends Error {}
export class AccountLockedError extends Error {}
export class UsernameTakenError extends Error {}

export interface LoginPayload {
  taiKhoan: string;
  matKhau: string;
}

export async function login(payload: LoginPayload) {
  const res = await cybersoftApi.post("QuanLyNguoiDung/DangNhap", {
    taiKhoan: payload.taiKhoan,
    matKhau: payload.matKhau,
  });

  console.log("LOGIN RESPONSE:", res.data);

  return res.data;
}

export interface RegisterPayload {
  username: string;
  password: string;
  email: string;
  phone: string;
  fullName: string;
}


export interface RegisterPayload {
  taiKhoan: string;
  matKhau: string;
  email: string;
  soDt: string;
  maNhom: string;
  maLoaiNguoiDung: string;
  hoTen: string;
}

export async function register(payload: RegisterPayload) {
  console.log("REGISTER PAYLOAD:", payload);

  const res = await cybersoftApi.post(
    "QuanLyNguoiDung/DangKy",
    payload
  );

  return res.data;
}

export async function requestPasswordReset(email: string) {
  return delay({ sent: true, email }, 500);
}
