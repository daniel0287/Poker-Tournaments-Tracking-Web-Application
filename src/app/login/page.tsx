"use client";

import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { AppContext } from "@/state/AppContext";
import AccountService from "@/services/AccountService";
import { IJWTResponse } from "@/domain/identity/IJWTResponse";
import { IUserInfo } from "@/domain/identity/IUserInfo";

const Login: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [validationError, setValidationError] = useState("");
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('AppContext must be used within an AppState provider');
  }

  const { userInfo, setUserInfo } = context;

  const validateAndLogin = async () => {
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setValidationError("Invalid email format");
      return;
    }
    if (pwd.length < 6) {
      setValidationError("Password must be at least 6 characters long");
      return;
    }

    try {
      const loginData = { email, password: pwd };
      const response = await AccountService.login(loginData);
      if (response.data) {
        const userInfo: IUserInfo = {
          id: "dummy-id",  // Replace with actual id if available
          email: email,
          firstName: "dummy-firstname",  // Replace with actual first name if available
          lastName: "dummy-lastname",  // Replace with actual last name if available
          jwt: response.data.jwt,
          refreshToken: response.data.refreshToken,
        };
        setUserInfo(userInfo);
        router.push("/");
      } else if (response.errors && response.errors.length > 0) {
        setValidationError(response.errors[0]);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const errorMessage = err.response?.data?.error || err.message;
        setValidationError(errorMessage);
      } else {
        setValidationError('An unexpected error occurred. Please try again.');
      }
    }
  };

  return (
    <div className="row">
      <div className="col-md-5">
        <h2>Log in</h2>
        <hr />
        <div className="text-danger" role="alert">{validationError}</div>
        <div className="form-floating mb-3">
          <input
            value={email}
            onChange={(e) => { setEmail(e.target.value); setValidationError(""); }}
            id="email"
            type="email"
            className="form-control"
            autoComplete="email"
            placeholder="name@example.com"
          />
          <label htmlFor="email" className="form-label">Email</label>
        </div>
        <div className="form-floating mb-3">
          <input
            value={pwd}
            onChange={(e) => { setPwd(e.target.value); setValidationError(""); }}
            id="password"
            type="password"
            className="form-control"
            autoComplete="password"
            placeholder="password"
          />
          <label htmlFor="password" className="form-label">Password</label>
        </div>
        <div>
          <button onClick={validateAndLogin} className="w-100 btn btn-lg btn-primary">Login</button>
        </div>
      </div>
    </div>
  );
}

export default Login;
