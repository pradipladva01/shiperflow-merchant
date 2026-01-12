import React from 'react';
import { Infinity } from 'ldrs/react';
import 'ldrs/react/Infinity.css';
import '../../src/styles/components/_utilities.scss';
const PageLoader = ({
    size = "55",
    stroke = "4",
    strokeLength = "0.15",
    bgOpacity = "0.1",
    speed = "1.3",
    className = ""
}) => {
    return (
        <div className={`page-loader-overlay ${className}`}>
            <div className="page-loader-container">
                <Infinity
                    size={size}
                    stroke={stroke}
                    strokeLength={strokeLength}
                    bgOpacity={bgOpacity}
                    speed={speed}
                />
            </div>
        </div>
    );
};

export default PageLoader;
