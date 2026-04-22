import React, { useEffect, useState } from "react";
import "../styles/memorandum.css";
import api from "../api";
import { getLoggedInUser } from "../utils/auth";

const today = new Date().toISOString().split("T")[0];

const EMPTY_FORM = {
  documentType: "",
  title: "",
  letterSentTo: "",
  dateOfDocument: today,
  dateOfMeeting: "",
  committeeId: "",
  committeeName: "",
  checkerEin: "",
  checkerName: "",
  details: "",
  remarks: "",
};

const MemorandumModal = ({ isOpen, onClose, initialData, mode = "CREATE" }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [committees, setCommittees] = useState([]);
  const [checkers, setCheckers] = useState([]);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const loggedUser = getLoggedInUser();

  // ✅ UPDATED
  const isViewMode = mode === "VIEW";
  const isApprovalMode = mode === "APPROVAL";
  const isDraftViewMode =
    mode === "VIEW" && formData.status === "DRAFT" && !isApprovalMode;
  const [rejectRemark, setRejectRemark] = useState("");

  // ===============================
  // LOAD DATA
  // ===============================
  useEffect(() => {
    if (!isOpen) return;

    setIsMinimized(false);

    if ((isViewMode || isApprovalMode) && initialData) {
      setFormData({
        ...EMPTY_FORM,
        ...initialData,
        dateOfDocument: initialData.memorandumDate || today,
        letterSentTo: initialData.receiptName || initialData.letterSentTo,
        checkerEin: initialData.checkerEin || initialData.checkerEIN || "",
      });
    } else {
      setFormData({ ...EMPTY_FORM, dateOfDocument: today });
    }
  }, [isOpen, initialData, isViewMode, isApprovalMode]);

  // ===============================
  // LOAD MASTER DATA
  // ===============================
  useEffect(() => {
    api
      .post("/api/committees/criteria/list", {})
      .then((res) => setCommittees(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get("/api/emp/auth/checkers")
      .then((res) => setCheckers(res.data || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    if (isViewMode || isApprovalMode) return;
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDocumentTypeChange = (e) => {
    if (isViewMode || isApprovalMode) return;

    const value = e.target.value;
    setFormData({
      ...EMPTY_FORM,
      documentType: value,
      dateOfDocument: today,
    });
  };

  const getValidationMessage = () => {
    if (!formData.documentType) return "Document type is mandatory";
    if (!formData.title?.trim()) return "Title is mandatory";
    if (!formData.dateOfDocument) return "Date is mandatory";
    if (!formData.details?.trim()) return "Details are mandatory";

    if (formData.documentType === "MEMORANDUM") {
      if (!formData.committeeId) return "Committee is mandatory";
      if (!formData.checkerEin) return "Checker is mandatory";
    }

    return "";
  };

  const buildPayload = (status) => ({
    ...formData,
    memorandumId: formData.memorandumId,
    documentType: formData.documentType,
    makerEIN: loggedUser?.ein,
    makerName: loggedUser?.fullNameTitle,
    status,
  });

  const handleSaveDraft = async () => {
    if ((isViewMode && !isDraftViewMode) || isApprovalMode) return;
    if (isSavingDraft) return;

    const validationMessage = getValidationMessage();
    if (validationMessage) {
      alert(validationMessage);
      return;
    }

    setIsSavingDraft(true);
    try {
      await api.post("/api/memorandums/record", buildPayload("DRAFT"));
      alert("Draft saved successfully");
    } catch {
      alert("Failed to save draft");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((isViewMode && formData.status !== "DRAFT") || isApprovalMode) return;
    if (isSubmitting) return;

    const validationMessage = getValidationMessage();
    if (validationMessage) {
      alert(validationMessage);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post(
        "/api/memorandums/record",
        buildPayload(isMTC ? "PENDING" : "APPROVED"),
      );
      alert("Document submitted successfully");
      onClose();
    } catch {
      alert("Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ===============================
  // ✅ APPROVE / REJECT
  // ===============================
  const handleApprove = async () => {
    try {
      await api.post("/api/memorandums/workflow", {
        memorandumId: formData.memorandumId,
        status: "APPROVED",
      });
      alert("Approved successfully");
      onClose();
    } catch {
      alert("Approval failed");
    }
  };

  const handleReject = async () => {
    if (!rejectRemark || !rejectRemark.trim()) {
      alert("Rejection remark is mandatory");
      return;
    }

    try {
      await api.post("/api/memorandums/workflow", {
        memorandumId: formData.memorandumId,
        status: "REJECTED",
        rejectionRemarks: rejectRemark,
      });

      alert("Rejected successfully");
      onClose();
    } catch {
      alert("Rejection failed");
    }
  };

  const isMTC = formData.documentType === "MEMORANDUM";
  const isON = formData.documentType === "OFFICE_NOTE";
  const isOL = formData.documentType === "OFFICIAL_LETTER";

  if (!isOpen && !isMinimized) return null;

  return (
    <>
      {isOpen && !isMinimized && (
        <div className="cm-memo-modal-backdrop">
          <div className="cm-memo-modal-shell">
            <header className="cm-memo-modal-header">
              <div className="cm-memo-modal-title">
                {isApprovalMode
                  ? "APPROVE MEMORANDUM"
                  : isViewMode
                    ? "VIEW DOCUMENT"
                    : "CREATE DOCUMENT"}
              </div>

              <div className="cm-memo-modal-window-controls">
                <button
                  type="button"
                  className="cm-memo-modal-icon-btn cm-memo-modal-icon-btn--minimize"
                  onClick={() => setIsMinimized(true)}
                >
                  —
                </button>

                <button
                  type="button"
                  className="cm-memo-modal-icon-btn cm-memo-modal-icon-btn--close"
                  onClick={onClose}
                >
                  ✕
                </button>
              </div>
            </header>

            <form onSubmit={handleSubmit}>
              <div className="cm-memo-modal-body">
                <div className="cm-memo-modal-grid">
                  <div className="cm-memo-modal-field">
                    <label>DOCUMENT TYPE *</label>
                    <select
                      value={formData.documentType}
                      onChange={handleDocumentTypeChange}
                      disabled={isViewMode || isApprovalMode}
                    >
                      <option value="">SELECT</option>
                      <option value="MEMORANDUM">
                        MEMORANDUM TO COMMITTEES
                      </option>
                      <option value="OFFICE_NOTE">OFFICE NOTES</option>
                      <option value="OFFICIAL_LETTER">OFFICIAL LETTERS</option>
                    </select>
                  </div>

                  {formData.documentType && (
                    <>
                      <div className="cm-memo-modal-field cm-memo-modal-field--full">
                        <label>TITLE</label>
                        <input
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          readOnly={isViewMode || isApprovalMode}
                        />
                      </div>

                      {isOL && (
                        <div className="cm-memo-modal-field">
                          <label>LETTER SENT TO</label>
                          <input
                            name="letterSentTo"
                            value={formData.letterSentTo}
                            onChange={handleChange}
                            readOnly={isViewMode || isApprovalMode}
                          />
                        </div>
                      )}

                      <div className="cm-memo-modal-field">
                        <label>
                          {isMTC && "DATE OF MEMORANDUM"}
                          {isON && "DATE OF OFFICE NOTE"}
                          {isOL && "DATE OF LETTER"}
                        </label>
                        <input
                          type="date"
                          value={formData.dateOfDocument}
                          disabled
                        />
                      </div>

                      {isMTC && (
                        <>
                          <div className="cm-memo-modal-field">
                            <label>DATE OF MEETING</label>
                            <input
                              type="date"
                              name="dateOfMeeting"
                              value={formData.dateOfMeeting}
                              onChange={handleChange}
                              readOnly={isViewMode || isApprovalMode}
                            />
                          </div>

                          <div className="cm-memo-modal-field">
                            <label>COMMITTEE NAME</label>
                            <select
                              value={formData.committeeId}
                              disabled={isViewMode || isApprovalMode}
                              onChange={(e) => {
                                const c = committees.find(
                                  (x) => x.committeeId == e.target.value,
                                );
                                setFormData((prev) => ({
                                  ...prev,
                                  committeeId: c?.committeeId || "",
                                  committeeName: c?.committeeName || "",
                                }));
                              }}
                            >
                              <option value="">SELECT</option>
                              {committees.map((c) => (
                                <option
                                  key={c.committeeId}
                                  value={c.committeeId}
                                >
                                  {c.committeeName}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="cm-memo-modal-field">
                            <label>CHECKER</label>
                            <select
                              value={formData.checkerEin}
                              disabled={isViewMode || isApprovalMode}
                              onChange={(e) => {
                                const selected = checkers.find(
                                  (c) => (c.ein || c.empNo) == e.target.value,
                                );

                                setFormData((prev) => ({
                                  ...prev,
                                  checkerEin:
                                    selected?.ein || selected?.empNo || "",
                                  checkerName:
                                    selected?.fullName || selected?.name || "",
                                }));
                              }}
                            >
                              <option value="">SELECT CHECKER</option>
                              {checkers
                                .filter((c) => {
                                  const empEin = c.ein || c.empNo;

                                  // ❌ Exclude logged-in maker
                                  if (empEin == loggedUser?.ein) return false;

                                  // ❌ Exclude below Grade D
                                  const grade = (c.grade || "").toUpperCase();

                                  return ["D", "E", "F", "G", "H"].includes(
                                    grade,
                                  );
                                })
                                .map((c) => (
                                  <option
                                    key={c.ein || c.empNo}
                                    value={c.ein || c.empNo}
                                  >
                                    {c.fullName} (Grade {c.grade})
                                  </option>
                                ))}
                            </select>
                          </div>
                        </>
                      )}

                      <div className="cm-memo-modal-field cm-memo-modal-field--full">
                        <label>DETAILS</label>
                        <textarea
                          name="details"
                          value={formData.details}
                          onChange={handleChange}
                          readOnly={isViewMode || isApprovalMode}
                        />
                      </div>

                      <div className="cm-memo-modal-field cm-memo-modal-field--full">
                        <label>REMARKS</label>
                        <textarea
                          name="remarks"
                          value={formData.remarks}
                          onChange={handleChange}
                          readOnly={isViewMode || isApprovalMode}
                        />
                      </div>

                      {formData.status === "REJECTED" && (
                        <div className="cm-memo-modal-field cm-memo-modal-field--full">
                          <label>REJECTION REMARKS</label>
                          <textarea
                            value={formData.rejectionRemarks || ""}
                            readOnly
                          />
                        </div>
                      )}

                      {isApprovalMode && (
                        <div className="cm-memo-modal-field cm-memo-modal-field--full">
                          <label>REJECTION REMARK (MANDATORY IF REJECT)</label>
                          <textarea
                            value={rejectRemark}
                            onChange={(e) => setRejectRemark(e.target.value)}
                            placeholder="Enter rejection reason..."
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* ✅ FOOTER UPDATED */}
              {((!isViewMode && !isApprovalMode) || isDraftViewMode) && (
                <footer className="cm-memo-modal-footer">
                  {/* ALWAYS SHOW CANCEL */}
                  <button
                    type="button"
                    className="cm-memo-btn cm-memo-btn--ghost"
                    onClick={onClose}
                  >
                    CANCEL
                  </button>

                  {/* SHOW ONLY AFTER DOCUMENT TYPE SELECTED */}
                  {formData.documentType && (
                    <>
                      {!isDraftViewMode && (
                        <button
                          type="button"
                          className="cm-memo-btn cm-memo-btn--secondary"
                          onClick={handleSaveDraft}
                          disabled={isSavingDraft}
                        >
                          {isSavingDraft ? "SAVING…" : "SAVE AS DRAFT"}
                        </button>
                      )}

                      <button
                        type="submit"
                        className="cm-memo-btn cm-memo-btn--primary"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "SUBMITTING…" : "SUBMIT"}
                      </button>
                    </>
                  )}
                </footer>
              )}

              {isApprovalMode && (
                <footer className="cm-memo-modal-footer">
                  <button
                    type="button"
                    className="cm-memo-btn cm-memo-btn--ghost"
                    onClick={onClose}
                  >
                    CLOSE
                  </button>

                  <button
                    type="button"
                    className="cm-memo-btn cm-memo-btn--secondary"
                    onClick={handleReject}
                    disabled={!rejectRemark.trim()}
                  >
                    REJECT
                  </button>

                  <button
                    type="button"
                    className="cm-memo-btn cm-memo-btn--primary"
                    onClick={handleApprove}
                  >
                    APPROVE
                  </button>
                </footer>
              )}
            </form>
          </div>
        </div>
      )}

      {isOpen && isMinimized && (
        <div
          className="cm-memo-docked"
          onClick={() => setIsMinimized(false)}
          role="button"
        >
          <span className="cm-memo-docked-title">Memo Form</span>
          <span className="cm-memo-docked-hint">Click to restore</span>
        </div>
      )}
    </>
  );
};

export default MemorandumModal;
