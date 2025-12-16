// src/pages/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";   // 👈 ADD THIS
import "../styles/login.css";

const LoginPage = () => {
    const [form, setForm] = useState({ ein: "", password: "" });
    const [remember, setRemember] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate(); // 👈 hook

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.ein || !form.password) return;

        setLoading(true);

        // TODO: yahan actual Spring Boot login API call aayega
        setTimeout(() => {
            setLoading(false);

            // agar "remember" ON hai to baad me yahan localStorage logic daal sakte ho
            // if (remember) { localStorage.setItem("cmrn_ein", form.ein); }

            // ✅ successful dummy login → Home page
            navigate("/home");
        }, 700);
    };

    const disabled = !form.ein.trim() || !form.password.trim() || loading;

    return (
        <div className="cm-login-root">
            <div className="cm-login-shell">
                {/* LEFT PANEL */}
                <div className="cm-login-left">
                    <div className="cm-login-left-inner">
                        <div className="cm-login-left-top">
                            <img
                                src="/assets/IDBI_Logo.jpg"
                                alt="IDBI Bank"
                                className="cm-login-left-logo"
                            />
                            <span className="cm-login-portal-label">CMRN PORTAL</span>
                        </div>

                        {/* Big application name */}
                        <div className="cm-login-hero-text">
                            <h1 className="cm-login-app-title">
                                CENTRALIZED
                                <br />
                                MEMORANDUM
                                <br />
                                REFERENCE NUMBER
                            </h1>
                            <p className="cm-login-app-subtitle">
                                A unified portal for memorandum workflows &amp; approvals.
                            </p>
                        </div>

                        <div className="cm-login-left-footer">
                            <h2 className="cm-login-welcome">Welcome!</h2>
                            <p className="cm-login-welcome-text">
                                Manage centralized memorandum reference numbers, approvals and
                                workflows in one secure place.
                            </p>
                        </div>
                    </div>
                </div>

                {/* RIGHT PANEL – login form */}
                <main className="cm-login-right">
                    <div className="cm-login-form-wrapper">
                        <header className="cm-login-header">
                            <h2>Log In</h2>
                            <p className="cm-login-caption">
                                Enter your employee credentials to access the memorandum
                                workflow.
                            </p>
                        </header>

                        <form className="cm-login-form" onSubmit={handleSubmit}>
                            <div className="cm-login-field">
                                <label htmlFor="ein">EIN</label>
                                <div className="cm-login-input-wrap">
                                    <input
                                        id="ein"
                                        name="ein"
                                        type="text"
                                        placeholder="Enter your EIN"
                                        value={form.ein}
                                        onChange={handleChange}
                                        autoComplete="username"
                                    />
                                    <span className="cm-login-input-icon" aria-hidden="true">
                                        👤
                                    </span>
                                </div>
                            </div>

                            <div className="cm-login-field">
                                <label htmlFor="password">Password</label>
                                <div className="cm-login-input-wrap">
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        placeholder="Enter your password"
                                        value={form.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                    />
                                    <span className="cm-login-input-icon" aria-hidden="true">
                                        🔒
                                    </span>
                                </div>
                            </div>


                            <button
                                type="submit"
                                className="cm-login-submit"
                                disabled={disabled}
                            >
                                {loading ? "Signing in..." : "Sign in"}
                            </button>
                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default LoginPage;