import { Home } from "../Component/Home";
import { Login } from "../Component/NavBar/Auth/Login";
import { Register } from "../Component/NavBar/Auth/Register";
import { VerifyOtp } from "../Component/NavBar/Auth/VerifyOtp";
import { ResetPassword } from "../Component/NavBar/Auth/ResetPassword";
import { ForgetPassword } from "../Component/NavBar/Auth/ForgetPassword";

export const AuthRoute = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/verify-otp",
    element: <VerifyOtp />,
  },
  {
    path: "/forget-password",
    element: <ForgetPassword />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
];
