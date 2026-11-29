import { X } from "lucide-react";

type AccountDetailsModalProps = {
  username: string;
  companyName: string;
  onClose: () => void;
};

export default function AccountDetailsModal({ username, companyName, onClose }: AccountDetailsModalProps) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
        <div className="modal-header">
          <h2 id="account-modal-title">Account details</h2>
          <button className="modal-close" type="button" aria-label="Close dialog" data-tooltip="Close" onClick={onClose} autoFocus>
            <X size={18} />
          </button>
        </div>
        <div className="modal-fields">
          <label className="account-field">
            <span>USERNAME</span>
            <input value={username} readOnly />
          </label>
          <div className="account-field">
            <span>PASSWORD</span>
            <div className="account-field-value masked-password" aria-label="Password hidden for security">••••••••</div>
          </div>
          <label className="account-field">
            <span>COMPANY NAME</span>
            <input value={companyName} readOnly />
          </label>
        </div>
        <div className="modal-footer">
          <button type="button" className="modal-cancel" onClick={onClose}>CANCEL</button>
          <span>Editing coming later</span>
        </div>
      </section>
    </div>
  );
}
