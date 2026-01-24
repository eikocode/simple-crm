import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { contacts, companies } from '../api';
import ContactForm from '../components/ContactForm';
import InteractionForm from '../components/InteractionForm';
import { showToast } from '../components/Toast';

function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState(null);
  const [companyList, setCompanyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showInteractionForm, setShowInteractionForm] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [contactData, companiesData] = await Promise.all([
        contacts.get(id),
        companies.list({ limit: 100 })
      ]);
      setContact(contactData);
      setCompanyList(companiesData.data);
    } catch (error) {
      showToast(error.message, 'error');
      navigate('/contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    await contacts.update(id, data);
    showToast('Contact updated successfully');
    setEditing(false);
    loadData();
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this contact? This will also remove all associated interactions.')) {
      return;
    }

    try {
      await contacts.delete(id);
      showToast('Contact deleted successfully');
      navigate('/contacts');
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

  if (!contact) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/contacts')} className="text-gray-500 hover:text-gray-700">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {contact.first_name} {contact.last_name}
            </h1>
            {contact.company && (
              <Link to={`/companies/${contact.company.id}`} className="text-blue-600 hover:underline text-sm">
                {contact.company.name}
              </Link>
            )}
          </div>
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
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Edit Contact</h2>
            <ContactForm
              contact={contact}
              companies={companyList}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(false)}
            />
          </div>
        </div>
      )}

      {/* Contact Details */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Contact Details</h2>
        </div>
        <div className="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm font-medium text-gray-500">Email</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className="text-blue-600 hover:underline">
                  {contact.email}
                </a>
              ) : '-'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Phone</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contact.phone ? (
                <a href={`tel:${contact.phone}`} className="text-blue-600 hover:underline">
                  {contact.phone}
                </a>
              ) : '-'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Job Title</dt>
            <dd className="mt-1 text-sm text-gray-900">{contact.job_title || '-'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Company</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {contact.company ? (
                <Link to={`/companies/${contact.company.id}`} className="text-blue-600 hover:underline">
                  {contact.company.name}
                </Link>
              ) : '-'}
            </dd>
          </div>
          {contact.notes && (
            <div className="md:col-span-2">
              <dt className="text-sm font-medium text-gray-500">Notes</dt>
              <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{contact.notes}</dd>
            </div>
          )}
        </div>
      </div>

      {/* Interactions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Interaction History</h2>
          <button
            onClick={() => setShowInteractionForm(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Log Interaction
          </button>
        </div>
        <div className="divide-y divide-gray-200">
          {contact.interactions?.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No interactions logged yet.
            </div>
          ) : (
            contact.interactions?.map((interaction) => (
              <div key={interaction.id} className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getInteractionTypeColor(interaction.type)}`}>
                    {getInteractionTypeLabel(interaction.type)}
                  </span>
                  <span className="text-sm text-gray-500">{formatDate(interaction.date)}</span>
                </div>
                <p className="mt-1 text-sm text-gray-900">{interaction.description}</p>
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
              contactId={contact.id}
              companyId={contact.company_id}
              onSuccess={() => {
                setShowInteractionForm(false);
                loadData();
              }}
              onCancel={() => setShowInteractionForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ContactDetail;
