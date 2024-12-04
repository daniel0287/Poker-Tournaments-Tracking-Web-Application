"use client";

import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation'; // Correct import for App Router
import { AppContext } from "@/state/AppContext";

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const context = useContext(AppContext);
  const router = useRouter(); // Use the correct hook from next/navigation

  const validateForm = () => {
    if (!email || !password || !firstname || !lastname) {
      setError("All fields are required.");
      return false;
    }
    // Additional validations like email format, password strength, etc.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Invalid email format.");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
        const registerData = {
            email,
            password,
            firstname,
            lastname,
            role: 'User'  // Add role field
        };
        console.log('Registering with data:', registerData);
        
        const response = await axios.post('http://localhost:5001/api/v1/identity/Account/Register', 
            registerData,
            { params: { expiresInSeconds: 0 } }  // Add expiresInSeconds parameter
        );

        if (response.data && response.data.jwt && response.data.refreshToken) {
            console.log('Registration successful:', response.data);
            
            // Store tokens and user info
            localStorage.setItem('jwt', response.data.jwt);
            localStorage.setItem('refreshToken', response.data.refreshToken);

            // Update context with user info
            if (context && context.setUserInfo) {
                context.setUserInfo({
                    id: response.data.userId,
                    email: response.data.email,
                    firstName: response.data.firstName,
                    lastName: response.data.lastName,
                    role: response.data.role
                });
            }
            
            if (context && context.setUserRole) {
                context.setUserRole(response.data.role);
            }

            setError('');
            setSuccess('Registration successful. Redirecting to home page...');
            
            // Redirect after setting everything up
            setTimeout(() => {
                console.log('Redirecting to home page...');
                router.push('/');
            }, 2000);
        } else {
            console.error('Unexpected response structure:', response.data);
            setError('Registration failed. Please try again.');
        }
      } catch (err) {
          if (axios.isAxiosError(err)) {
              const errorMessage = err.response?.data?.error || err.message;
              console.error('Registration error:', errorMessage);
              setError(errorMessage);
          } else {
              console.error('Unexpected error:', err);
              setError('An unexpected error occurred. Please try again.');
          }
      }
  };

  return (
    <div className="register-form container mt-5">
      <h2>Register</h2>
      <input
        type="email"
        className="form-control mb-3"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        className="form-control mb-3"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <input
        type="text"
        className="form-control mb-3"
        placeholder="First Name"
        value={firstname}
        onChange={(e) => setFirstname(e.target.value)}
      />
      <input
        type="text"
        className="form-control mb-3"
        placeholder="Last Name"
        value={lastname}
        onChange={(e) => setLastname(e.target.value)}
      />
      <button onClick={handleRegister} className="btn btn-primary">Register</button>
      {error && <p className="text-danger mt-3">{error}</p>}
      {success && <p className="text-success mt-3">{success}</p>}
    </div>
  );
};

export default Register;
