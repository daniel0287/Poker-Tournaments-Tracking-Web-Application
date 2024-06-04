"use client";

import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { AppContext } from "@/state/AppContext";
import AccountService from "@/services/AccountService";
import { IUserInfo } from "@/domain/identity/IUserInfo";

const Login: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [validationError, setValidationError] = useState("");
  const [loading, setLoading] = useState(false); // Add loading state
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('AppContext must be used within an AppState provider');
  }

  const { setUserInfo, setUserRole } = context;

  const validateAndLogin = async () => {
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setValidationError("Invalid email format");
      return;
    }
    if (pwd.length < 6) {
      setValidationError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true); // Set loading state to true

    try {
      const loginData = { email, password: pwd };
      const response = await AccountService.login(loginData);
      if (response.data) {
        const userInfo: IUserInfo = {
          id: response.data.userId,  // Use actual id from response
          email: email,
          firstName: response.data.firstName,  // Use actual first name from response
          lastName: response.data.lastName,  // Use actual last name from response
          role: response.data.role // Ensure role is stored in userInfo
        };
        setUserInfo(userInfo);
        setUserRole(response.data.role); // Ensure role is set in context
        localStorage.setItem('jwt', response.data.jwt);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('userRole', response.data.role); // Store role in local storage
        console.log('Stored userRole:', response.data.role); // Add this log statement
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
    } finally {
      setLoading(false); // Set loading state to false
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
            disabled={loading} // Disable input while loading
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
            disabled={loading} // Disable input while loading
          />
          <label htmlFor="password" className="form-label">Password</label>
        </div>
        <div>
          <button onClick={validateAndLogin} className="w-100 btn btn-lg btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
