import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Cpu,
  UploadCloud,
  Target,
  Users,
  Search,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  LogOut
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('jwt_token');
  const recruiterName = localStorage.getItem('recruiter_name') || 'Recruiter';

  const [candidates, setCandidates] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [minExpFilter, setMinExpFilter] = useState('');

  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [file, setFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState(null);

  const [selectedCandId, setSelectedCandId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [matchError, setMatchError] = useState('');
  const [matchLoading, setMatchLoading] = useState(false);

  const authHeader = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('recruiter_name');
    navigate('/login');
  };

  const formatExperience = (years) => {
    const exp = Number(years || 0);
    if (exp <= 0) return 'Fresher';
    if (exp === 1) return '1 yr';
    return `${exp} yrs`;
  };

  const loadCandidates = async (skill = skillFilter, minExp = minExpFilter) => {
    try {
      let url = `${API_BASE}/resumes/all`;
      if (skill || minExp) {
        url = `${API_BASE}/resumes/search?skill=${encodeURIComponent(skill)}&minExp=${minExp || 0}`;
      }
      const res = await axios.get(url, authHeader());
      setCandidates(res.data || []);
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const handleResetFilters = () => {
    setSkillFilter('');
    setMinExpFilter('');
    loadCandidates('', '');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('Select a PDF file.');

    setUploadLoading(true);
    setUploadMessage(null);

    const formData = new FormData();
    formData.append('name', candName);
    formData.append('email', candEmail);
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_BASE}/resumes/upload`, formData, authHeader());
      setUploadMessage({
        type: 'success',
        text: `Candidate profile saved successfully!${res.data?.profileId ? ` (ID: ${res.data.profileId})` : ''}`
      });
      setCandName('');
      setCandEmail('');
      setFile(null);

      const fileInput = document.getElementById('pdf-file-input');
      if (fileInput) fileInput.value = '';

      loadCandidates();
    } catch (err) {
      const msg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message || err.message;
      setUploadMessage({
        type: 'error',
        text: `Upload failed: ${msg}`
      });
    } finally {
      setUploadLoading(false);
    }
  };

  const handleMatch = async () => {
    if (!selectedCandId || !jobDescription.trim()) {
      return setMatchError('Select a candidate profile and paste a job description.');
    }

    setMatchLoading(true);
    setMatchResult(null);
    setMatchError('');

    try {
      const res = await axios.post(
        `${API_BASE}/resumes/match-job`,
        {
          candidateId: Number(selectedCandId),
          jobDescription: jobDescription
        },
        authHeader()
      );
      setMatchResult(res.data);
    } catch (err) {
      const msg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message || err.message;
      setMatchError(`Job match evaluation failed: ${msg}`);
    } finally {
      setMatchLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/30">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base text-white">IntelliHire ATS</h1>
              <p className="text-[11px] text-slate-400">AI-Powered Resume Screener</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
              {recruiterName}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-950/70 border border-rose-500/30 px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 text-indigo-400">
                <UploadCloud className="w-5 h-5" />
                <h3 className="font-semibold text-white">Upload Candidate Resume</h3>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Candidate Name</label>
                  <input
                    type="text"
                    value={candName}
                    onChange={(e) => setCandName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={candEmail}
                    onChange={(e) => setCandEmail(e.target.value)}
                    placeholder="e.g. aarav@example.com"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Resume File (PDF)</label>
                  <input
                    id="pdf-file-input"
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files[0] || null)}
                    required
                    className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-800 file:text-indigo-400 hover:file:bg-slate-700 cursor-pointer"
                  />
                  {file && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={uploadLoading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 disabled:opacity-50 text-white font-medium py-2 rounded-lg text-sm transition cursor-pointer"
                >
                  {uploadLoading ? 'Extracting & Parsing (Groq AI)...' : 'Upload & Parse PDF'}
                </button>
              </form>
            </div>

            {uploadMessage && (
              <div
                className={`mt-4 p-3 rounded-lg border text-xs flex items-center gap-2 ${
                  uploadMessage.type === 'success'
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}
              >
                {uploadMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{uploadMessage.text}</span>
              </div>
            )}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 text-emerald-400">
                <Target className="w-5 h-5" />
                <h3 className="font-semibold text-white">ATS Job Description Matcher</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Select Candidate Profile</label>
                  <select
                    value={selectedCandId}
                    onChange={(e) => {
                      setSelectedCandId(e.target.value);
                      setMatchResult(null);
                      setMatchError('');
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="">Choose profile to match...</option>
                    {candidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.candidateName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Job Description Requirements</label>
                  <textarea
                    rows="3"
                    value={jobDescription}
                    onChange={(e) => {
                      setJobDescription(e.target.value);
                      setMatchResult(null);
                      setMatchError('');
                    }}
                    placeholder="Paste target job requirements (e.g. Java, Spring Boot, MySQL, REST APIs)..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <button
                  onClick={handleMatch}
                  disabled={matchLoading}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 disabled:opacity-50 text-white font-medium py-2 rounded-lg text-sm transition cursor-pointer"
                >
                  {matchLoading ? 'Evaluating with Groq LLM...' : 'Run ATS Match Engine'}
                </button>
              </div>
            </div>

            {matchError && (
              <div className="mt-4 p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{matchError}</span>
              </div>
            )}

            {matchResult && (
              <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Score</span>
                  <span className="text-2xl font-black text-emerald-400">{matchResult.matchPercentage}%</span>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-1">Matching Skills:</span>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.matchingSkills?.length > 0 ? (
                      matchResult.matchingSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-[11px] px-2 py-0.5 rounded"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs">None identified</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-1">Missing Skills:</span>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.missingSkills?.length > 0 ? (
                      matchResult.missingSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="bg-rose-950/80 border border-rose-500/30 text-rose-300 text-[11px] px-2 py-0.5 rounded"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs">None</span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">AI Feedback:</span>
                  <p className="text-xs text-slate-300 leading-relaxed">{matchResult.feedback}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-indigo-400">
              <Users className="w-5 h-5" />
              <h3 className="font-semibold text-white">Candidate Talent Pool</h3>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by skill..."
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <input
                type="number"
                min="0"
                placeholder="Min Exp"
                value={minExpFilter}
                onChange={(e) => setMinExpFilter(e.target.value)}
                className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition"
              />

              <button
                onClick={() => loadCandidates()}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
              >
                Filter
              </button>
              <button
                onClick={handleResetFilters}
                className="p-1.5 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                title="Reset filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Experience</th>
                  <th className="px-4 py-3">Extracted Skills</th>
                  <th className="px-4 py-3">Education</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950">
                {candidates.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-slate-500">
                      No candidate records match current criteria.
                    </td>
                  </tr>
                ) : (
                  candidates.map((candidate, index) => (
                    <tr key={candidate.id} className="hover:bg-slate-900/40 transition">
                      <td className="px-4 py-3 font-mono text-slate-500">{index + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{candidate.candidateName}</div>
                        <div className="text-slate-400 text-[11px]">{candidate.candidateEmail}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[11px]">
                          {formatExperience(candidate.yearsOfExperience)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-md">
                          {(candidate.extractedSkills || '')
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((skill, idx) => (
                              <span
                                key={idx}
                                className="bg-slate-800 border border-slate-700/60 text-slate-300 text-[11px] px-2 py-0.5 rounded"
                              >
                                {skill}
                              </span>
                            ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                        {candidate.education || 'Not specified'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}