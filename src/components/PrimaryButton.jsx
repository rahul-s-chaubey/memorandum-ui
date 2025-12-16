import React from "react";
import "../styles/login.css"; // button styles also inside login.css for now

const PrimaryButton = ({
    children,
    fullWidth = false,
    loading = false,
    disabled = false,
    ...rest
}) => {
    const isDisabled = disabled || loading;

    return (
        <button
            className={`primary-btn ${fullWidth ? "primary-btn--full" : ""} ${loading ? "primary-btn--loading" : ""
                }`}
            disabled={isDisabled}
            {...rest}
        >
            {loading && <span className="primary-btn__spinner" />}
            <span className="primary-btn__label">{children}</span>
        </button>
    );
};

export default PrimaryButton;