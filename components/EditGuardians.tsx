import React, { useState } from 'react';
import { useGuardians, Guardian } from './GuardianContext';

interface EditGuardiansProps {
  onClose: () => void;
}

export const EditGuardians: React.FC<EditGuardiansProps> = ({ onClose }) => {
  const { guardians, addGuardian, updateGuardian, deleteGuardian } = useGuardians();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    relation: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.relation.trim()) newErrors.relation = 'Relation is required';
    
    // Validate phone format (basic)
    const phoneRegex = /^[\d\s\-\+()]+$/;
    if (formData.phone.trim() && !phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Invalid phone format';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddNew = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({ name: '', phone: '', relation: '' });
    setErrors({});
  };

  const handleEdit = (guardian: Guardian) => {
    setIsAdding(false);
    setEditingId(guardian.id);
    setFormData({
      name: guardian.name,
      phone: guardian.phone,
      relation: guardian.relation
    });
    setErrors({});
  };

  const handleSave = () => {
    if (!validateForm()) return;

    if (editingId) {
      updateGuardian(editingId, formData);
    } else {
      addGuardian(formData);
    }

    setIsAdding(false);
    setEditingId(null);
    setFormData({ name: '', phone: '', relation: '' });
    setErrors({});
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this contact?')) {
      deleteGuardian(id);
      if (editingId === id) {
        setIsAdding(false);
        setEditingId(null);
        setFormData({ name: '', phone: '', relation: '' });
      }
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({ name: '', phone: '', relation: '' });
    setErrors({});
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
      <div className="w-full bg-white rounded-t-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between rounded-t-3xl">
          <h2 className="text-xl font-bold text-gray-800">Trusted Contacts</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Form Section */}
          {(isAdding || editingId) && (
            <div className="bg-pink-50 border border-pink-200 rounded-2xl p-4 space-y-3">
              <h3 className="font-semibold text-gray-800">
                {editingId ? 'Edit Contact' : 'Add New Contact'}
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Mom, Sister, Best Friend"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g., +91 98765 43210"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Relation *
                </label>
                <select
                  value={formData.relation}
                  onChange={(e) => setFormData({ ...formData, relation: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                    errors.relation ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select relation</option>
                  <option value="Parent">Parent</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Spouse">Spouse/Partner</option>
                  <option value="Friend">Friend</option>
                  <option value="Coworker">Coworker</option>
                  <option value="Neighbor">Neighbor</option>
                  <option value="Other">Other</option>
                </select>
                {errors.relation && (
                  <p className="text-xs text-red-600 mt-1">{errors.relation}</p>
                )}
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-to-r from-pink-600 to-rose-600 text-white py-2 rounded-lg font-semibold hover:from-pink-700 hover:to-rose-700 transition"
                >
                  {editingId ? 'Update' : 'Add'}
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Guardians List */}
          <div className="space-y-2">
            {guardians.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="text-4xl mb-2">👥</p>
                <p>No trusted contacts yet</p>
              </div>
            ) : (
              guardians.map((guardian) => (
                <div
                  key={guardian.id}
                  className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between hover:border-pink-300 transition"
                >
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {guardian.name[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-800 truncate">{guardian.name}</p>
                      <p className="text-xs text-gray-600 truncate">{guardian.phone}</p>
                      <p className="text-xs text-gray-500">{guardian.relation}</p>
                    </div>
                  </div>

                  <div className="flex space-x-2 flex-shrink-0 ml-2">
                    <button
                      onClick={() => handleEdit(guardian)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(guardian.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Button */}
          {!isAdding && !editingId && (
            <button
              onClick={handleAddNew}
              className="w-full py-3 border-2 border-dashed border-pink-300 text-pink-600 rounded-xl font-semibold hover:bg-pink-50 transition flex items-center justify-center space-x-2"
            >
              <span className="text-xl">+</span>
              <span>Add New Contact</span>
            </button>
          )}
        </div>

        {/* Footer Safe Area */}
        <div className="h-4"></div>
      </div>
    </div>
  );
};
