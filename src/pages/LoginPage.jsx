// src/pages/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; 
import JSEncrypt from "jsencrypt"; // ✅ ADDED
import "../styles/login.css";

const LoginPage = () => {
    const [form, setForm] = useState({ ein: "", password: "" });
    const [remember, setRemember] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };
    const fetchPublicKey = async () => {
    const res = await axios.get("/api/security/public-key");
    return res.data;
};

const encryptPayload = (publicKey, data) => {
    const encryptor = new JSEncrypt();
    encryptor.setPublicKey(
        `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`
    );
    return encryptor.encrypt(data);
};

    // const handleSubmit = async (e) => {
    //     e.preventDefault();
    //     if (!form.ein || !form.password) return;

    //     setLoading(true);

    //     try {
    //         const response = await axios.post("/api/emp/auth/login", {
    //             email: form.ein,
    //             password: form.password
    //         });

    //         console.log("LOGIN SUCCESS:", response.data);

    //         // optional: store session
    //         localStorage.setItem("empData", JSON.stringify(response.data));

    //         navigate("/home");

    //     } catch (error) {
    //         console.error("LOGIN ERROR:", error);

    //         if (error.response) {
    //             alert(error.response.data.error || "Invalid credentials");
    //         } else {
    //             alert("Backend server not reachable");
    //         }

    //     } finally {
    //         setLoading(false);
    //     }
    // };/

    const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.ein || !form.password) return;

    setLoading(true);

    try {
        const publicKey = await fetchPublicKey();

        const rawPayload =
            `email=${form.ein}&password=${form.password}`;

        const encryptedData = encryptPayload(publicKey, rawPayload);

        const response = await axios.post("/api/emp/auth/login-encrypted", {
            encryptedData: encryptedData
        });

        console.log("LOGIN SUCCESS:", response.data);

        localStorage.setItem("token", response.data.token);

        navigate("/home");

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        if (error.response) {
            alert(error.response.data.error || "Invalid credentials");
        } else {
            alert("Server not reachable");
        }

    } finally {
        setLoading(false);
    }
};


    const disabled = !form.ein.trim() || !form.password.trim() || loading;

    return (
        <div className="cm-login-root">
            <div className="cm-login-shell">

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

                        <div className="cm-login-hero-text">
                            <h1 className="cm-login-app-title">
                                CENTRALIZED
                                <br />
                                MEMORANDUM
                                <br />
                                REFERENCE NUMBER
                            </h1>
                            <p className="cm-login-app-subtitle">
                                A unified portal for memorandum workflows & approvals.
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
                                    />
                                    <span className="cm-login-input-icon">👤</span>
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
                                    />
                                    <span className="cm-login-input-icon">🔒</span>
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
