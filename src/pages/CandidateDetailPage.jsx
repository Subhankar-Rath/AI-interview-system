import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sessionsAPI } from '../lib/api';

export default function CandidateDetailPage() {
  const { sessionId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      sessionsAPI.get(sessionId).then(res => {
        setData(res);
        setLoading(false);
      }).catch(console.error);
    }
  }, [sessionId]);

  if (loading) return <div className="min-h-screen bg-[#0d1117] flex justify-center items-center text-white">Loading Session...</div>;
  if (!data || !data.session) return <div className="min-h-screen bg-[#0d1117] flex justify-center items-center text-white">Session not found</div>;

  const { session, answers, report } = data;

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] pt-24 px-8 pb-16">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-[#161b22] border border-[#30363d] p-6 rounded-xl flex justify-between items-center">
           <div>
             <h1 className="text-2xl font-bold text-white mb-2">{session.job_role} Interview</h1>
             <p className="text-[#8b949e]">Started: {new Date(session.started_at).toLocaleString()}</p>
             <p className="text-[#8b949e]">Status: <span className="text-white capitalize">{session.status}</span></p>
           </div>
           {report && (
             <Link to={`/feedback/${session.id}`} className="px-6 py-3 bg-[#238636] hover:bg-[#2ea043] text-white rounded-lg font-bold">
               View Full Report
             </Link>
           )}
        </div>

        <h2 className="text-xl font-bold text-white pt-4 border-t border-[#30363d]">Answers ({answers.length}/10)</h2>
        <div className="space-y-4">
           {answers.map(ans => (
             <div key={ans.id} className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl">
               <div className="flex justify-between items-start mb-3 border-b border-[#30363d] pb-3">
                 <h3 className="font-semibold text-white">Q{ans.q_number}. {ans.questions?.text || 'Unknown Question'}</h3>
                 {ans.score && <span className="text-[#58a6ff] font-mono shrink-0 ml-4 font-bold">{ans.score}/10</span>}
               </div>
               <div className="text-[#8b949e] italic mb-4">"{ans.transcript}"</div>
               {ans.feedback && (
                 <div className="bg-[#0d1117] p-3 rounded border border-[#1a3a2c] text-[#3fb950] text-sm mt-3">
                   <strong>AI Feedback:</strong> {ans.feedback}
                 </div>
               )}
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
