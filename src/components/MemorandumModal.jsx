// src/components/MemorandumModal.jsx
import React, { useState, useEffect } from "react";
import "../styles/memorandum.css"; // ya jo bhi tumne css file ka naam rakha hai
import api from "../api";
import { getLoggedInUser } from "../utils/auth";


const EMPTY_FORM = {
    memorandumTo: "",
    otherRecipient: "",
    title: "",
    dateOfMemorandum: "",
    dateOfMeeting: "",
    details: "",
    committeeId: "",
    committeeName: "",
    departmentId: "",
    departmentName: "",
    checkerEin: "",
    checkerName: "",
    remarks: "",
    referenceNumber: "",
    commonOutwardNumber: "",
};

const MemorandumModal = ({
    isOpen,
    onClose,
    onMinimize,
    initialData,
}) => {
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSavingDraft, setIsSavingDraft] = useState(false);
    const [committees, setCommittees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [checkers, setCheckers] = useState([]);
    const loggedUser = getLoggedInUser();
    const isCheckerUser = loggedUser?.ein === formData.checkerEin && formData.status === "PENDING";
    const isEditMode = !!formData.memorandumId;   // opened via View
    const isDraft = formData.status === "DRAFT";
    const isPending = formData.status === "PENDING";
    const isFinalStatus =
        formData.status === "APPROVED" || formData.status === "REJECTED";



    const [rejectRemark, setRejectRemark] = useState("");


    // jab modal open ho ya initialData change ho, form set karo
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    ...EMPTY_FORM,

                    ...initialData,

                    // normalize backend → frontend field names
                    checkerEin: initialData.checkerEIN || initialData.checkerEin || "",
                    checkerName: initialData.checkerName || "",

                    committeeId: initialData.committeeId || "",
                    committeeName: initialData.committeeName || "",
                    departmentId: initialData.departmentId || "",
                    departmentName: initialData.departmentName || "",

                });
            } else {
                setFormData(EMPTY_FORM);
            }
        }
    }, [isOpen, initialData]);


    useEffect(() => {
        const loadCheckers = async () => {
            try {
                const res = await api.get("/api/emp/auth/checkers");
                setCheckers(res.data || []);
            } catch (e) {
                console.error("Failed to load checkers", e);
            }
        };

        loadCheckers();
    }, []);

    useEffect(() => {
        api.post("/api/committees/criteria/list", {})
            .then(res => {
                setCommittees(res.data || []);
            })
            .catch(err => console.error("Committee load error", err));
    }, []);

    useEffect(() => {
        api.post("/api/departments/criteria/list", {})
            .then(res => {
                setDepartments(res.data || []);
            })
            .catch(err => console.error("Department load error", err));
    }, []);



    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const isSubmitDisabled =
        isPending || isFinalStatus || // block pending + approved + rejected
        !formData.memorandumTo ||
        !formData.title.trim() ||
        !formData.dateOfMemorandum ||
        !formData.committeeId ||
        !formData.departmentId ||
        !formData.checkerEin ||
        !formData.remarks.trim() ||
        isSubmitting ||
        isSavingDraft;



    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitDisabled) return;

        setIsSubmitting(true);

        try {
            const user = getLoggedInUser();
            const payload = {
                memorandumTo: formData.memorandumTo,
                receiptName: formData.otherRecipient,
                title: formData.title,
                memorandumDate: formData.dateOfMemorandum,
                dateOfMeeting: formData.dateOfMeeting,

                committeeId: formData.committeeId,
                committeeName: formData.committeeName,

                departmentId: formData.departmentId,
                departmentName: formData.departmentName,


                checkerEIN: formData.checkerEin,
                checkerName: formData.checkerName,

                makerEIN: user?.ein,
                makerName: user?.fullNameTitle,

                remarks: formData.remarks,
                referenceNo: formData.referenceNumber,
                commonOutwardNumber: formData.commonOutwardNumber,
                details: formData.details,
                status: "PENDING"
            };


            await api.post("/api/memorandums/record", payload);

            alert("Memorandum created successfully");
            onClose();

        } catch (err) {
            console.error(err);
            alert("Failed to save memorandum");
        } finally {
            setIsSubmitting(false);
        }
    };


    // const handleSaveDraft = () => {
    //     if (isSavingDraft || isSubmitting) return;

    //     setIsSavingDraft(true);

    //     // TODO: yaha draft save API / IndexedDB / kuch bhi baad mein
    //     setTimeout(() => {
    //         console.log("SAVE DRAFT:", formData);
    //         setIsSavingDraft(false);
    //         // draft ke baad modal band nahi kar rahe abhi
    //     }, 500);
    // };

    const handleSaveDraft = async () => {
        if (isSavingDraft || isSubmitting) return;

        setIsSavingDraft(true);

        try {
            const user = getLoggedInUser();
            const payload = {
                memorandumTo: formData.memorandumTo,
                receiptName: formData.otherRecipient,
                title: formData.title,
                memorandumDate: formData.dateOfMemorandum,
                dateOfMeeting: formData.dateOfMeeting,

                committeeId: formData.committeeId,
                committeeName: formData.committeeName,

                departmentId: formData.departmentId,
                departmentName: formData.departmentName,


                checkerEIN: formData.checkerEin,
                checkerName: formData.checkerName,


                makerEIN: user?.ein,
                makerName: user?.fullNameTitle,

                remarks: formData.remarks,
                referenceNo: formData.referenceNumber,
                commonOutwardNumber: formData.commonOutwardNumber,
                details: formData.details,
                status: "DRAFT"
            };


            await api.post("/api/memorandums/record", payload);

            alert("Draft saved");

        } catch (err) {
            console.error(err);
            alert("Draft save failed");
        } finally {
            setIsSavingDraft(false);
        }
    };

    const handleApprove = async () => {
        try {
            await api.post("/api/memorandums/workflow", {
                memorandumId: formData.memorandumId,
                status: "APPROVED"
            });

            alert("Memorandum Approved");
            onClose();
        } catch (e) {
            alert("Approval failed");
        }
    };

    const handleReject = async () => {
        if (!rejectRemark.trim()) {
            alert("Enter rejection remark");
            return;
        }

        try {
            await api.post("/api/memorandums/workflow", {
                memorandumId: formData.memorandumId,
                status: "REJECTED",
                rejectionRemarks: rejectRemark
            });

            alert("Memorandum Rejected");
            onClose();
        } catch (e) {
            alert("Rejection failed");
        }
    };

    const handleCancel = () => {
        // simple cancel: state reset + close
        setFormData(EMPTY_FORM);
        onClose && onClose();
    };

    const handleMinimizeClick = () => {
        onMinimize && onMinimize(formData);
    };

    // 🔴 IMPORTANT: hooks sab upar hain
    // abhi yaha conditional render safe hai
    if (!isOpen) {
        return null;
    }

    return (
        <div className="cm-memo-modal-backdrop">
            <div className="cm-memo-modal-shell">
                {/* HEADER */}
                <header className="cm-memo-modal-header">
                    <div>
                        <div className="cm-memo-modal-title">
                            Create Memorandum
                        </div>
                        <div className="cm-memo-modal-subtitle">
                            Fill the details to generate a centralized memorandum reference.
                        </div>
                    </div>

                    <div className="cm-memo-modal-window-controls">
                        <button
                            type="button"
                            className="cm-memo-modal-icon-btn cm-memo-modal-icon-btn--minimize"
                            title="Minimize"
                            onClick={handleMinimizeClick}
                        >
                            ▃
                        </button>
                        <button
                            type="button"
                            className="cm-memo-modal-icon-btn cm-memo-modal-icon-btn--close"
                            title="Close"
                            onClick={handleCancel}
                        >
                            ✕
                        </button>
                    </div>
                </header>

                {/* BODY */}
                <form onSubmit={handleSubmit}>
                    <div className="cm-memo-modal-body">
                        <div className="cm-memo-modal-grid">
                            {/* Memorandum To */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="memorandumTo">Memorandum To</label>
                                <select
                                    id="memorandumTo"
                                    name="memorandumTo"
                                    value={formData.memorandumTo}
                                    onChange={handleChange}
                                >
                                    <option value="">Select</option>
                                    <option value="MD & CEO">MD &amp; CEO</option>
                                    <option value="ED">ED</option>
                                    <option value="CGM">CGM</option>
                                    <option value="GM">GM</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Other Recipient (shown even if empty, UX simple for now) */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="otherRecipient">If Other, please specify</label>
                                <input
                                    id="otherRecipient"
                                    name="otherRecipient"
                                    type="text"
                                    value={formData.otherRecipient}
                                    onChange={handleChange}
                                    placeholder="Enter recipient name / designation"
                                />
                            </div>

                            {/* Title */}
                            <div className="cm-memo-modal-field cm-memo-modal-field--full">
                                <label htmlFor="title">Title of the Memorandum</label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter memorandum title"
                                />
                            </div>

                            {/* Date of Memorandum */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="dateOfMemorandum">
                                    Date of Memorandum
                                </label>
                                <input
                                    id="dateOfMemorandum"
                                    name="dateOfMemorandum"
                                    type="date"
                                    value={formData.dateOfMemorandum}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Date of Meeting */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="dateOfMeeting">Date of Meeting</label>
                                <input
                                    id="dateOfMeeting"
                                    name="dateOfMeeting"
                                    type="date"
                                    value={formData.dateOfMeeting}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Committee */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="committee">Committee</label>
                                <select
                                    value={formData.committeeId}
                                    onChange={(e) => {
                                        const selected = committees.find(
                                            c => c.committeeId == e.target.value
                                        );

                                        setFormData(prev => ({
                                            ...prev,
                                            committeeId: selected?.committeeId || "",
                                            committeeName: selected?.committeeName || ""
                                        }));
                                    }}
                                >
                                    <option value="">Select Committee</option>
                                    {committees.map(c => (
                                        <option key={c.committeeId} value={c.committeeId}>
                                            {c.committeeCode} - {c.committeeName}
                                        </option>

                                    ))}
                                </select>


                            </div>
                            {/* Department */}
                            <div className="cm-memo-modal-field">
                                <label>Department</label>
                                <select
                                    value={formData.departmentId}
                                    onChange={(e) => {
                                        const selected = departments.find(
                                            d => d.departmentId == e.target.value
                                        );

                                        setFormData(prev => ({
                                            ...prev,
                                            departmentId: selected?.departmentId || "",
                                            departmentName: selected?.departmentName || ""
                                        }));
                                    }}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(d => (
                                        <option key={d.departmentId} value={d.departmentId}>
                                            {d.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Checker */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="checker">Checker</label>
                                <select
                                    value={formData.checkerEin}
                                    onChange={(e) => {
                                        const selected = checkers.find(c => c.ein == e.target.value);

                                        setFormData(prev => ({
                                            ...prev,
                                            checkerEin: selected?.ein || "",
                                            checkerName: selected?.fullName || ""
                                        }));
                                    }}
                                >
                                    <option value="">Select Checker</option>
                                    {checkers.map(c => (
                                        <option key={c.ein} value={c.ein}>
                                            {c.fullName} (Grade {c.grade})
                                        </option>
                                    ))}
                                </select>


                            </div>

                            {/* Reference No. (optional manual override) */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="referenceNumber">Reference No. (optional)</label>
                                <input
                                    id="referenceNumber"
                                    name="referenceNumber"
                                    type="text"
                                    value={formData.referenceNumber}
                                    onChange={handleChange}
                                    placeholder="Auto-generated if left blank"
                                />
                            </div>

                            {/* Common Outward Number */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="commonOutwardNumber">
                                    Common Outward No. (if any)
                                </label>
                                <input
                                    id="commonOutwardNumber"
                                    name="commonOutwardNumber"
                                    type="text"
                                    value={formData.commonOutwardNumber}
                                    onChange={handleChange}
                                    placeholder="Enter common outward / dispatch no."
                                />
                            </div>

                            {/* Details */}
                            <div className="cm-memo-modal-field cm-memo-modal-field--full">
                                <label htmlFor="details">Details</label>
                                <textarea
                                    id="details"
                                    name="details"
                                    value={formData.details}
                                    onChange={handleChange}
                                    placeholder="Key details of the memorandum, brief description of proposal / note."
                                />
                            </div>

                            {/* Remarks */}
                            <div className="cm-memo-modal-field cm-memo-modal-field--full">
                                <label htmlFor="remarks">Remarks</label>
                                <textarea
                                    id="remarks"
                                    name="remarks"
                                    value={formData.remarks}
                                    onChange={handleChange}
                                    placeholder="Mandatory remarks for all submissions."
                                />
                            </div>
                        </div>
                    </div>

                    {/* FOOTER */}
                    <footer className="cm-memo-modal-footer">

                        {!isCheckerUser && (
                            <>
                                <button
                                    type="button"
                                    className="cm-memo-modal-btn cm-memo-modal-btn--ghost"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>

                                {!isEditMode && (
                                    <button
                                        type="button"
                                        className="cm-memo-modal-btn cm-memo-modal-btn--secondary"
                                        onClick={handleSaveDraft}
                                        disabled={isSavingDraft || isSubmitting}
                                    >
                                        {isSavingDraft ? "Saving…" : "Save as Draft"}
                                    </button>
                                )}


                                {!isFinalStatus && (
                                    <button
                                        type="submit"
                                        className="cm-memo-modal-btn cm-memo-modal-btn--primary"
                                        disabled={isPending || isSubmitting}
                                    >
                                        {isSubmitting ? "Submitting…" : "Submit"}
                                    </button>
                                )}

                            </>
                        )}

                        {isCheckerUser && (
                            <>
                                <textarea
                                    className="cm-memo-reject-remark"
                                    placeholder="Enter rejection remark (mandatory for reject)"
                                    value={rejectRemark}
                                    onChange={(e) => setRejectRemark(e.target.value)}
                                />

                                <button
                                    type="button"
                                    className="cm-memo-modal-btn cm-memo-modal-btn--danger"
                                    onClick={handleReject}
                                >
                                    Reject
                                </button>

                                <button
                                    type="button"
                                    className="cm-memo-modal-btn cm-memo-modal-btn--primary"
                                    onClick={handleApprove}
                                >
                                    Approve
                                </button>
                            </>
                        )}

                    </footer>

                </form>
            </div>
        </div>
    );
};

export default MemorandumModal;