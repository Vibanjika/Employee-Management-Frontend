import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { api, Employee } from "@/lib/api";

const empty = { name: "", employee_id: "", department: "", position: "", phone: "" };
const fields: { key: keyof typeof empty; label: string; required: boolean }[] = [
  { key: "name", label: "Full name", required: true },
  { key: "employee_id", label: "Employee ID", required: true },
  { key: "department", label: "Department", required: true },
  { key: "position", label: "Position", required: true },
  { key: "phone", label: "Phone", required: false },
];
export default function Employees() {
  const router = useRouter();
  const [list, setList] = useState<Employee[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { setList(await api<Employee[]>("/employees")); }
    catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => {
    if (!localStorage.getItem("token")) { router.replace("/login"); return; }
    load();
  }, [load, router]);
  function startEdit(emp: Employee) {
    setForm({ name: emp.name, employee_id: emp.employee_id, department: emp.department, position: emp.position, phone: emp.phone ?? "" });
    setEditingId(emp.id);
    setShowForm(true);
  }
  function reset() { setForm(empty); setEditingId(null); setShowForm(false); setError(""); }
  async function save(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api(editingId ? `/employees/${editingId}` : "/employees", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      reset();
      load();
    } catch (err) { setError((err as Error).message); }
  }
  async function remove(emp: Employee) {
    if (!confirm(`Delete ${emp.name}?`)) return;
    try { await api(`/employees/${emp.id}`, { method: "DELETE" }); load(); }
    catch (err) { setError((err as Error).message); }
  }
  return (
    <div className="wrap">
      <div className="row" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Employees ({list.length})</h2>
        <div className="actions">
          <button onClick={() => { reset(); setShowForm(true); }}>+ Add employee</button>
          <button className="secondary" onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}>Log out</button>
        </div>
      </div>

      {showForm && (
        <form className="card" onSubmit={save}>
          <h3>{editingId ? "Edit employee" : "New employee"}</h3>
          <div className="grid">
            {fields.map((f) => (
              <div key={f.key}>
                <label>{f.label}{f.required && " *"}</label>
                <input required={f.required} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="actions">
            <button>{editingId ? "Save changes" : "Create"}</button>
            <button type="button" className="secondary" onClick={reset}>Cancel</button>
          </div>
        </form>
      )}

      {error && <p className="err">{error}</p>}
      {list.length === 0 && <p className="muted">No employees yet.</p>}

      {list.map((emp) => (
        <div className="card" key={emp.id}>
          <div className="row">
            <div>
              <strong>{emp.name}</strong> <span className="muted">· {emp.employee_id}</span>
              <div className="muted">{emp.position}, {emp.department}{emp.phone ? ` · ${emp.phone}` : ""}</div>
            </div>
            <div className="actions">
              <button className="secondary" onClick={() => startEdit(emp)}>Edit</button>
              <button className="danger" onClick={() => remove(emp)}>Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}