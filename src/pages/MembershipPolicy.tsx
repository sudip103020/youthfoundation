
import { Container, Row, Col, Card } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import "bootstrap-icons/font/bootstrap-icons.css";

interface PolicySection {
  icon: string;
  title: string;
  points: string[];
  note?: string;
}

const MembershipPolicy = () => {
  const { t } = useTranslation();

  const policies = t("policies", {
    returnObjects: true,
    defaultValue: [],
  }) as PolicySection[];

  return (
    <section className="py-5 bg-light">
      <Container>
        {/* Page Header */}
        <div className="text-center mb-5">
          <h2 className="fw-bold text-success mb-2">
            {t("heading")}
          </h2>

          <div
            className="mx-auto bg-success rounded"
            style={{ width: "65px", height: "4px" }}
          />
        </div>

        {/* Policy Cards */}
        <Row className="g-4">
          {Array.isArray(policies) &&
            policies.map((policy, index) => (
              <Col xs={12} md={6} key={index}>
                <Card className="h-100 border-0 shadow-sm rounded-4">
                  <Card.Body className="p-4">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div
                        className="d-flex align-items-center justify-content-center rounded-3 bg-success bg-opacity-10 text-success"
                        style={{
                          width: "50px",
                          height: "50px",
                          flexShrink: 0,
                        }}
                      >
                        <i className={`bi ${policy.icon} fs-4`} />
                      </div>

                      <div>
                        <h5 className="fw-bold mb-0">
                          {policy.title}
                        </h5>
                      </div>
                    </div>

                    <ul
                      className="mb-0 ps-3"
                      style={{ lineHeight: "1.9" }}
                    >
                      {policy.points.map((point, i) => (
                        <li className="mb-2" key={i}>
                          {point}
                        </li>
                      ))}
                    </ul>

                    {policy.note && (
                      <div className="bg-light rounded-3 p-3 mt-3">
                        <small className="text-secondary">
                          <i className="bi bi-info-circle text-success me-2" />
                          {policy.note}
                        </small>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
        </Row>

        {/* Declaration */}
        <Card className="border-0 shadow-sm rounded-4 mt-4">
          <Card.Body className="p-4 p-md-5 text-center">
            <div
              className="d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mx-auto mb-3"
              style={{ width: "65px", height: "65px" }}
            >
              <i className="bi bi-patch-check fs-2" />
            </div>

            <h4 className="fw-bold text-success mb-3">
              {t("declarationTitle")}
            </h4>

            <p
              className="text-secondary mx-auto mb-0"
              style={{
                maxWidth: "850px",
                lineHeight: "1.9",
              }}
            >
              {t("declaration")}
            </p>
          </Card.Body>
        </Card>

        <p className="text-center text-secondary small mt-4 mb-0">
          <i className="bi bi-shield-lock me-1" />
          {t("footer")}
        </p>
      </Container>
    </section>
  );
};

export default MembershipPolicy;
