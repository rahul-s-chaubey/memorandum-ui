// src/components/MemorandumModal.jsx
import React, { useState, useEffect } from "react";
import "../styles/memorandum.css"; // ya jo bhi tumne css file ka naam rakha hai

const EMPTY_FORM = {
    memorandumTo: "",
    otherRecipient: "",
    title: "",
    dateOfMemorandum: "",
    dateOfMeeting: "",
    details: "",
    committee: "",
    checker: "",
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

    // jab modal open ho ya initialData change ho, form set karo
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    ...EMPTY_FORM,
                    ...initialData,
                });
            } else {
                setFormData(EMPTY_FORM);
            }
        }
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const isSubmitDisabled =
        !formData.memorandumTo ||
        !formData.title.trim() ||
        !formData.dateOfMemorandum ||
        !formData.committee ||
        !formData.checker ||
        !formData.remarks.trim() ||
        isSubmitting ||
        isSavingDraft;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isSubmitDisabled) return;

        setIsSubmitting(true);

        // TODO: yaha actual API call aayega
        setTimeout(() => {
            console.log("SUBMIT MEMO:", formData);
            setIsSubmitting(false);
            onClose && onClose();
        }, 600);
    };

    const handleSaveDraft = () => {
        if (isSavingDraft || isSubmitting) return;

        setIsSavingDraft(true);

        // TODO: yaha draft save API / IndexedDB / kuch bhi baad mein
        setTimeout(() => {
            console.log("SAVE DRAFT:", formData);
            setIsSavingDraft(false);
            // draft ke baad modal band nahi kar rahe abhi
        }, 500);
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
                                    id="committee"
                                    name="committee"
                                    value={formData.committee}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Committee</option>
                                    <option value="ALCO">ALCO</option>
                                    <option value="Credit Committee">Credit Committee</option>
                                    <option value="IT Steering">IT Steering</option>
                                    {/* baaki committee yaha add kar sakte ho */}
                                </select>
                            </div>

                            {/* Checker */}
                            <div className="cm-memo-modal-field">
                                <label htmlFor="checker">Checker</label>
                                <input
                                    id="checker"
                                    name="checker"
                                    type="text"
                                    value={formData.checker}
                                    onChange={handleChange}
                                    placeholder="Approving official / checker"
                                />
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
                        <button
                            type="button"
                            className="cm-memo-modal-btn cm-memo-modal-btn--ghost"
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="cm-memo-modal-btn cm-memo-modal-btn--secondary"
                            onClick={handleSaveDraft}
                            disabled={isSavingDraft || isSubmitting}
                        >
                            {isSavingDraft ? "Saving…" : "Save as Draft"}
                        </button>

                        <button
                            type="submit"
                            className="cm-memo-modal-btn cm-memo-modal-btn--primary"
                            disabled={isSubmitDisabled}
                        >
                            {isSubmitting ? "Submitting…" : "Submit"}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
};

export default MemorandumModal;