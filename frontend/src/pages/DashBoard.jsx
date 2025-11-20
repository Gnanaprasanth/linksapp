import React, { useEffect, useState } from "react";
import client from "../lib/api";
import Header from "../components/Header";
import CopyButton from "../components/CopyButton";
import { Link } from "react-router-dom";

function validateCode(code){
  if(!code) return { ok: true }; // optional custom code
  const re = /^[A-Za-z0-9]{6,8}$/;
  return { ok: re.test(code), msg: "Codes must be 6-8 chars, letters and numbers only" };
}

export default function Dashboard(){
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ url: "", code: "" });
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const API_HOST = import.meta.env.VITE_API || "";

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await client.get("/api/links");
      setLinks(res.data);
    } catch (e) {
      console.error(e);
      setError("Failed to load links");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchLinks(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    const { url, code } = form;

    if(!url) { setError("URL is required"); return; }
    try {
      new URL(url);
    } catch {
      setError("Invalid URL");
      return;
    }

    const v = validateCode(code);
    if(!v.ok) { setError(v.msg); return; }

    setAdding(true);
    try {
      await client.post("/api/links", { url, code: code || undefined });
      setForm({ url: "", code: "" });
      await fetchLinks();
    } catch (err) {
      if (err?.response?.status === 409) setError("Custom code already exists");
      else setError(err?.response?.data?.error || "Failed to add link");
    } finally { setAdding(false); }
  };

  const handleDelete = async (code) => {
    if(!confirm(`Delete link ${code}?`)) return;
    try {
      await client.delete(`/api/links/${code}`);
      setLinks(l => l.filter(x => x.code !== code));
    } catch {
      alert("Delete failed");
    }
  };

  const filtered = links.filter(l =>
    l.code.toLowerCase().includes(query.toLowerCase()) ||
    l.url.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="max-w-5xl mx-auto p-4">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>

          <form onSubmit={handleAdd} className="grid gap-2 sm:grid-cols-3">
            <input
              className="border rounded px-3 py-2 col-span-2"
              placeholder="Long URL (https://example.com/...)"
              value={form.url}
              onChange={e => setForm({...form, url: e.target.value})}
            />
            <input
              className="border rounded px-3 py-2"
              placeholder="Custom code (optional)"
              value={form.code}
              onChange={e => setForm({...form, code: e.target.value})}
            />
            <div className="sm:col-span-3 flex items-center gap-2 mt-2">
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-60"
                disabled={adding}
                type="submit"
              >
                {adding ? "Adding..." : "Add Link"}
              </button>
              <div className="ml-auto">
                <input
                  className="border rounded px-3 py-2"
                  placeholder="Search by code or url..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
            </div>
            {error && <p className="text-red-600 mt-2">{error}</p>}
          </form>
        </div>

        <div className="mt-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-medium mb-3">Links</h2>

            {loading ? (
              <p>Loading...</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-slate-500">No links yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-600 border-b">
                      <th className="py-2">Short</th>
                      <th className="py-2">Target</th>
                      <th className="py-2">Clicks</th>
                      <th className="py-2">Last clicked</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(link => (
                      <tr key={link.code} className="border-b">
                        <td className="py-2 align-top">
                          <div className="flex items-center gap-2">
                            <a
                              href={`${API_HOST}/${link.code}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 font-medium"
                            >
                              {link.code}
                            </a>
                            <Link to={`/code/${link.code}`} className="text-xs text-slate-500">stats</Link>
                          </div>
                        </td>
                        <td className="py-2 truncate-ellipsis max-w-[28rem]">{link.url}</td>
                        <td className="py-2">{link.total_clicks || 0}</td>
                        <td className="py-2">{link.last_clicked ? new Date(link.last_clicked).toLocaleString() : "—"}</td>
                        <td className="py-2 flex gap-2">
                          <CopyButton text={`${API_HOST}/${link.code}`} />
                          <button onClick={() => handleDelete(link.code)} className="text-red-600 text-sm">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
