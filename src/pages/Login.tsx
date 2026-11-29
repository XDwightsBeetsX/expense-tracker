import { ArrowRight, Command, LockKeyhole } from "lucide-react";

type LoginProps = {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: () => Promise<void>;
  loading: boolean;
  error: string;
};

export default function Login({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onLogin,
  loading,
  error,
}: LoginProps) {
  return (
    <main className="login-page">
      <section className="login-visual">
        <a className="brand login-brand" href="#" aria-label="Ledgerly home" data-tooltip="Ledgerly home">
          <span className="brand-mark"><Command size={19} strokeWidth={2.5} /></span>
          <span>ledgerly<span className="brand-period">.</span></span>
        </a>
      </section>
      <section className="login-side">
        <div className="login-form-wrap">
          <div className="login-icon"><LockKeyhole size={20} /></div>
          <h2>Sign in to your account</h2>
          <p className="login-subtitle">Enter your details to continue to your dashboard.</p>
          <form onSubmit={(event) => { event.preventDefault(); void onLogin(); }}>
            <label className="form-label" htmlFor="username">Username</label>
            <input id="username" className="form-input" type="text" placeholder="Your username" value={username} onChange={(event) => onUsernameChange(event.target.value)} />
            <div className="password-label-row"><label className="form-label" htmlFor="password">Password</label><a href="#forgot">Forgot password?</a></div>
            <input id="password" className="form-input" type="password" placeholder="Enter your password" value={password} onChange={(event) => onPasswordChange(event.target.value)} />
            {error && <p className="login-error" role="alert">{error}</p>}
            <button className="sign-in-button" type="submit" disabled={loading}>{loading ? "Signing in…" : "Continue"} {!loading && <ArrowRight size={17} />}</button>
          </form>
        </div>
        <div className="login-side-footer"><span>© 2026 Ledgerly, Inc.</span><a href="#help">Need help?</a></div>
      </section>
    </main>
  );
}
