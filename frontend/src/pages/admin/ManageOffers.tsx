import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { offerService } from '../../services/offerService';
import { Offer } from '../../types';
import { DataTable } from '../../components/DataTable';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { useToast } from '../../hooks/useToast';
import { 
  Tag, 
  Plus, 
  Copy, 
  Edit2, 
  Trash2, 
  Play, 
  Pause,
  CalendarCheck
} from 'lucide-react';

export const ManageOffers: React.FC = () => {
  // const navigate = useNavigate();
  const toast = useToast();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & filter states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Delete modal states
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fetchOffersList = async () => {
    setLoading(true);
    try {
      const data = await offerService.getOffers();
      setOffers(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load promotional offers list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffersList();
  }, []);

  const handleDuplicate = async (id: string) => {
    try {
      toast.info('Duplicating promotion details...');
      await offerService.duplicateOffer(id);
      toast.success('Offer duplicated successfully as a Draft copy!');
      fetchOffersList();
    } catch (err) {
      console.error(err);
      toast.error('Failed to duplicate offer.');
    }
  };

  const handleToggleStatus = async (offer: Offer) => {
    const newStatus = offer.status === 'Active' ? 'Paused' : 'Active';
    try {
      await offerService.updateStatus(offer.id, newStatus);
      toast.success(`Offer status changed to ${newStatus}`);
      fetchOffersList();
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to change status.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await offerService.deleteOffer(deleteId);
      toast.success('Offer successfully deleted.');
      fetchOffersList();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete offer.');
    } finally {
      setDeleteId(null);
      setDeleteOpen(false);
    }
  };

  // Status Filter options
  const filterOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'Active' },
    { label: 'Draft', value: 'Draft' },
    { label: 'Paused', value: 'Paused' },
    { label: 'Expired', value: 'Expired' },
  ];

  // Column declarations
  const columns = [
    { 
      key: 'title', 
      label: 'Offer Details',
      render: (_: any, row: Offer) => (
        <div className="space-y-0.5 max-w-xs">
          <p className="font-extrabold text-slate-800 dark:text-slate-100 truncate">{row.title}</p>
          <div className="flex gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <span className="text-brand-cyan">{row.category}</span>
            <span>•</span>
            <span>Cap: {row.capacity}</span>
          </div>
        </div>
      )
    },
    { 
      key: 'price', 
      label: 'Price Structure',
      render: (_: any, row: Offer) => (
        <div>
          <span className="text-slate-900 dark:text-white font-bold">₹{row.offerPrice}</span>
          <span className="text-slate-450 line-through text-[10px] ml-1.5 font-medium">₹{row.originalPrice}</span>
        </div>
      )
    },
    { 
      key: 'discountPercentage', 
      label: 'Discount',
      render: (val: number) => (
        <span className="text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg">
          {Math.round(val)}%
        </span>
      )
    },
    { 
      key: 'slotsCount', 
      label: 'Slots',
      render: (_: any, row: Offer) => (
        <Link 
          to="/admin/slots"
          className="text-brand-purple dark:text-brand-cyan hover:underline font-bold text-xs flex items-center gap-1"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>{row.slots.length} Slots</span>
        </Link>
      )
    },
    { 
      key: 'dates', 
      label: 'Duration Range',
      render: (_: any, row: Offer) => (
        <div className="text-[10px] text-slate-400 font-medium">
          <p>Start: {new Date(row.startDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}</p>
          <p>End: {new Date(row.endDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}</p>
        </div>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (val: string) => {
        const colors = 
          val === 'Active' 
            ? 'bg-emerald-500/10 text-emerald-500' 
            : val === 'Draft'
              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400'
              : val === 'Paused'
                ? 'bg-amber-500/10 text-amber-500'
                : 'bg-red-500/10 text-red-500';
        return (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${colors}`}>
            {val}
          </span>
        );
      }
    },
    { 
      key: 'actions', 
      label: 'Actions Management',
      render: (_: any, row: Offer) => (
        <div className="flex items-center gap-2">
          {/* Activate/Pause toggle */}
          {row.status === 'Active' ? (
            <button
              onClick={() => handleToggleStatus(row)}
              title="Pause Promotion"
              className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 transition-colors"
            >
              <Pause className="w-4.5 h-4.5" />
            </button>
          ) : (
            <button
              onClick={() => handleToggleStatus(row)}
              title="Activate Promotion"
              className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 transition-colors"
            >
              <Play className="w-4.5 h-4.5" />
            </button>
          )}

          {/* Duplicate */}
          <button
            onClick={() => handleDuplicate(row.id)}
            title="Duplicate Offer"
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <Copy className="w-4.5 h-4.5" />
          </button>

          {/* Edit */}
          <Link
            to={`/admin/offers/edit/${row.id}`}
            title="Edit Offer"
            className="p-1.5 rounded-lg bg-brand-purple/10 hover:bg-brand-purple/20 text-brand-purple dark:text-brand-cyan transition-colors"
          >
            <Edit2 className="w-4.5 h-4.5" />
          </Link>

          {/* Delete */}
          <button
            onClick={() => {
              setDeleteId(row.id);
              setDeleteOpen(true);
            }}
            title="Delete Offer"
            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>
      )
    }
  ];

  // Search & filter matching client side
  const filteredData = offers.filter((o) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!o.title.toLowerCase().includes(q) && !o.description.toLowerCase().includes(q)) return false;
    }
    if (statusFilter && o.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            <Tag className="w-6 h-6 text-brand-purple" />
            Manage Offer Listings
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Track promotions list, duplicate, pause status, or configure scheduling slots.
          </p>
        </div>

        <Link
          to="/admin/offers/create"
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-extrabold text-xs shadow-md shadow-purple-500/10 hover:scale-102 transition-transform self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Create Promotion Offer</span>
        </Link>
      </div>

      {/* Grid List Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 shadow-sm">
        <DataTable
          columns={columns}
          data={filteredData}
          loading={loading}
          searchPlaceholder="Search offer titles..."
          searchValue={search}
          onSearchChange={setSearch}
          filters={filterOptions}
          selectedFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
      </div>

      {/* Confirmation Delete Dialog */}
      <ConfirmationModal
        isOpen={deleteOpen}
        title="Delete Promotion Offer?"
        message="Warning: This action will soft-delete this offer. All public search interfaces will hide this deal, but active user bookings will remain intact."
        confirmText="Soft Delete"
        isDestructive={true}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteOpen(false)}
        onCancel={() => setDeleteOpen(false)}
      />

    </div>
  );
};
