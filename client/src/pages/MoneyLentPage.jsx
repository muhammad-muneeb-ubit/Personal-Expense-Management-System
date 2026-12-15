import React, { useState, useEffect } from "react";
import {
  HandCoins,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  AlertCircle,
  Calendar,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Textarea,
  FormField,
  Badge,
  EmptyState,
} from "../components/ui";

const initialForm = {
  personName: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  expectedReturnDate: "",
  notes: "",
};

function formatMoney(amount, currency = "USD") {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 2,
  }).format(num);
}

export default function MoneyLentPage({
  currency = "USD",
  notify,
  onChanged,
}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Repayment modal state
  const [repayModal, setRepayModal] = useState(null);
  const [repayAmount, setRepayAmount] = useState("");
  const [repayDate, setRepayDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [repaySubmitting, setRepaySubmitting] = useState(false);

  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'pending' | 'settled'
  const [form, setForm] = useState(initialForm);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/lending");
      // Backend returns { lendings: [...], summary: { totalLent, totalRepaid, outstanding } }
      const list = Array.isArray(data?.lendings)
        ? data.lendings
        : Array.isArray(data)
        ? data
        : [];
      setRecords(list);
    } catch (err) {
      console.error(err);
      notify?.("Failed to load money lent records", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const personName = form.personName.trim();
    if (!personName) {
      notify?.("Person / borrower name is required", "error");
      return;
    }
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) {
      notify?.("Enter a valid amount greater than 0", "error");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        personName,
        amount: Math.round(amt),
        date: form.date,
        expectedReturnDate: form.expectedReturnDate || undefined,
        notes: form.notes?.trim() || undefined,
      };

      if (editingId) {
        await apiRequest(`/lending/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify?.("Lending record updated");
      } else {
        await apiRequest("/lending", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify?.("Lending record added");
      }

      resetForm();
      await loadRecords();
      onChanged?.();
    } catch (err) {
      console.error(err);
      notify?.(err.message || "Failed to save record", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (record) => {
    setEditingId(record._id);
    const recDate = record.date || record.lentDate;
    setForm({
      personName: record.personName || record.borrowerName || "",
      amount: String(record.amount || ""),
      date: recDate
        ? new Date(recDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      expectedReturnDate: record.expectedReturnDate
        ? new Date(record.expectedReturnDate).toISOString().slice(0, 10)
        : "",
      notes: record.notes || "",
    });
    // Scroll form into view on mobile
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("Delete this lending record and its repayments?")) return;
    try {
      await apiRequest(`/lending/${id}`, { method: "DELETE" });
      notify?.("Lending record deleted");
      await loadRecords();
      onChanged?.();
    } catch (err) {
      console.error(err);
      notify?.("Failed to delete record", "error");
    }
  };

  const openRepayModal = (record) => {
    setRepayModal(record);
    const amt = Number(record.amount || 0);
    const repaid = Number(record.totalRepaid ?? record.amountRepaid ?? 0);
    const rem = record.outstanding !== undefined ? Number(record.outstanding) : Math.max(0, amt - repaid);
    setRepayAmount(rem > 0 ? String(rem) : "");
    setRepayDate(new Date().toISOString().slice(0, 10));
  };

  const submitRepayment = async (e) => {
    e.preventDefault();
    if (!repayModal) return;
    const amt = parseFloat(repayAmount);
    if (!amt || amt <= 0) {
      notify?.("Enter a valid repayment amount", "error");
      return;
    }

    try {
      setRepaySubmitting(true);
      await apiRequest(`/lending/${repayModal._id}/repayments`, {
        method: "POST",
        body: JSON.stringify({
          amount: Math.round(amt),
          date: repayDate,
          note: "Repayment recorded",
        }),
      });
      notify?.("Repayment recorded");
      setRepayModal(null);
      await loadRecords();
      onChanged?.();
    } catch (err) {
      console.error(err);
      notify?.(err.message || "Failed to record repayment", "error");
    } finally {
      setRepaySubmitting(false);
    }
  };

  // Aggregated totals
  const totals = (records || []).reduce(
    (acc, r) => {
      const amt = Number(r?.amount || 0);
      const repaid = Number(r?.totalRepaid ?? r?.amountRepaid ?? 0);
      acc.totalLent += amt;
      acc.totalRepaid += repaid;
      return acc;
    },
    { totalLent: 0, totalRepaid: 0 }
  );
  totals.totalPending = Math.max(0, totals.totalLent - totals.totalRepaid);
  const overallRepaidPct =
    totals.totalLent > 0
      ? Math.min(100, Math.round((totals.totalRepaid / totals.totalLent) * 100))
      : 0;

  // Filtered records based on tab
  const filteredRecords = (records || []).filter((r) => {
    const amt = Number(r?.amount || 0);
    const repaid = Number(r?.totalRepaid ?? r?.amountRepaid ?? 0);
    const outstanding = r?.outstanding !== undefined ? Number(r.outstanding) : Math.max(0, amt - repaid);
    const isSettled = r?.status === "Paid" || outstanding <= 0;

    if (filterStatus === "pending") return !isSettled;
    if (filterStatus === "settled") return isSettled;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Money Lent
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track personal loans, record partial payments, and monitor outstanding balances.
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total lent</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
              <HandCoins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {formatMoney(totals.totalLent, currency)}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {records.length} {records.length === 1 ? "loan" : "loans"} recorded
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Received back</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums text-emerald-700">
            {formatMoney(totals.totalRepaid, currency)}
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${overallRepaidPct}%` }}
              />
            </div>
            <span className="text-[11px] font-medium tabular-nums text-slate-600">
              {overallRepaidPct}%
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Outstanding balance</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {formatMoney(totals.totalPending, currency)}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {records.filter((r) => {
              const rem = r?.outstanding !== undefined ? Number(r.outstanding) : (Number(r?.amount || 0) - Number(r?.totalRepaid ?? r?.amountRepaid ?? 0));
              return r?.status !== "Paid" && rem > 0;
            }).length}{" "}
            unsettled
          </p>
        </Card>
      </div>

      {/* Main Grid: Form (Sticky on desktop) & History List */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Loan Entry / Edit Form Card */}
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>{editingId ? "Edit lending record" : "Record money lent"}</CardTitle>
            <CardDescription>
              {editingId
                ? "Update borrower details or loan terms"
                : "Log funds lent to friends, family, or colleagues"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <FormField label="Borrower name" required>
                <Input
                  value={form.personName}
                  onChange={(e) =>
                    setForm({ ...form, personName: e.target.value })
                  }
                  placeholder="e.g., Alex Johnson"
                  required
                />
              </FormField>

              <FormField label={`Amount (${currency})`} required>
                <Input
                  type="number"
                  step="1"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="0"
                  required
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Lent on" required>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                    required
                  />
                </FormField>

                <FormField label="Due date" hint="Optional">
                  <Input
                    type="date"
                    value={form.expectedReturnDate}
                    onChange={(e) =>
                      setForm({ ...form, expectedReturnDate: e.target.value })
                    }
                  />
                </FormField>
              </div>

              <FormField label="Note" hint="Optional">
                <Textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Purpose or repayment terms..."
                />
              </FormField>

              <div className="pt-2 flex items-center gap-2">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1"
                  icon={editingId ? Pencil : Plus}
                >
                  {submitting
                    ? "Saving..."
                    : editingId
                    ? "Update loan"
                    : "Add loan"}
                </Button>
                {editingId && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* History List Card */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <CardTitle>Lending history</CardTitle>
              <CardDescription>
                {records.length} {records.length === 1 ? "record" : "records"} logged
              </CardDescription>
            </div>
            {/* Status Filter Tabs */}
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium text-slate-600 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterStatus === "all"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All ({records.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("pending")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterStatus === "pending"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Unsettled ({records.filter((r) => {
                  const rem = r?.outstanding !== undefined ? Number(r.outstanding) : (Number(r?.amount || 0) - Number(r?.totalRepaid ?? r?.amountRepaid ?? 0));
                  return r?.status !== "Paid" && rem > 0;
                }).length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("settled")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterStatus === "settled"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Settled ({records.filter((r) => {
                  const rem = r?.outstanding !== undefined ? Number(r.outstanding) : (Number(r?.amount || 0) - Number(r?.totalRepaid ?? r?.amountRepaid ?? 0));
                  return r?.status === "Paid" || rem <= 0;
                }).length})
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Loading lending history...
              </div>
            ) : filteredRecords.length === 0 ? (
              <EmptyState
                icon={HandCoins}
                title={records.length === 0 ? "No loans logged yet" : "No matching records"}
                description={
                  records.length === 0
                    ? "Keep track of funds you lend by adding your first record above."
                    : "No records found for the selected filter."
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredRecords.map((r) => {
                  const amt = Number(r?.amount) || 0;
                  const repaid = Number(r?.totalRepaid ?? r?.amountRepaid ?? 0);
                  const rem = r?.outstanding !== undefined ? Number(r.outstanding) : Math.max(0, amt - repaid);
                  const isSettled = r?.status === "Paid" || rem <= 0;
                  const isPartial = (r?.status === "Partially paid" || repaid > 0) && !isSettled;
                  const pct = amt > 0 ? Math.min(100, Math.round((repaid / amt) * 100)) : 0;
                  const isDue =
                    r?.expectedReturnDate &&
                    !isSettled &&
                    new Date(r.expectedReturnDate) < new Date();
                  const person = r?.personName || r?.borrowerName || "Unknown";
                  const recordDate = r?.date || r?.lentDate;

                  return (
                    <div
                      key={r._id}
                      className="p-4 sm:p-5 hover:bg-slate-50/50 transition-colors space-y-3"
                    >
                      {/* Top row: Name, status badge, and amounts */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold text-slate-900 truncate">
                              {person}
                            </h3>
                            {isSettled ? (
                              <Badge variant="success" dot size="sm">
                                Settled
                              </Badge>
                            ) : isPartial ? (
                              <Badge variant="warning" dot size="sm">
                                Partial ({pct}%)
                              </Badge>
                            ) : (
                              <Badge variant="neutral" dot size="sm">
                                Pending
                              </Badge>
                            )}
                            {isDue && (
                              <Badge variant="expense" size="sm">
                                Overdue
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              Lent {recordDate ? new Date(recordDate).toLocaleDateString() : "—"}
                            </span>
                            {r.expectedReturnDate && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                Due {new Date(r.expectedReturnDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Amount summary on right */}
                        <div className="text-left sm:text-right shrink-0">
                          <div className="text-sm font-semibold tabular-nums text-slate-900">
                            {formatMoney(rem, currency)}
                            <span className="text-xs font-normal text-slate-500 ml-1">
                              left
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {formatMoney(repaid, currency)} of {formatMoney(amt, currency)} paid
                          </div>
                        </div>
                      </div>

                      {/* Slim High-Contrast Progress Bar */}
                      <div className="space-y-1">
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isSettled
                                ? "bg-emerald-500"
                                : isPartial
                                ? "bg-amber-500"
                                : "bg-slate-300"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Notes snippet if present */}
                      {r.notes && (
                        <p className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-100">
                          {r.notes}
                        </p>
                      )}

                      {/* Action buttons */}
                      <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                        <div>
                          {!isSettled ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openRepayModal(r)}
                              icon={CheckCircle2}
                            >
                              Record repayment
                            </Button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Fully paid
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 ml-auto">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEdit(r)}
                            title="Edit loan"
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteRecord(r._id)}
                            title="Delete loan"
                            className="h-8 w-8 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Repayment Modal Dialog */}
      {repayModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setRepayModal(null);
          }}
        >
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Record repayment
                </h3>
                <p className="text-xs text-slate-500">
                  Borrower:{" "}
                  <span className="font-medium text-slate-700">
                    {repayModal.personName || repayModal.borrowerName || "Unknown"}
                  </span>
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setRepayModal(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <form onSubmit={submitRepayment} className="p-4 space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Remaining balance</span>
                <span className="text-sm font-semibold tabular-nums text-slate-900">
                  {formatMoney(
                    repayModal.outstanding !== undefined
                      ? repayModal.outstanding
                      : Math.max(
                          0,
                          (Number(repayModal.amount) || 0) -
                            (Number(repayModal.totalRepaid ?? repayModal.amountRepaid) || 0)
                        ),
                    currency
                  )}
                </span>
              </div>

              <FormField label={`Repayment amount (${currency})`} required>
                <div className="space-y-1.5">
                  <Input
                    type="number"
                    step="1"
                    min="1"
                    value={repayAmount}
                    onChange={(e) => setRepayAmount(e.target.value)}
                    placeholder="0"
                    required
                    autoFocus
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-[11px] font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
                      onClick={() => {
                        const rem =
                          repayModal.outstanding !== undefined
                            ? Number(repayModal.outstanding)
                            : Math.max(
                                0,
                                (Number(repayModal.amount) || 0) -
                                  (Number(
                                    repayModal.totalRepaid ?? repayModal.amountRepaid
                                  ) || 0)
                              );
                        setRepayAmount(String(rem));
                      }}
                    >
                      Fill remaining full balance
                    </button>
                  </div>
                </div>
              </FormField>

              <FormField label="Payment date" required>
                <Input
                  type="date"
                  value={repayDate}
                  onChange={(e) => setRepayDate(e.target.value)}
                  required
                />
              </FormField>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRepayModal(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={repaySubmitting}
                  icon={CheckCircle2}
                >
                  {repaySubmitting ? "Saving..." : "Confirm repayment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
