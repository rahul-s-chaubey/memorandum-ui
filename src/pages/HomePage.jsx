// src/pages/HomePage.jsx
import React, { useState, useEffect } from "react";
import MainLayout from "../components/MainLayout";
import MemorandumModal from "../components/MemorandumModal";
import "../styles/home.css";
import api from "../api";
import { getLoggedInUser } from "../utils/auth"; // ✅ ADDED

const DOCUMENT_TABS = [
  { key: "MEMORANDUM", label: "MEMORANDUM TO COMMITTEES" },
  { key: "OFFICE_NOTE", label: "OFFICE NOTES" },
  { key: "OFFICIAL_LETTER", label: "OFFICIAL LETTERS" },
];

const STATUS_TABS = ["ALL", "PENDING", "DRAFT", "APPROVED"];

const HomePage = () => {
  const [memos, setMemos] = useState([]);
  const [activeDocTab, setActiveDocTab] = useState("MEMORANDUM");
  const [activeStatusTab, setActiveStatusTab] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMemo, setSelectedMemo] = useState(null);

  const [isApprovalMode, setIsApprovalMode] = useState(false); // ✅ ADDED

  const loggedUser = getLoggedInUser(); // ✅ ADDED

  const [filters, setFilters] = useState({
    committee: "ALL",
    checker: "ALL",
    title: "",
    referenceNumber: "",
    dateFrom: "",
    dateTo: "",
  });

  const getCheckerEin = (memo) => memo?.checkerEin || memo?.checkerEIN || "";

  // ==========================================
  // LOAD DOCUMENTS
  // ==========================================
  const loadMemos = async (nextFilters = filters) => {
    try {
      const safeFilters =
        nextFilters && typeof nextFilters === "object" && "title" in nextFilters
          ? nextFilters
          : filters;

      const payload = {
        documentType: activeDocTab,
      };

      if (activeStatusTab !== "ALL") {
        payload.status = activeStatusTab;
      }

      if (safeFilters.committee !== "ALL") {
        payload.committeeName = safeFilters.committee;
      }

      if (safeFilters.checker !== "ALL") {
        payload.checkerEin = safeFilters.checker;
      }

      if (safeFilters.title?.trim()) {
        payload.title = safeFilters.title.trim();
      }

      if (safeFilters.referenceNumber?.trim()) {
        payload.referenceNo = safeFilters.referenceNumber.trim();
      }

      if (safeFilters.dateFrom) {
        if (activeDocTab === "MEMORANDUM") {
          payload.dateOfMemorandum = safeFilters.dateFrom;
        } else {
          payload.dateOfDocument = safeFilters.dateFrom;
        }
      }

      const res = await api.post("/api/memorandums/criteria/list", payload);
      const sorted = (res.data || []).sort((a, b) => {
        return (
          new Date(b.createdOn || b.memorandumDate) -
          new Date(a.createdOn || a.memorandumDate)
        );
      });

      setMemos(sorted);
    } catch (e) {
      console.error("Load error:", e);
      alert("Failed to load documents");
    }
  };

  useEffect(() => {
    resetFilters();
  }, [activeDocTab]);

  useEffect(() => {
    loadMemos();
  }, [activeStatusTab]);

  // ==========================================
  // FILTER HANDLERS
  // ==========================================
  const updateFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const resetFilters = () => {
    const clearedFilters = {
      committee: "ALL",
      checker: "ALL",
      title: "",
      referenceNumber: "",
      dateFrom: "",
      dateTo: "",
    };
    setFilters(clearedFilters);
    setTimeout(() => loadMemos(clearedFilters), 0);
  };

  // ==========================================
  // VIEW DETAIL
  // ==========================================
  const openMemo = async (id) => {
    try {
      const res = await api.post("/api/memorandums/criteria/detail", {
        id,
        documentType: activeDocTab,
      });

      setSelectedMemo({
        ...res.data,
        documentType: activeDocTab,
      });

      setIsApprovalMode(false); // ✅ ensure view mode
      setIsModalOpen(true);
    } catch (e) {
      alert("Failed to load details");
    }
  };

  // ==========================================
  // APPROVAL MODE (CHECKER)
  // ==========================================
  const openForApproval = async (id) => {
    try {
      const res = await api.post("/api/memorandums/criteria/detail", {
        id,
        documentType: "MEMORANDUM",
      });

      setSelectedMemo({
        ...res.data,
        documentType: "MEMORANDUM",
      });

      setIsApprovalMode(true); // ✅ IMPORTANT
      setIsModalOpen(true);
    } catch (e) {
      alert("Failed to load memorandum");
    }
  };

  // ==========================================
  // DATE FORMAT HELPER
  // ==========================================
  const getDateValue = (memo) => {
    if (!memo) return "";
    return memo.memorandumDate || memo.dateOfDocument || "";
  };

  return (
    <MainLayout>
      {/* FILTER */}
      <section className="cm-home-panel cm-filter-card">
        <div className="cm-filter-header">
          <div>
            <h3 className="cm-filter-title">Filter DOCUMENTS</h3>
            <p className="cm-filter-subtitle">
              Narrow down by committee, title, reference and date.
            </p>
          </div>

          <button className="cm-filter-reset" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>

        <div className="cm-filter-grid">
          <div className="cm-filter-field">
            <label>Committee</label>
            <select
              value={filters.committee}
              onChange={(e) => updateFilter("committee", e.target.value)}
            >
              <option value="ALL">All</option>
              {[...new Set(memos.map((m) => m.committeeName))]
                .filter(Boolean)
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          </div>

          {activeDocTab === "MEMORANDUM" && (
            <div className="cm-filter-field">
              <label>Checker</label>
              <select
                value={filters.checker}
                onChange={(e) => updateFilter("checker", e.target.value)}
              >
                <option value="ALL">All</option>
                {[
                  ...new Map(
                    memos.map((m) => [getCheckerEin(m), m.checkerName]),
                  ).entries(),
                ]
                  .filter(([ein]) => ein)
                  .map(([ein, name]) => (
                    <option key={ein} value={ein}>
                      {name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div className="cm-filter-field">
            <label>Title Contains</label>
            <input
              type="text"
              value={filters.title}
              onChange={(e) => updateFilter("title", e.target.value)}
            />
          </div>

          <div className="cm-filter-field">
            <label>Reference No Contains</label>
            <input
              type="text"
              value={filters.referenceNumber}
              onChange={(e) => updateFilter("referenceNumber", e.target.value)}
            />
          </div>

          <div className="cm-filter-field">
            <label>Date From</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => updateFilter("dateFrom", e.target.value)}
            />
          </div>
        </div>

        <div style={{ textAlign: "right", marginTop: "12px" }}>
          <button className="cm-filter-btn" onClick={() => loadMemos()}>
            Search
          </button>
        </div>
      </section>

      {/* TABLE */}
      <section className="cm-home-panel cm-memo-table-card">
        <div className="cm-memo-table-header">
          <div className="cm-memo-tabs">
            {DOCUMENT_TABS.map((tab) => (
              <button
                key={tab.key}
                className={`cm-memo-tab ${activeDocTab === tab.key ? "cm-memo-tab--active" : ""}`}
                onClick={() => setActiveDocTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="cm-memo-tabs">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                className={`cm-memo-tab ${activeStatusTab === tab ? "cm-memo-tab--active" : ""}`}
                onClick={() => setActiveStatusTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="cm-memo-table-wrapper">
          <table className="cm-memo-table">
            <thead>
              <tr>
                <th>Title</th>
                {activeDocTab === "MEMORANDUM" && <th>Committee</th>}
                {activeDocTab === "OFFICIAL_LETTER" && <th>Letter To</th>}
                <th>Date</th>
                {activeDocTab === "MEMORANDUM" && <th>Checker</th>}
                <th>Reference</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {memos.length === 0 ? (
                <tr>
                  <td colSpan="8" className="cm-memo-empty-row">
                    No records
                  </td>
                </tr>
              ) : (
                memos.map((memo) => (
                  <tr key={memo.memorandumId}>
                    <td>{memo.title}</td>

                    {activeDocTab === "MEMORANDUM" && (
                      <td>{memo.committeeName}</td>
                    )}

                    {activeDocTab === "OFFICIAL_LETTER" && (
                      <td>{memo.receiptName}</td>
                    )}

                    <td>{getDateValue(memo)}</td>

                    {activeDocTab === "MEMORANDUM" && (
                      <td>{memo.checkerName}</td>
                    )}

                    <td>{memo.referenceNo}</td>
                    <td>{memo.status}</td>

                    {/* ✅ UPDATED ACTION */}
                    <td>
                      {activeDocTab === "MEMORANDUM" &&
                      memo.status === "PENDING" &&
                      String(getCheckerEin(memo)) ===
                        String(loggedUser?.ein) ? (
                        <button
                          className="cm-memo-table-btn"
                          onClick={() => openForApproval(memo.memorandumId)}
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          className="cm-memo-table-btn"
                          onClick={() => openMemo(memo.memorandumId)}
                        >
                          View
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL */}
      <MemorandumModal
        isOpen={isModalOpen}
        mode={isApprovalMode ? "APPROVAL" : "VIEW"}
        initialData={selectedMemo}
        onClose={() => {
          setIsModalOpen(false);
          setIsApprovalMode(false);
        }}
      />
    </MainLayout>
  );
};

export default HomePage;
