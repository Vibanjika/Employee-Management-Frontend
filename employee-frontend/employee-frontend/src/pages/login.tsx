import { FormEvent, useState } from "react";
import { useRouter } from "next/router";
import { api } from "@/lib/api";
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if(!sent) {
        await api("/auth/request-otp", { method: "POST", body: JSON.stringify({ email }) });
        setSent(true);
      } else {
        const r = await api<{ token: string }>("/auth/verify-otp", {
          method: "POST",
          body: JSON.stringify({ email, code }),
        });
        localStorage.setItem("token", r.token);
        router.push("/employees");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="wrap" style={{ maxWidth: 420, marginTop: 80 }}>
      <form className="card" onSubmit={submit}>
        <h2>Employee Management</h2>
        <p className="muted">{sent ? `Enter the 6-digit code sent to ${email}` : "Log in with your email"}</p>
        {!sent ? (
          <>
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </>
        ) : (
          <>
            <label>One-time code</label>
            <input required inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
          </>
        )}
        {error && <p className="err">{error}</p>}
        <div className="actions">
          <button disabled={busy}>{sent ? "Verify & log in" : "Send code"}</button>
          {sent && (
            <button type="button" className="secondary" onClick={() => { setSent(false); setCode(""); }}>
              Change email
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
