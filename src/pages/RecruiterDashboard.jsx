import { useEffect, useState } from 'react';
import { reportsAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Link, Navigate } from 'react-router-dom';

export default function RecruiterDashboard() {
  const { isRecruiter, loading: authLoading } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isRecruiter) return;
    reportsAPI.getAll()
      .then(({ reports }) => { setReports(reports); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, [isRecruiter]);

  // Wait for auth to finish resolving before redirecting
  if (authLoading) return null;
  if (!isRecruiter) return <Navigate to="/dashboard" replace />;

  if (loading) return (
    <div className="min-h-screen bg-[#0d1117] flex justify-center items-center text-white pt-16">
      Loading candidates...
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] pt-24 px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Recruiter Dashboard</h1>

        {reports.length === 0 ? (
          <p className="text-[#8b949e]">No completed interviews yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map(r => (
              <div key={r.id} className="bg-[#161b22] border border-[#30363d] p-6 rounded-xl flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">
                    {r.sessions?.profiles?.name || 'Unknown Candidate'}
                  </h3>
                  <p className="text-[#8b949e] text-sm mb-4">{r.sessions?.profiles?.email}</p>
                  <div className="bg-[#0d1117] border border-[#30363d] rounded p-3 mb-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span>Role</span> <span className="text-white">{r.sessions?.job_role}</span></div>
                    <div className="flex justify-between"><span>Grade</span> <span className="text-[#3fb950] font-bold">{r.grade}</span></div>
                    <div className="flex justify-between"><span>Score</span> <span className="text-[#58a6ff] font-bold">{r.overall_score}/10</span></div>
                    <div className="flex justify-between"><span>Recommendation</span> <span className="text-[#d29922] font-semibold">{r.hire_recommendation}</span></div>
                  </div>
                </div>
                <Link
                  to={`/session/${r.session_id}`}
                  className="text-center w-full py-2 bg-[#21262d] hover:bg-[#30363d] rounded-lg transition-colors font-semibold text-white text-sm"
                >
                  View Full Session
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
