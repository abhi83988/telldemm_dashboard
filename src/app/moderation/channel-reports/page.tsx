'use client';

import { useEffect, useState } from 'react';
import { fetchChannelReports, ChannelReport, ReportStatusStat } from '@/app/services/apiService';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

import PageBreadcrumb from '@/components/common/PageBreadCrumb';

const ChannelReportsPage = () => {
  const [reports, setReports] = useState<ChannelReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'pending' | 'resolved'>('pending');
  const [statusStats, setStatusStats] = useState<ReportStatusStat[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;
  const router = useRouter();

  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true);
        const reportsResponse = await fetchChannelReports(status, page, limit);
        setReports(reportsResponse.reports);
        setTotal(reportsResponse.totalCount);
        setStatusStats(reportsResponse.statusStats || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [status, page]);

  const getStatusCount = (target: 'pending' | 'resolved') =>
    statusStats.find((stat) => stat.status === target)?.count ?? 0;

  const handleViewDetails = (reportId: number) => {
    router.push(`/moderation/channel-reports/${reportId}`);
  };

  const totalPages = Math.ceil(total / limit);

  if (loading && !reports.length) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <PageBreadcrumb pageTitle="Channel Reports" />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Channel Moderation</h1>
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-200">
          <button
            onClick={() => { setStatus('pending'); setPage(1); }}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${
              status === 'pending'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => { setStatus('resolved'); setPage(1); }}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${
              status === 'resolved'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Resolved
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Pending Reports</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-extrabold text-gray-900">{getStatusCount('pending')}</p>
            <span className="px-2 py-1 text-[10px] font-bold rounded uppercase bg-yellow-100 text-yellow-700">
              pending
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Resolved Reports</p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-extrabold text-gray-900">{getStatusCount('resolved')}</p>
            <span className="px-2 py-1 text-[10px] font-bold rounded uppercase bg-green-100 text-green-700">
              resolved
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Total Reports</p>
          <p className="text-3xl font-extrabold text-gray-900">{total}</p>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Reporter</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Reported Channel</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {reports.length > 0 ? (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs mr-3">
                          {report.reporter_name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{report.reporter_name}</div>
                          <div className="text-xs text-gray-400">ID: {report.reporter_user_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-red-50 flex items-center justify-center text-red-600 font-bold text-xs mr-3 overflow-hidden relative">
                          {report.channel_avatar_url ? (
                            <Image src={report.channel_avatar_url} alt="Channel avatar" layout="fill" objectFit="cover" />
                          ) : (
                            report.channel_name.charAt(0)
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{report.channel_name}</div>
                          <div className="text-xs text-gray-400">{report.channel_follower_count} followers</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-gray-100 text-gray-700 uppercase">
                        {report.category_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(report.reported_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase ${
                          report.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {report.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleViewDetails(report.id)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-bold transition-colors"
                      >
                        View Case
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                    No records found for the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500 font-medium">
              Showing <span className="text-gray-900">{(page - 1) * limit + 1}</span> to{' '}
              <span className="text-gray-900">{Math.min(page * limit, total)}</span> of{' '}
              <span className="text-gray-900">{total}</span> reports
            </p>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 text-sm font-semibold rounded-md border border-gray-200 bg-white text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-all"
              >
                Previous
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 text-sm font-semibold rounded-md border border-gray-200 bg-white text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChannelReportsPage;
