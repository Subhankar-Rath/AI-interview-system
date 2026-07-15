import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { reportsAPI } from '../lib/api';

export default function FeedbackPage() {
  const { sessionId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      reportsAPI.get(sessionId).then(({ report }) => {
        setReport(report);
        setLoading(false);
      }).catch(console.error);
    }
  }, [sessionId]);

  if (loading) return <div className="min-h-screen bg-[#0d1117] flex justify-center items-center text-white">Loading Report...</div>;
  if (!report) return <div className="min-h-screen bg-[#0d1117] flex justify-center items-center text-white">Report not found</div>;

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] pt-24 px-8 pb-16">
      <div className="max-w-4xl mx-auto bg-[#161b22] border border-[#30363d] rounded-xl p-8">
        <h1 className="text-3xl font-bold text-white mb-6">Interview Feedback Report</h1>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
           <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] text-center">
             <div className="text-[#8b949e] text-sm mb-1">Overall</div>
             <div className="text-3xl font-black text-white">{report.overall_score}/10</div>
           </div>
           <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] text-center">
             <div className="text-[#8b949e] text-sm mb-1">Grade</div>
             <div className="text-3xl font-black text-[#3fb950]">{report.grade}</div>
           </div>
           <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] text-center">
             <div className="text-[#8b949e] text-sm mb-1">Technical</div>
             <div className="text-3xl font-black text-[#58a6ff]">{report.technical_score}/10</div>
           </div>
           <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] text-center">
             <div className="text-[#8b949e] text-sm mb-1">Recommendation</div>
             <div className="font-bold text-[#d29922] mt-2">{report.hire_recommendation}</div>
           </div>
        </div>

        <div className="mb-8">
           <h2 className="text-xl font-bold text-white mb-3">Summary</h2>
           <p className="text-[#8b949e] leading-relaxed">{report.summary}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
           <div className="bg-[#0d1117] p-5 rounded-lg border border-[#30363d]">
             <h3 className="text-[#3fb950] font-bold mb-3 flex items-center gap-2">✓ Strengths</h3>
             <ul className="space-y-2 list-disc list-inside text-sm">
               {report.strengths.map((s, i) => <li key={i}>{s}</li>)}
             </ul>
           </div>
           <div className="bg-[#0d1117] p-5 rounded-lg border border-[#30363d]">
             <h3 className="text-[#d29922] font-bold mb-3 flex items-center gap-2">⚠ Areas to Improve</h3>
             <ul className="space-y-2 list-disc list-inside text-sm">
               {report.improvements.map((s, i) => <li key={i}>{s}</li>)}
             </ul>
           </div>
        </div>

        <h2 className="text-xl font-bold text-white mb-4">Question Breakdown</h2>
        <div className="space-y-4">
          {report.per_question.map((q, i) => (
            <div key={i} className="bg-[#0d1117] border border-[#30363d] rounded-lg p-5">
              <div className="flex gap-4 justify-between items-start mb-2">
                 <h4 className="text-white font-semibold">Q{q.q_number}. {q.question}</h4>
                 <span className="font-mono text-[#58a6ff] shrink-0">{q.score}/10</span>
              </div>
              <p className="text-sm text-[#8b949e]">{q.brief}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
