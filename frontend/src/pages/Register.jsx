
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const {
      full_name,
      email,
      phone_number,
      password,
      confirmPassword,
    } = formData;

    if (!full_name.trim() || !email.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (full_name.trim().length > 100) {
      setError("Full name must not exceed 100 characters.");
      return;
    }

    if (email.trim().length > 255) {
      setError("Email must not exceed 255 characters.");
      return;
    }

    if (phone_number.trim().length > 20) {
      setError("Phone number must not exceed 20 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        full_name: full_name.trim(),
        email: email.trim(),
        password,
        phone_number: phone_number.trim() || null,
      });

      setSuccess(
        response.data?.message || "Registration successful!"
      );

      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: { registeredEmail: email.trim() },
        });
      }, 1200);
    } catch (err) {
      const status = err.response?.status;
      const serverMessage = err.response?.data?.message;

      if (status === 400) {
        setError(serverMessage || "Please check your information.");
      } else if (status === 409) {
        setError("This email is already registered.");
      } else if (!err.response) {
        setError("Cannot connect to the server. Please try again.");
      } else {
        setError(serverMessage || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-card">
        <div className="register-logo">SB</div>

        <h1>Create Account</h1>

        <p className="register-subtitle">
          Join Smart Bike Rental and start your journey.
        </p>

        <form onSubmit={handleSubmit} className="register-form">
          <div className="register-form-group">
            <label htmlFor="full_name">Full Name *</label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={handleChange}
              autoComplete="name"
              maxLength={100}
              disabled={loading}
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              maxLength={255}
              disabled={loading}
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="phone_number">Phone Number</label>
            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone_number}
              onChange={handleChange}
              autoComplete="tel"
              maxLength={20}
              disabled={loading}
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="password">Password *</label>

            <div className="register-password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
              />

              <button
                type="button"
                className="register-show-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="register-form-group">
            <label htmlFor="confirmPassword">Confirm Password *</label>

            <div className="register-password-wrapper">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
              />

              <button
                type="button"
                className="register-show-password"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                disabled={loading}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="register-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="register-success" role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="register-login-link">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
}

export default Register;
