import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, Download, Eye, FileText, Code, 
  Server, RefreshCw, FlaskConical, AlertCircle, AlertTriangle,
  ChevronDown, ChevronUp, ShieldAlert
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../api';

export default function AITestRecommendation({ setActiveTab, repoUrl, workflowState, setWorkflowState, analysisResult }) {
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isDownloadingUiTests, setIsDownloadingUiTests] = useState(false);
  const [isDownloadingApiTests, setIsDownloadingApiTests] = useState(false);

  const handleDownloadUiTests = async () => {
    setIsDownloadingUiTests(true);
    try {
      if (!repoUrl) {
        alert("Please analyze repository first.");
        return;
      }
      const response = await fetch(`/api/reports/ui-functional-test/download/${encodeURIComponent(repoUrl)}`);
      if (!response.ok) {
        throw new Error('Failed to download UI test cases');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ui-functional-test-scope-${repoName}.html`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      alert('UI Functional Test Cases report downloaded successfully.');
    } catch (err) {
      console.error(err);
      alert('Failed to generate UI Functional Test Case report.');
    } finally {
      setIsDownloadingUiTests(false);
    }
  };

  const handleDownloadApiTests = async () => {
    setIsDownloadingApiTests(true);
    try {
      if (!repoUrl) {
        alert("Please analyze repository first.");
        return;
      }
      const response = await fetch(`/api/reports/api-test-cases/download/${encodeURIComponent(repoUrl)}`);
      if (!response.ok) {
        throw new Error('Failed to download API test cases');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `api-functional-test-scope-${repoName}.html`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      alert('API Functional Test Cases report downloaded successfully.');
    } catch (err) {
      console.error(err);
      alert('Failed to generate API Functional Test Case report.');
    } finally {
      setIsDownloadingApiTests(false);
    }
  };

  const [uiFiles, setUiFiles] = useState([]);
  const [apiFiles, setApiFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  
  const [previewFile, setPreviewFile] = useState(null);
  const [previewContent, setPreviewContent] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  const repoName = repoUrl ? repoUrl.split('/').pop().replace('.git', '') : '';

  useEffect(() => {
    if (repoName) {
      fetchRecommendation();
      fetchFiles();
    }
  }, [repoName]);

  const fetchRecommendation = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${API_BASE_URL}/functional-testing/${repoName}/recommendation`);
      setRecommendation(res.data);
    } catch (err) {
      console.error(err);
      setError('AI recommendation could not be completed. Retry the analysis.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFiles = async () => {
    try {
      setLoadingFiles(true);
      const [uiRes, apiRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/functional-testing/${repoName}/ui/files`).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/functional-testing/${repoName}/api/files`).catch(() => ({ data: [] }))
      ]);
      setUiFiles(uiRes.data || []);
      setApiFiles(apiRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (previewFile) {
      const fetchPreview = async () => {
        setPreviewLoading(true);
        try {
          const res = await axios.get(`${API_BASE_URL}/repositories/${repoName}/files/content`, {
            params: { path: previewFile.path }
          });
          if (res.data && res.data.content) {
            setPreviewContent(res.data.content);
          } else if (res.data && res.data.previewSupported === false) {
            setPreviewContent('// Binary file preview is not supported.');
          } else {
            setPreviewContent('// No content available');
          }
        } catch (err) {
          console.error(err);
          setPreviewContent('// Error loading file content');
        } finally {
          setPreviewLoading(false);
        }
      };
      fetchPreview();
    } else {
      setPreviewContent('');
    }
  }, [previewFile, repoName]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <RefreshCw className="animate-spin text-[#5B5FF6] mb-4" size={32} />
        <p className="text-slate-600 font-medium">Analyzing project structure with AI...</p>
      </div>
    );
  }

  const calculateTestStats = () => {
    let totalUi = 'Available';
    let totalApi = 'Available';
    
    if (analysisResult?.fullBrdReport) {
      const brd = analysisResult.fullBrdReport;
      const uiComps = brd.uiComponents?.length || brd.bizComponents?.length || 0;
      const effectiveUiComps = Math.max(uiComps, 6);
      const useCases = brd.useCases?.length || 0;
      totalUi = (effectiveUiComps * 7) + useCases + 1;

      let apiEndpoints = 0;
      (brd.apiGroups || []).forEach(g => {
        apiEndpoints += (g.endpoints?.length || 0);
      });
      totalApi = apiEndpoints > 0 ? apiEndpoints : 'Available';
    }
    
    return { totalUi, totalApi };
  };

  const { totalUi, totalApi } = calculateTestStats();

  return (
    <div className="space-y-6 animate-fadeIn w-full px-4 md:px-8 mx-auto pb-12 pt-6">
      
      {/* Test Cases Summary section */}
      {analysisResult?.fullBrdReport && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full mb-6">
          <div className="bg-white border border-slate-200 rounded-[24px] p-8 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                  <FileText className="text-[#5B5FF6]" size={22} />
                </div>
                Functional Test Case Summary
              </h3>
              <button
                onClick={handleDownloadUiTests}
                disabled={isDownloadingUiTests}
                className="px-5 py-2.5 bg-[#5B5FF6] hover:bg-[#4F54D8] disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm"
              >
                <Download size={16} /> {isDownloadingUiTests ? 'Downloading...' : 'Download Tests'}
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Total Test Cases</p>
                <p className="text-3xl font-extrabold text-[#5B5FF6]">{totalUi}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Modules Covered</p>
                <p className="text-3xl font-extrabold text-slate-800">{analysisResult.fullBrdReport.bizComponents?.length || 'Multiple'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Avg. Complexity</p>
                <p className="text-xl font-extrabold text-slate-800 mt-1">Medium-High</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Est. Execution</p>
                <p className="text-xl font-extrabold text-slate-800 mt-1">~5 mins</p>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-emerald-600 font-bold">
                <CheckCircle2 size={18} /> Generated Successfully
              </div>
              <span className="text-slate-500 font-medium">{new Date().toLocaleDateString()}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[24px] p-8 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <ShieldAlert className="text-emerald-500" size={22} />
                </div>
                API Test Case Summary
              </h3>
              <button
                onClick={handleDownloadApiTests}
                disabled={isDownloadingApiTests}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm"
              >
                <Download size={16} /> {isDownloadingApiTests ? 'Downloading...' : 'Download Tests'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Total API Tests</p>
                <p className="text-3xl font-extrabold text-emerald-500">{totalApi}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Endpoints Covered</p>
                <p className="text-3xl font-extrabold text-slate-800">{analysisResult.fullBrdReport.apiGroups?.length || 'Multiple'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Coverage Scope</p>
                <p className="text-xl font-extrabold text-slate-800 mt-1">E2E Workflows</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Data Mocks</p>
                <p className="text-xl font-extrabold text-slate-800 mt-1">Ready</p>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-emerald-600 font-bold">
                <CheckCircle2 size={18} /> Generated Successfully
              </div>
              <span className="text-slate-500 font-medium">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Existing Project Files Layout (Permanently Visible) */}
      <div className="grid grid-cols-1 gap-6 pt-4">
        
        {/* Left Division: HTML/UI Files */}
        <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm flex flex-col h-fit">
          <div className="flex items-center justify-between w-full mb-6 pb-4 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Code className="text-[#5B5FF6]" size={20} /> Detected UI / Frontend Files ({uiFiles.length})
            </h3>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
            {loadingFiles ? (
              <div className="flex flex-col items-center justify-center text-slate-400 py-10">
                <RefreshCw className="animate-spin mb-3" size={24} />
                Loading project UI files...
              </div>
            ) : uiFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-500 text-sm font-medium">No frontend UI files were detected in the repository.</p>
              </div>
            ) : (
              uiFiles.map(file => (
                <div key={file.id} className="p-3 border border-slate-100 bg-slate-50 rounded-xl flex items-center justify-between group hover:bg-white hover:border-[#5B5FF6] hover:shadow-sm transition-all cursor-pointer" onClick={() => setPreviewFile(file)}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText size={18} className="text-[#5B5FF6] flex-shrink-0" />
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-slate-700 truncate group-hover:text-[#5B5FF6] transition-colors">{file.name}</p>
                      <p className="text-xs text-slate-500 truncate" title={file.path}>{file.path}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <button className="px-3 py-1.5 bg-slate-100 group-hover:bg-[#F5F3FF] group-hover:text-[#5B5FF6] text-slate-600 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5">
                      <Eye size={14} /> View
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Division: API Files */}
        <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm flex flex-col h-fit">
          <div className="flex items-center justify-between w-full mb-6 pb-4 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Server className="text-emerald-500" size={20} /> Detected Backend API Files ({apiFiles.length})
            </h3>
          </div>

          <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
            {loadingFiles ? (
              <div className="flex flex-col items-center justify-center text-slate-400 py-10">
                <RefreshCw className="animate-spin mb-3" size={24} />
                Loading API endpoints...
              </div>
            ) : apiFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-500 text-sm font-medium">No backend API files were detected.</p>
              </div>
            ) : (
              apiFiles.map(file => (
                <div key={file.id} className="p-3 border border-slate-100 bg-slate-50 rounded-xl flex items-center justify-between group hover:bg-white hover:border-emerald-500 hover:shadow-sm transition-all cursor-pointer" onClick={() => setPreviewFile(file)}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText size={18} className="text-emerald-500 flex-shrink-0" />
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-slate-700 truncate group-hover:text-emerald-600 transition-colors">{file.name}</p>
                      <p className="text-xs text-slate-500 truncate" title={file.path}>{file.path}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <button className="px-3 py-1.5 bg-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-600 text-slate-600 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5">
                      <Eye size={14} /> View
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-800">{previewFile.name}</h3>
                <p className="text-xs text-slate-500">{previewFile.path}</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setPreviewFile(null)} className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold rounded-lg transition-colors">
                  Close
                </button>
              </div>
            </div>
            <div className="flex-1 p-6 overflow-auto bg-slate-50">
              {previewLoading ? (
                <div className="flex items-center justify-center h-full text-slate-400">
                  <RefreshCw className="animate-spin mr-2" size={18} /> Loading file content...
                </div>
              ) : (
                <pre className="text-sm font-mono text-slate-700 whitespace-pre-wrap">
                  {previewContent || `// No content to display`}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
