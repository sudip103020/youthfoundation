
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useTranslation } from "react-i18next";

interface Donation {
  id: string;
  donorName: string;
  address?: string;
  amount?: string;
  donationType?: string;
  photo?: string;
  createdAt?: any;
}

const DonorList = () => {
  const { t } = useTranslation();

  const [donors, setDonors] = useState<Donation[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  // Fetch Donors
  const fetchDonors = async () => {
    try {
      const snapshot = await getDocs(
        collection(db, "donations")
      );

      const data: Donation[] = snapshot.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<Donation, "id">),
      }));

      // Sort by donation amount: Highest to Lowest
      data.sort((a, b) => {
        const amountA =
          a.donationType === "Cash"
            ? Number(String(a.amount || "0").replace(/,/g, ""))
            : 0;

        const amountB =
          b.donationType === "Cash"
            ? Number(String(b.amount || "0").replace(/,/g, ""))
            : 0;

        return amountB - amountA;
      });

      setDonors(data);
    } catch (error) {
      console.error("Error loading donors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  // Search by donor name
  const filteredDonors = donors.filter((donor) =>
    donor.donorName
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(
    filteredDonors.length / itemsPerPage
  );

  const paginatedDonors = filteredDonors.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  return (
    <>
      <div className="container py-2">

        {/* ================= HEADER ================= */}

        <div className="text-center mb-4">
          <h2 className="fw-bold">
            {t("ourDonors")}
          </h2>

          <p className="text-muted mb-0">
            {t("donorDescription")}
          </p>
        </div>

        {/* ================= SEARCH ================= */}

        <div className="row justify-content-center mb-4">
          <div className="col-md-6">
            <div className="input-group">

              <span className="input-group-text bg-white">
                🔍
              </span>

              <input
                type="text"
                className="form-control"
                placeholder={t("searchDonor")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setSearch("")}
                >
                  ✕
                </button>
              )}

            </div>
          </div>
        </div>

        {/* ================= LOADING ================= */}

        {loading && (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            />

            <p className="mt-2 text-muted">
              {t("loadingDonors")}
            </p>
          </div>
        )}

        {/* ================= NO DONOR ================= */}

        {!loading && filteredDonors.length === 0 && (
          <div className="text-center py-5">

            <div style={{ fontSize: "50px" }}>
              🤝
            </div>

            <h5 className="mt-3">
              No Donor Found
            </h5>

            <p className="text-muted">
              Try searching with another name.
            </p>

          </div>
        )}

        {/* ================= DONOR LIST ================= */}

        {!loading && filteredDonors.length > 0 && (
          <div
            className="card border-0 shadow-sm"
            style={{
              borderRadius: "14px",
              overflow: "hidden",
            }}
          >

            {/* Table Header */}

            <div className="card-header bg-dark text-white py-3">
              <div className="d-flex justify-content-between align-items-center">

                <h5 className="mb-0">
                  {t("List")}
                </h5>

                <span className="badge bg-light text-dark">
                  {filteredDonors.length} {t("donarjon")}
                </span>

              </div>
            </div>

            {/* Responsive Table */}

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">
                  <tr>

                    <th
                      className="text-center"
                      style={{ width: "70px" }}
                    >
                      #
                    </th>

                    <th style={{ width: "100px" }}>
                      {t("Donarphoto")}
                    </th>

                    <th>
                      {t("donorName")}
                    </th>

                    <th>
                      {t("donaraddress")}
                    </th>

                    <th className="text-end">
                      {t("donardonation")}
                    </th>

                  </tr>
                </thead>

                <tbody>
                  {paginatedDonors.map((donor, index) => (
                    <tr key={donor.id}>

                      {/* Serial */}

                      <td className="text-center text-muted">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>

                      {/* Photo */}

                      <td>
                        {donor.photo ? (
                          <img
                            src={donor.photo}
                            alt={donor.donorName}
                            width="55"
                            height="55"
                            style={{
                              objectFit: "cover",
                              borderRadius: "50%",
                              border: "2px solid #eee",
                            }}
                          />
                        ) : (
                          <div
                            className="d-flex align-items-center justify-content-center"
                            style={{
                              width: "55px",
                              height: "55px",
                              borderRadius: "50%",
                              background: "#f1f3f5",
                              fontSize: "25px",
                            }}
                          >
                            👤
                          </div>
                        )}
                      </td>

                      {/* Name */}

                      <td>
                        <div className="fw-semibold">
                          {donor.donorName}
                        </div>
                      </td>

                      {/* Address */}

                      <td>
                        <span className="text-muted">
                          {donor.address || "Address not available"}
                        </span>
                      </td>

                      {/* Amount */}

                      <td className="text-end">
                        {donor.donationType === "Cash" ? (
                          <span
                            className="badge"
                            style={{
                              fontSize: "15px",
                              padding: "8px 12px",
                              backgroundColor: "#e7f1ff",
                              color: "#0d6efd",
                              border: "1px solid #b6d4fe",
                            }}
                          >
                            ৳ {donor.amount || "0"}
                          </span>
                        ) : donor.donationType === "Others" ? (
                          <span className="badge bg-info">
                            Non-Cash
                          </span>
                        ) : (
                          <span className="text-muted">
                            -
                          </span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </div>
        )}

        {/* ================= PAGINATION ================= */}

        {!loading && totalPages > 1 && (
          <div className="d-flex justify-content-center align-items-center flex-wrap gap-2 mt-4">

            {/* Previous Button */}

            <button
              className="btn btn-outline-primary btn-sm"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((prev) => prev - 1)
              }
            >
              Previous
            </button>

            {/* Page Numbers */}

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                key={page}
                className={`btn btn-sm ${
                  currentPage === page
                    ? "btn-primary"
                    : "btn-outline-primary"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            {/* Next Button */}

            <button
              className="btn btn-outline-primary btn-sm"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => prev + 1)
              }
            >
              Next
            </button>

          </div>
        )}

        {/* ================= RESULT ================= */}

        {!loading && filteredDonors.length > 0 && (
          <div className="text-center mt-3">
            <small className="text-muted">

              Showing{" "}
              <strong>
                {paginatedDonors.length}
              </strong>{" "}
              of{" "}
              <strong>
                {filteredDonors.length}
              </strong>{" "}
              donors

              {search && (
                <>
                  {" "}
                  matching "
                  <strong>{search}</strong>"
                </>
              )}

            </small>
          </div>
        )}

      </div>
    </>
  );
};

export default DonorList;
