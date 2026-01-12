import React from "react";
import { Helmet } from "react-helmet-async";
import errorImage from "../../resources/images/error_404.svg";
import RippleButton from "../../components/RippleButton";

const Vendor404 = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | GoBuildmart</title>
        <meta
          name="description"
          content="The page you are looking for could not be found."
        />
      </Helmet>

      <div className="vendor-404-container">
        <div className="vendor-404-content">
          <div className="vendor-404-error">
            <div className="error-image-wrapper">
              <img src={errorImage} alt="404 Error" className="error-image" />
            </div>
            <h2 className="error-title">Oops! Page not found</h2>
            <p className="error-description">
              The page you are trying to access does not exist or has been
              moved. Try going back to our homepage.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="vendor-404-actions">
            <RippleButton to="/merchant/dashboard" variant="primary">
              Go to Dashboard
            </RippleButton>
          </div>
        </div>
      </div>
    </>
  );
};

export default Vendor404;
