import { Col, Container, Row } from "react-bootstrap";
import {  Trans, useTranslation } from "react-i18next";
import UpcomingEvents from "./UpcomingEvents";

const Hero = () => {
  const { t } = useTranslation();

  return (
    
    <section className="py-4 py-lg-5 bg-light">
       <UpcomingEvents />
      <Container>
        <Row className="align-items-center gy-4 gx-lg-5">

          {/* ================= LEFT CONTENT ================= */}
          <Col xs={12} lg={6}>

         <div className="bg-white p-3 p-md-4 rounded shadow-sm mb-4">
              <p
                className="lead mb-0"
                style={{
                  fontSize: "clamp(0.9rem, 1.5vw, .9rem)",
                  textAlign: "justify",
                  lineHeight: "1.6",
                }}
              >
                <Trans
                  i18nKey="heroDescriptionFull"
                  components={{
                    highlight: <strong className="text-success" />,
                  }}
                />
              </p>
            
            </div>

            {/* Mission & Vision */}
         <div className="bg-white p-3 p-md-4 rounded shadow-sm">

  {/* Mission */}
  <div className="d-flex align-items-start gap-3 mb-4">
    <div className="text-success fs-3">
      <i className="bi bi-bullseye"></i>
    </div>

    <div>
      <h6 className="text-success fw-bold mb-2">
        {t("ourMission")}
      </h6>

      <p
        className="mb-0"
        style={{
          fontSize: "clamp(0.9rem, 1.5vw, .9rem)", 
          textAlign: "justify",
          lineHeight: "1.6",
        }}
      >
        {t("heroMission")}
      </p>
    </div>
  </div>

  <hr className="text-secondary opacity-25" />

  {/* Vision */}
  <div className="d-flex align-items-start gap-3">
    <div className="text-success fs-3">
      <i className="bi bi-eye"></i>
    </div>

    <div>
      <h6 className="text-success fw-bold mb-2">
        {t("ourVision")} 
      </h6>

      <p
        className="mb-0"
        style={{
          fontSize: "clamp(0.9rem, 1.5vw, .9rem)",
          textAlign: "justify",
          lineHeight: "1.6",
        }}
      >
        {t("heroVision")}
      </p>
    </div>
  </div>

</div>

            

          </Col>

          {/* ================= RIGHT IMAGE ================= */}
          <Col xs={12} lg={6}>
            <div className="text-center">
              <img
                src="/banner1.jpg"
                alt={t("foundationName")}
                className="img-fluid rounded-4 shadow"
                style={{
                  width: "100%",
                  height: "auto",
                  maxHeight: "500px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>
          </Col>

        </Row>
      </Container>
    </section>
  );
};

export default Hero;