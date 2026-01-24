import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { companies } from '../api';
import CompanyForm from '../components/CompanyForm';
import InteractionForm from '../components/InteractionForm';
import { showToast } from '../components/Toast';

function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showInteractionForm, setShowInteractionForm] = useState(false);

  useEffect(() => {
    loadCompany();
  }, [id]);

  const loadCompany = async () => {
    try {
      setLoading(true);
      const data = await companies.get(id);
      setCompany(data);
    } catch (error) {
      showToast(error.message, 'error');
      navigate('/companies');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    await companies.update(id, data);
    showToast('Company updated successfully');
    setEditing(false);
    loadCompany();
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this company? This will also remove all associated interactions.')) {
      return;
    }

    try {
      await companies.delete(id);
      showToast('Company deleted successfully');
      navigate('/companies');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getInteractionTypeLabel = (type) => {
    const labels = { CALL: 'Call', EMAIL: 'Email', MEETING: 'Meeting', NOTE: 'Note' };
    return labels[type] || type;
  };

  const getInteractionTypeColor = (type) => {
    const colors = {
      CALL: 'bg-green-100 text-green-800',
      EMAIL: 'bg-blue-100 text-blue-800',
      MEETING: 'bg-purple-100 text-purple-800',
      NOTE: 'bg-gray-100 text-gray-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!company) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/companies')} className="text-gray-500 hover:text-gray-700">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setEditing(true)}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Edit Company</h2>
            <CompanyForm company={company} onSubmit={handleUpdate} onCancel={() => setEditing(false)} />
          </div>
        </div>
      )}

      {/* Company Details */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Company Details</h2>
        </div>
        <div className="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm font-medium text-gray-500">Industry</dt>
            <dd className="mt-1 text-sm text-gray-900">{company.industry || '-'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Website</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {company.website ? (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {company.website}
                </a>
              ) : '-'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Phone</dt>
            <dd className="mt-1 text-sm text-gray-900">{company.phone || '-'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Address</dt>
            <dd className="mt-1 text-sm text-gray-900">{company.address || '-'}</dd>
          </div>
          {company.notes && (
            <div className="md:col-span-2">
              <dt className="text-sm font-medium text-gray-500">Notes</dt>
              <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{company.notes}</dd>
            </div>
          )}
        </div>
      </div>

      {/* Contacts */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Contacts ({company.contacts?.length || 0})</h2>
          <Link
            to="/contacts"
            state={{ openForm: true, companyId: company.id }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Add Contact
          </Link>
        </div>
        <div className="divide-y divide-gray-200">
          {company.contacts?.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No contacts linked to this company yet.
            </div>
          ) : (
            company.contacts?.map((contact) => (
              <Link
                key={contact.id}
                to={`/contacts/${contact.id}`}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {contact.first_name} {contact.last_name}
                  </div>
                  <div className="text-sm text-gray-500">{contact.job_title || contact.email || '-'}</div>
                </div>
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Interactions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Recent Interactions</h2>
          <button
            onClick={() => setShowInteractionForm(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Log Interaction
          </button>
        </div>
        <div className="divide-y divide-gray-200">
          {company.interactions?.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No interactions logged yet.
            </div>
          ) : (
            company.interactions?.map((interaction) => (
              <div key={interaction.id} className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getInteractionTypeColor(interaction.type)}`}>
                    {getInteractionTypeLabel(interaction.type)}
                  </span>
                  <span className="text-sm text-gray-500">{formatDate(interaction.date)}</span>
                </div>
                <p className="mt-1 text-sm text-gray-900">{interaction.description}</p>
                {interaction.contact && (
                  <p className="mt-1 text-sm text-gray-500">
                    With: {interaction.contact.first_name} {interaction.contact.last_name}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Interaction Form Modal */}
      {showInteractionForm && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Log Interaction</h2>
            <InteractionForm
              companyId={company.id}
              contacts={company.contacts}
              onSuccess={() => {
                setShowInteractionForm(false);
                loadCompany();
              }}
              onCancel={() => setShowInteractionForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default CompanyDetail;
