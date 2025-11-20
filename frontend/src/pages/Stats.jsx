import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../lib/api";
import Header from "../components/Header";
import CopyButton from "../components/CopyButton";

export default function Stats(){
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_HOST = import.meta.env.VITE_API || "";

  useEffect(() => {
    setLoading(true);
    client.get(`/api/links/${code}`)
      .then(res => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="max-w-3xl mx-auto p-4">
        <div className="bg-white p-6 rounded shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold">Stats: {code}</h1>
              <p className="text-sm text-slate-500">Overview and metadata</p>
            </div>
            <div>
              <Link to="/" className="text-sm text-blue-600">Back</Link>
            </div>
          </div>

          {loading ? (
            <p className="mt-4">Loading...</p>
          ) : data ? (
            <div className="mt-4 grid gap-3">
              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-600">Short URL</div>
                <div className="font-medium">{API_HOST}/{data.code}</div>
                <CopyButton text={`${API_HOST}/${data.code}`} />
              </div>
              <div>
                <div className="text-sm text-slate-600">Target URL</div>
                <a href={data.url} target="_blank" rel="noreferrer" className="block font-medium text-blue-600">
                  {data.url}
                </a>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-slate-600">Clicks</div>
                  <div className="font-medium">{data.total_clicks || 0}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-600">Last clicked</div>
                  <div className="font-medium">{data.last_clicked ? new Date(data.last_clicked).toLocaleString() : "Never"}</div>
                </div>
              </div>

              <details className="mt-2 p-2 bg-slate-50 rounded">
                <summary className="cursor-pointer">Raw data</summary>
                <pre className="text-xs mt-2">{JSON.stringify(data, null, 2)}</pre>
              </details>
            </div>
          ) : (
            <p className="mt-4 text-red-600">Link not found</p>
          )}

        </div>
      </main>
    </div>
  );
}
