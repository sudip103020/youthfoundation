
import { Container, Nav, Navbar } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";

const Navigation = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { path: "/", label: t("home") },
    { path: "/about", label: t("about") },
    { path: "/activities", label: t("activities") },
    { path: "/notice", label: t("notice") },
    { path: "/contact", label: t("contact") },
    { path: "/Donation", label: t("donation") },
    { path: "/Feedback", label: t("feedback") },
    { path: "/medical", label: t("bloodBank") },
    { path: "/ourvillage", label: t("ourVillage") },
  ];

  return (
    <Navbar
      bg="white"
      expand="lg"
      sticky="top"
      className="shadow-sm py-3"
    >
      <Container>

        {/* BRAND */}
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <img
            src="/logo.png"
            alt={t("foundationName")}
            width="45"
            className="me-2"
          />
          <strong style={{ color: "#2457c5" }}>
            {t("foundationName")}
          </strong>
        </Navbar.Brand>

        {/* TOGGLE */}
        <Navbar.Toggle aria-controls="navbar" />

        {/* NAVIGATION */}
        <Navbar.Collapse id="navbar">
          <Nav className="ms-auto align-items-center gap-2 mt-3 mt-lg-0">

            {navItems.map((item) => {
              const isActive = location.pathname === item.path;

              return (
                <Nav.Link
                  key={item.path}
                  as={Link}
                  to={item.path}
                  className={`rounded-pill px-3 py-2 nav-custom-link ${
                    isActive ? "active-menu" : ""
                  }`}
                >
                  {item.label}
                </Nav.Link>
              );
            })}

            {/* LANGUAGE SWITCHER */}
            <div className="ms-lg-2">
              <LanguageSwitcher />
            </div>

          </Nav>
        </Navbar.Collapse>

      </Container>

      {/* NAVBAR STYLE */}
      <style>{`
        .nav-custom-link {
          color: #2457c5 !important;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.25s ease;
          background: transparent;
        }

        .nav-custom-link:hover {
          background: #f0f4ff;
          color: #2457c5 !important;
        }

        .nav-custom-link.active-menu {
          background: #f0f4ff;
          color: #2457c5 !important;
          box-shadow: inset 0 0 0 1px #d5e1ff;
        }

        @media (max-width: 991px) {
          .nav-custom-link {
            width: 100%;
            padding: 10px 15px !important;
          }

          .navbar-nav {
            align-items: stretch !important;
          }
        }
      `}</style>

    </Navbar>
  );
};

export default Navigation;
