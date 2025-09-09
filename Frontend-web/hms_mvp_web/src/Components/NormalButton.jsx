import PropTypes from "prop-types";
import React from "react";
import "./NormalButton.css";

export const NormalButton = ({ children = "Get Started", className = "", mode = "light" }) => {
    return (
        <button className={`normal-button ${mode} ${className}`}>
            <div className="text-wrapper">{children}</div>
        </button>
    );
};

NormalButton.propTypes = {
    children: PropTypes.node,
    className: PropTypes.string,
    mode: PropTypes.oneOf(["light", "dark"]),
};
