// import { api } from "./index";

// export const AUTH = {
//   LOGIN: "/login",
//   LOGIN_PHONE: "/login/number",
//   REGISTER: "/register",
//   FORGOT_PASSWORD: "/forgot-password",
//   VERIFY_TOKEN: "/verify-token",
//   UPDATE_PASSWORD: "/update-password",
//   LOGOUT: "/logout",
//   SEND_OTP: "/send-otp",
//   VERIFY_OTP: "/verify-otp",
// };

// export const VENDOR = {
//   KYC: "/vendor/kyc",
//   KYC_VERIFY: "/vendor/kyc/verify",
// };

// export const authAPI = {
//   register: (userData) => api.post(AUTH.REGISTER, userData),
//   login: (credentials) => api.post(AUTH.LOGIN, credentials),
//   forgotPassword: (email) => api.post(AUTH.FORGOT_PASSWORD, { email }),
//   verifyToken: (token) => api.post(AUTH.VERIFY_TOKEN, { token }),
//   updatePassword: (data) => api.post(AUTH.UPDATE_PASSWORD, data),
//   logout: () => api.post(AUTH.LOGOUT),
//   sendOtp: (phone) => api.post(AUTH.SEND_OTP, { phone }),
//   verifyOtp: (data) => api.post(AUTH.VERIFY_OTP, data),
// };

// export const vendorAPI = {
//   submitKyc: (kycData) => api.post(VENDOR.KYC, kycData),
//   verifyGst: (gstData) => api.post(VENDOR.KYC_VERIFY, gstData),
// };
