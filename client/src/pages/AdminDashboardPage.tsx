import { useCallback, useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  deleteAdminListingApi,
  dismissAdminReportApi,
  getAdminListingsApi,
  getAdminReportsApi,
  getAdminStatsApi,
  getAdminUsersApi,
} from '../services/admin.service';
import type { AdminReport, AdminStats, AdminUser, Listing } from '../types';
import {
  formatDate,
  formatPrice,
  getCategoryLabel,
  getErrorMessage,
  getReportReasonLabel,
} from '../utils/format';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    title: string;
    status: 'AVAILABLE' | 'SOLD';
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dismissingId, setDismissingId] = useState<number | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, listingsData, usersData, reportsData] = await Promise.all([
        getAdminStatsApi(),
        getAdminListingsApi(),
        getAdminUsersApi(),
        getAdminReportsApi(),
      ]);
      setStats(statsData);
      setListings(listingsData);
      setUsers(usersData);
      setReports(reportsData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminListingApi(deleteTarget.id);
      setNotice(`Removed listing "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete listing.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleDismissReport = async (reportId: number) => {
    setDismissingId(reportId);
    setError(null);
    setNotice(null);
    try {
      await dismissAdminReportApi(reportId);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: 'DISMISSED' } : r))
      );
      setStats((prev) =>
        prev
          ? {
              ...prev,
              pendingReportsCount: Math.max(0, prev.pendingReportsCount - 1),
            }
          : prev
      );
      setNotice('Report dismissed.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to dismiss report.'));
    } finally {
      setDismissingId(null);
    }
  };

  const filteredListings = listings.filter((item) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(term) ||
      item.seller.name.toLowerCase().includes(term) ||
      item.seller.email.toLowerCase().includes(term)
    );
  });

  const maxCategoryCount = Math.max(
    1,
    ...(stats?.categoryBreakdown.map((c) => c.count) ?? [1])
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Monitor campus marketplace metrics, review reports, and moderate listings.
        </p>
      </div>

      {notice && <AlertBanner variant="success" message={notice} />}
      {error && <AlertBanner variant="error" message={error} />}

      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Users
          </p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? '—' : (stats?.totalUsers ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Listings
          </p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? '—' : (stats?.totalListings ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Available Items
          </p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {loading ? '—' : (stats?.availableListings ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sold Items
          </p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-slate-600 dark:text-slate-300">
            {loading ? '—' : (stats?.soldListings ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Saved Listings
          </p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-blue-700 dark:text-blue-400">
            {loading ? '—' : (stats?.totalSavedListings ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pending Reports
          </p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-amber-700 dark:text-amber-400">
            {loading ? '—' : (stats?.pendingReportsCount ?? 0)}
          </p>
        </div>
      </div>

      {/* Lightweight Category Distribution Chart */}
      {!loading && stats && stats.categoryBreakdown.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Listings by Category
          </h2>
          <div className="mt-4 space-y-3">
            {stats.categoryBreakdown.map((row) => (
              <div key={row.category} className="grid grid-cols-12 items-center gap-3 text-xs">
                <span className="col-span-4 truncate font-medium text-slate-700 sm:col-span-3 dark:text-slate-300">
                  {getCategoryLabel(row.category)}
                </span>
                <div className="col-span-6 h-2.5 overflow-hidden rounded-full bg-slate-100 sm:col-span-8 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-700 dark:bg-blue-500"
                    style={{
                      width: `${Math.max(8, Math.round((row.count / maxCategoryCount) * 100))}%`,
                    }}
                  />
                </div>
                <span className="col-span-2 text-right font-mono-num font-semibold text-slate-900 sm:col-span-1 dark:text-slate-100">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reported Listings Section */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Reported Listings
          </h2>
          <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
            {reports.length} total
          </span>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
            Loading reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No listings have been reported.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Listing</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Reporter</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <Link
                        to={`/listings/${report.listing.id}`}
                        className="font-medium text-slate-900 hover:text-blue-700 hover:underline dark:text-white dark:hover:text-blue-400"
                      >
                        {report.listing.title}
                      </Link>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Seller: {report.listing.seller.name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {getReportReasonLabel(report.reason)}
                      </div>
                      {report.details && (
                        <div className="mt-0.5 max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">
                          {report.details}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {report.reporter.name}
                      </div>
                      <div>{report.reporter.email}</div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium">
                      <span
                        className={
                          report.status === 'PENDING'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {report.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap dark:text-slate-400">
                      {formatDate(report.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {report.status === 'PENDING' && (
                          <button
                            type="button"
                            disabled={dismissingId === report.id}
                            onClick={() => handleDismissReport(report.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Dismiss
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              id: report.listing.id,
                              title: report.listing.title,
                              status: report.listing.status,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Listing
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Listings Moderation Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            All Listings
          </h2>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by title or seller..."
            aria-label="Filter admin listings"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-64 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
            Loading listings...
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No listings match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Posted</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredListings.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                      <Link
                        to={`/listings/${item.id}`}
                        className="hover:text-blue-700 hover:underline dark:hover:text-blue-400"
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap dark:text-slate-300">
                      {getCategoryLabel(item.category)}
                    </td>
                    <td className="px-4 py-3.5 font-mono-num font-medium text-slate-900 whitespace-nowrap dark:text-white">
                      {formatPrice(item.price)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={
                          item.status === 'SOLD'
                            ? 'text-xs font-medium text-slate-500 dark:text-slate-400'
                            : 'text-xs font-medium text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {item.status === 'SOLD' ? 'Sold' : 'Available'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {item.seller.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.seller.email}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap dark:text-slate-400">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: item.id,
                            title: item.title,
                            status: item.status,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Registered Users Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Registered Accounts
          </h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
            Loading accounts...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-6 py-3 text-right">Listings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((account) => (
                  <tr key={account.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                      {account.name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {account.email}
                    </td>
                    <td className="px-4 py-3.5 font-mono-num text-slate-600 dark:text-slate-300">
                      {account.phone}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                      {account.role}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num text-slate-900 dark:text-white">
                      {account._count.listings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Listing"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.title}"?`
            : ''
        }
        confirmLabel="Remove Listing"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
