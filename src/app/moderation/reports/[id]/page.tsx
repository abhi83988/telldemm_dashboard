'use client';

import { useEffect, useState } from 'react';
import { fetchReportDetail, updateReportStatus, deleteReport, ReportDetail } from '@/app/services/apiService';
import { useParams, useRouter } from 'next/navigation';
import { ChatIcon, TimeIcon, InfoIcon, TrashBinIcon, UserCircleIcon, UserIcon } from '@/icons';


const ReportDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<'ban' | 'warn' | 'dismiss'>('dismiss');
  const [notes, setNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const getReportDetail = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await fetchReportDetail(Number(id));
        setReport(data);
      } catch (error) {
        console.error('Error fetching report detail:', error);
      } finally {
        setLoading(false);
      }
    };

    getReportDetail();
  }, [id]);

  const handleResolve = async () => {
    if (!report) return;
    if (!notes.trim()) {
      alert('Please provide notes for the audit log.');
      return;
    }
    try {
      setUpdating(true);
      await updateReportStatus(report.id, {
        status: 'resolved',
        resolutionAction: action,
        details: notes,
      });
      alert('Report resolved successfully');
      router.push('/moderation/reports');
    } catch (error) {
      console.error('Error resolving report:', error);
      alert('Failed to resolve report');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!report) return;
    if (!confirm('Are you sure you want to permanently delete this report? This action cannot be undone.')) return;

    try {
      setDeleting(true);
      await deleteReport(report.id);
      alert('Report deleted successfully');
      router.push('/moderation/reports');
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 mb-4">Report not found</p>
        <button onClick={() => router.push('/moderation/reports')} className="text-blue-600 font-bold">
          Back to Reports
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen dot-grid-background">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => router.back()} className="flex items-center text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors">
            <span className="mr-2">←</span> Back to Reports
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center px-4 py-2 text-sm font-bold text-red-600 bg-red-100 hover:bg-red-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <TrashBinIcon className="w-4 h-4 mr-2" />
            {deleting ? 'Deleting...' : 'Delete Report'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Context & Users Section */}
            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-100/50 overflow-hidden ring-1 ring-inset ring-gray-100">
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800 uppercase tracking-wider">
                      Case #{report.id}
                    </span>
                    <h1 className="text-3xl font-bold text-gray-900 mt-2">
                      {report.category_name}
                    </h1>
                  </div>
                  <span className={`px-4 py-2 text-sm font-bold rounded-full capitalize ${
                    report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {report.status}
                  </span>
                </div>

                <blockquote className="p-5 bg-gray-50 border-l-4 border-gray-200 rounded-r-lg italic text-gray-700">
                  &quot;{report.description || 'No additional description provided.'}&quot;
                </blockquote>
              </div>

              {/* Reporter vs Reported */}
              <div className="grid grid-cols-1 md:grid-cols-2 border-t border-gray-100">
                <div className="p-6 border-r border-gray-100">
                  <div className="flex items-center mb-4">
                    <UserCircleIcon className="w-6 h-6 text-blue-600 mr-3" />
                    <h3 className="text-lg font-bold text-gray-800">Reporter</h3>
                  </div>
                  <p className="text-sm text-gray-600 font-medium">{report.reporter_name}</p>
                  <p className="text-sm text-gray-500">{report.reporter_snapshot.phone}</p>
                </div>
                <div className="p-6 bg-red-50/50">
                  <div className="flex items-center mb-4">
                    <UserIcon className="w-6 h-6 text-red-600 mr-3" />
                    <h3 className="text-lg font-bold text-gray-800">Reported User</h3>
                  </div>
                  <p className="text-sm text-gray-600 font-medium">{report.reported_user_name || 'Unknown'}</p>
                  <p className="text-sm text-gray-500">{report.reported_snapshot.phone}</p>
                </div>
              </div>
            </div>

            {/* Evidence Section */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-gray-100/50 ring-1 ring-inset ring-gray-100">
              <div className="flex items-center mb-6">
                <ChatIcon className="w-6 h-6 text-gray-500 mr-4" />
                <h2 className="text-xl font-bold text-gray-900">Evidence (Chat Logs)</h2>
              </div>
              
              {report.evidence && report.evidence.length > 0 ? (
                <div className="space-y-5 max-h-[600px] overflow-y-auto pr-4 -mr-4 custom-scrollbar">
                  {report.evidence.map((msg, index: number) => {
                    const isReportedUser = Number(msg.sender_id) === Number(report.reported_user_id);
                    return (
                      <div 
                        key={index} 
                        className={`flex flex-col ${isReportedUser ? 'items-start' : 'items-end'}`}
                      >
                        <div className={`max-w-[80%] p-4 rounded-xl shadow-sm border ${
                          isReportedUser 
                            ? 'bg-red-50 text-red-900 rounded-tl-none border-red-100' 
                            : 'bg-gray-50 text-gray-800 rounded-tr-none border-gray-100'
                        }`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs text-gray-400 mt-2 text-right">
                            {new Date(msg.sent_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <ChatIcon className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <p className="font-medium">No evidence provided for this report.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar with Actions & Details */}
          <div className="space-y-8">
            {/* Resolution Actions */}
            {report.status === 'pending' && (
              <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-blue-200 ring-1 ring-inset ring-blue-100">
                <div className="flex items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Take Action</h2>
                </div>

                <div className="space-y-4">
                  <select
                    value={action}
                    onChange={(e) => setAction(e.target.value as 'ban' | 'warn' | 'dismiss')}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  >
                    <option value="dismiss">Dismiss Report</option>
                    <option value="warn">Issue Warning</option>
                    <option value="ban">Ban User</option>
                  </select>

                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add resolution notes for the audit log..."
                    rows={4}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />

                  <button
                    onClick={handleResolve}
                    disabled={updating || !notes.trim()}
                    className="w-full p-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {updating ? 'Submitting...' : 'Resolve Case'}
                  </button>
                </div>
              </div>
            )}

            {/* Report Details Card */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-gray-100/50 ring-1 ring-inset ring-gray-100">
              <div className="flex items-center mb-6">
                <InfoIcon className="w-6 h-6 text-gray-500 mr-4" />
                <h2 className="text-xl font-bold text-gray-900">Report Details</h2>
              </div>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Chat Type</p>
                  <p className="font-bold text-gray-800 capitalize">{report.chat_type}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Room ID</p>
                  <p className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">{report.room_id}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Chat Title</p>
                  <p className="font-bold text-gray-800">{report.chat_title || 'N/A'}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Category ID</p>
                  <p className="font-bold text-gray-800">{report.category_id}</p>
                </div>
              </div>
            </div>

            {/* Audit Log */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-gray-100/50 ring-1 ring-inset ring-gray-100">
              <div className="flex items-center mb-6">
                <TimeIcon className="w-6 h-6 text-gray-500 mr-4" />
                <h2 className="text-xl font-bold text-gray-900">Audit Log</h2>
              </div>
              {report.auditLogs && report.auditLogs.length > 0 ? (
                <ul className="space-y-4">
                  {report.auditLogs.map((log) => (
                    <li key={log.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <p className="font-bold text-sm text-gray-800">{log.action}</p>
                      <p className="text-xs text-gray-600 mt-1">{log.details}</p>
                      <p className="text-xs text-gray-400 mt-2">{new Date(log.created_at).toLocaleString()}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <TimeIcon className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                  <p className="font-medium">No audit history available.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetailPage;
