import PropTypes from "prop-types";
import React, { useReducer } from "react";
import "./NormalButton.css";

export const NormalButton = ({ button, className, mode = "light" }) => {
    const [state, dispatch] = useReducer(reducer, {
        button: button || "default",
    });

    return (
        <button
            className={`normal-button ${state.button} ${mode} ${className}`}
            onClick={() => {
                dispatch("click");
            }}
        >
            <div className="text-wrapper">Get Started</div>
        </button>
    );
};

function reducer(state, action) {
    switch (action) {
        case "click":
            return {
                ...state,
                button: "pressed",
            };
        default:
            return state;
    }
}

NormalButton.propTypes = {
    button: PropTypes.oneOf(["pressed", "hover", "default"]),
    mode: PropTypes.oneOf(["light", "dark"]),
};
