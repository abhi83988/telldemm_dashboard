"use client";
import Label from "@/components/form/Label";
import Link from "next/link";
import React, { useState, ChangeEvent } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { login } from "../services/authService";

export default function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setError(null);

    try {
      const token = await login({ email, password });

      Cookies.set("auth_token", token, {
        expires: 1,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      router.replace("/"); // ⚡ faster than push()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    }
  };

  const fillDemoDetails = () => {
    setEmail("admin@demo.com");
    setPassword("123456");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">

      <div className="absolute inset-0 overflow-hidden">
        <div className="floating-circle circle-1"></div>
        <div className="floating-circle circle-2"></div>
        <div className="floating-circle circle-3"></div>
        <div className="floating-circle circle-4"></div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="login-container">

          <div className="text-center mb-8">
            <h2 className="logo-text">Telldemm</h2>
            <h1 className="mt-4 text-3xl font-bold text-gray-900">Admin Panel</h1>
            <p className="mt-2 text-gray-600">Sign in to your account</p>
          </div>

          <div className="mb-6">
            <button
              type="button"
              onClick={fillDemoDetails}
              className="demo-button"
            >
              <span className="demo-button-text">Fill Demo Details</span>
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="input-group">
              <Label htmlFor="email" className="input-label">
                Email Address
              </Label>
              <input
                id="email"
                placeholder="admin@demo.com"
                type="email"
                value={email}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="input-group">
              <Label htmlFor="password" className="input-label">
                Password
              </Label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="flex items-center justify-end">
              <Link href="/forgot-password" className="forgot-link">
                Forgot your password?
              </Link>
            </div>

            <div>
              <button type="submit" className="submit-button">
                <span className="submit-button-text">Sign In</span>
              </button>
            </div>
          </form>

        </div>
      </div>

      <style jsx>{`
        .floating-circle {
          position: absolute;
          border-radius: 50%;
          background: rgba(30, 136, 229, 0.1);
          animation: float 6s ease-in-out infinite;
        }
        .circle-1 { width: 100px; height: 100px; top: 10%; left: 10%; }
        .circle-2 { width: 150px; height: 150px; top: 60%; right: 15%; }
        .circle-3 { width: 80px; height: 80px; bottom: 20%; left: 20%; }
        .circle-4 { width: 120px; height: 120px; top: 30%; right: 30%; }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }

        .login-container {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }

        .logo-text { font-size: 2.5rem; font-weight: bold; color: #1e88e5; }

        .demo-button {
          width: 100%;
          padding: 0.75rem;
          background: linear-gradient(45deg, #1e88e5, #42a5f5);
          color: white;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .input-label { font-size: 0.875rem; font-weight: 600; margin-bottom: 0.5rem; }

        .input-field {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          border: 2px solid #e5e7eb;
          background: #f9fafb;
          transition: 0.3s;
        }
        .input-field:focus {
          border-color: #1e88e5;
          background: white;
          box-shadow: 0 0 0 3px rgba(30,136,229,0.1);
        }

        .submit-button {
          width: 100%;
          padding: 0.875rem;
          background: #1e88e5;
          color: white;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          transition: 0.3s;
        }
        .submit-button:hover {
          background: #1976d2;
        }

        .error-message {
          padding: 0.75rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          color: #dc2626;
          text-align: center;
        }

        .forgot-link {
          color: #1e88e5;
          text-decoration: none;
        }
        .forgot-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
