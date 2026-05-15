// src/App.js — VFIT MILANO EDITION
import React, { useState, useEffect } from "react";
import { StateProvider, useStateManager, ACTIONS } from "./stateManager";
import {
  DeviceDetectionProvider,
  useDeviceDetection,
} from "./utils/DeviceDetectionContext";
import PPModal from "./components/PPModal";
import PrivacyPolicy from "./views/PrivacyPolicy";
import MainDisplay from "./components/MainDisplay";
import SplashPage from "./views/SplashPage";
import MobileView from "./views/MobileView";
import GenderSelector from "./views/GenderSelector";

function AppContent() {
  const { state, dispatch, handlePrivacyAccept, handlePrivacyDecline } =
    useStateManager();
  const [showSplash, setShowSplash] = useState(true);
  const {
    showPrivacyModal,
    showPrivacyPage,
    privacyAccepted,
    privacyConsentChecked,
    theme,
  } = state.appState;
  const { selectedGender } = state.vtoState;
  const { isMobileLayout, deviceInfo } = useDeviceDetection();

  // Vfit Milano Theme Persistence
  useEffect(() => {
    if (theme === "light") {
      document.documentElement.classList.add("light-mode");
    } else {
      document.documentElement.classList.remove("light-mode");
    }
    try {
      // Updated key to reflect new Vfit branding
      localStorage.setItem("vfit_theme", theme);
    } catch {
      // Storage unavailable
    }
  }, [theme]);

  // Handle Splash Logic with Vfit branding
  useEffect(() => {
    const splashShown = sessionStorage.getItem("vfit_splash_shown");
    if (splashShown) {
      setShowSplash(false);
    }
  }, []);

  const handleSplashEnter = () => {
    sessionStorage.setItem("vfit_splash_shown", "true");
    setShowSplash(false);
  };

  const handleGoHome = () => {
    sessionStorage.removeItem("vfit_splash_shown");
    setShowSplash(true);
  };

  const handlePrivacyAcceptLocal = () => {
    handlePrivacyAccept();
    dispatch({
      type: ACTIONS.SET_VTO_STATE,
      payload: { selectedGender: null },
    });
  };

  const handleShowFullPolicy = () => {
    dispatch({
      type: ACTIONS.SET_APP_STATE,
      payload: { showPrivacyPage: true, showPrivacyModal: false },
    });
  };

  const handleBackFromPolicy = () => {
    dispatch({
      type: ACTIONS.SET_APP_STATE,
      payload: { showPrivacyPage: false, showPrivacyModal: true },
    });
  };

  const handleFooterPrivacyClick = () => {
    dispatch({
      type: ACTIONS.SET_APP_STATE,
      payload: { showPrivacyPage: true },
    });
  };

  const handleBackFromFooterPolicy = () => {
    dispatch({
      type: ACTIONS.SET_APP_STATE,
      payload: { showPrivacyPage: false },
    });
  };

  const handleInitialGenderSelection = (gender) => {
    dispatch({
      type: ACTIONS.SET_VTO_STATE,
      payload: { selectedGender: gender },
    });
  };

  /** * RENDER LOGIC
   * Using Vfit's minimalist design philosophy
   */

  if (showSplash) {
    return <SplashPage onEnter={handleSplashEnter} />;
  }

  if (!privacyConsentChecked) {
    return (
      <div
        className="vfit-loading-container"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "#0a0a0a", // Milano Black
          color: "#f5f5f0", // Milano Beige
          fontFamily: "Inter, sans-serif",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          fontSize: "0.8rem",
        }}
      >
        Vfit Milano
      </div>
    );
  }

  if (showPrivacyPage) {
    return (
      <PrivacyPolicy
        onBack={
          showPrivacyModal ? handleBackFromPolicy : handleBackFromFooterPolicy
        }
      />
    );
  }

  if (!privacyAccepted) {
    return (
      <div className="app-container vfit-milano">
        <PPModal
          isOpen={showPrivacyModal}
          onAccept={handlePrivacyAcceptLocal}
          onClose={handlePrivacyDecline}
          onShowFullPolicy={handleShowFullPolicy}
        />
        <div className="privacy-required-message">
          <p>
            To access the atelier, please review and accept our privacy policy.
          </p>
          <button
            className="btn-privacy-agree"
            onClick={() =>
              dispatch({
                type: ACTIONS.SET_APP_STATE,
                payload: { showPrivacyModal: true },
              })
            }
          >
            Review Policy
          </button>
        </div>
      </div>
    );
  }

  if (!selectedGender) {
    return <GenderSelector onSelectGender={handleInitialGenderSelection} />;
  }

  if (isMobileLayout && !deviceInfo.isPortrait) {
    return (
      <div className="rotate-device-overlay">
        <div className="rotate-device-icon"></div>
        <p>Rotate your device to portrait for the best Vfit experience.</p>
      </div>
    );
  }

  const VfitFooter = () => (
    <footer className="app-footer">
      <p>© 2026 Vfit Milano — TechAngelX for Birkbeck</p>
      <button
        className="footer-privacy-link"
        onClick={handleFooterPrivacyClick}
      >
        Privacy Policy
      </button>
    </footer>
  );

  if (isMobileLayout) {
    return (
      <div className="app-container vfit-milano">
        <MobileView deviceInfo={deviceInfo} />
        <VfitFooter />
      </div>
    );
  }

  return (
    <div className="app-container vfit-milano">
      <MainDisplay onGoHome={handleGoHome} />
      <VfitFooter />
    </div>
  );
}

export default function App() {
  return (
    <StateProvider>
      <DeviceDetectionProvider>
        <AppContent />
      </DeviceDetectionProvider>
    </StateProvider>
  );
}
