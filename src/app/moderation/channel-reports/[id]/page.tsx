'use client';

import { useEffect, useState } from 'react';
import { fetchChannelReportDetail, updateChannelReportStatus, deleteChannelReport, ChannelReportDetail } from '@/app/services/apiService';
import { useParams, useRouter } from 'next/navigation';
import { ChatIcon, InfoIcon, UserCircleIcon, UserIcon, TrashBinIcon } from '@/icons';
import Image from 'next/image';


const ChannelReportDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const [report, setReport] = useState<ChannelReportDetail | null>(null);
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
        const data = await fetchChannelReportDetail(Number(id));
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
    try {
      setUpdating(true);
      await updateChannelReportStatus(report.id, {
        status: 'resolved',
        resolutionAction: action,
      });
      alert('Report resolved successfully');
      router.push('/moderation/channel-reports');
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
      await deleteChannelReport(report.id);
      alert('Report deleted successfully');
      router.push('/moderation/channel-reports');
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
        <button onClick={() => router.push('/moderation/channel-reports')} className="text-blue-600 font-bold">
          Back to Reports
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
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
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800 uppercase tracking-wider">
                      Channel Report #{report.id}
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
                  &quot;{report.user_description || 'No additional description provided.'}&quot;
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
                  <p className="text-sm text-gray-500">User ID: {report.reporter_user_id}</p>
                </div>
                <div className="p-6 bg-red-50/50">
                  <div className="flex items-center mb-4">
                    <UserIcon className="w-6 h-6 text-red-600 mr-3" />
                    <h3 className="text-lg font-bold text-gray-800">Reported Channel</h3>
                  </div>
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold mr-3 overflow-hidden relative">
                      {report.channel_avatar_url ? (
                        <Image src={report.channel_avatar_url} alt="Channel avatar" layout="fill" objectFit="cover" />
                      ) : (
                        report.channel_name.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">{report.channel_name}</p>
                      <p className="text-sm text-gray-500">{report.channel_follower_count} followers</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Evidence Section */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center mb-6">
                <ChatIcon className="w-6 h-6 text-gray-500 mr-4" />
                <h2 className="text-xl font-bold text-gray-900">Evidence (Post Logs)</h2>
              </div>
              
              {report.evidence && report.evidence.length > 0 ? (
                <div className="space-y-6">
                  {report.evidence.map((ev, index: number) => (
                    <div key={index} className="flex flex-col border-b border-gray-100 pb-6 last:border-0">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-gray-700">Post ID: {ev.post_id}</span>
                        <span className="text-xs text-gray-400">{new Date(ev.post_timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{ev.text}</p>
                      {ev.media_urls && ev.media_urls.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {ev.media_urls.map((url, i) => (
                            <div key={i} className="relative h-24 rounded-lg overflow-hidden border border-gray-100">
                              <Image src={url} alt={`Evidence ${i}`} layout="fill" objectFit="cover" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p className="font-medium">No evidence provided for this report.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {report.status === 'pending' && (
              <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-blue-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Take Action</h2>
                <div className="space-y-4">
                  <select
                    value={action}
                    onChange={(e) => setAction(e.target.value as 'ban' | 'warn' | 'dismiss')}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg"
                  >
                    <option value="dismiss">Dismiss Report</option>
                    <option value="warn">Issue Warning</option>
                    <option value="ban">Ban Channel</option>
                  </select>

                  <button
                    onClick={handleResolve}
                    disabled={updating}
                    className="w-full p-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
                  >
                    {updating ? 'Submitting...' : 'Resolve Case'}
                  </button>
                </div>
              </div>
            )}

            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center mb-6">
                <InfoIcon className="w-6 h-6 text-gray-500 mr-4" />
                <h2 className="text-xl font-bold text-gray-900">Channel Info</h2>
              </div>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Channel ID</p>
                  <p className="font-bold text-gray-800">{report.channel_id}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Public</p>
                  <p className="font-bold text-gray-800">{report.channel_is_public ? 'Yes' : 'No'}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-gray-500 font-medium">Verified</p>
                  <p className={`font-bold ${report.channel_is_verified ? 'text-blue-600' : 'text-gray-800'}`}>
                    {report.channel_is_verified ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="flex flex-col">
                  <p className="text-gray-500 font-medium mb-1">Bio</p>
                  <p className="text-gray-800 bg-gray-50 p-3 rounded-lg">{report.channel_bio || 'No bio'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChannelReportDetailPage;
