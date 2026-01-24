import { supabase } from '../lib/supabase';

const getCurrentUserId = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  return user.id;
};

// Contacts API
export const contacts = {
  list: async ({ page = 1, limit = 10, search = '', companyId } = {}) => {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('contacts')
      .select('*, company:companies(id, name)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (companyId) {
      query = query.eq('company_id', companyId);
    }

    if (search) {
      query = query.or(
        `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%,job_title.ilike.%${search}%`
      );
    }

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);

    return {
      data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  },

  get: async (id) => {
    const { data, error } = await supabase
      .from('contacts')
      .select('*, company:companies(id, name), interactions(*)')
      .eq('id', id)
      .single();

    if (error) throw new Error(error.message);

    // Sort interactions by date descending and limit to 10
    if (data.interactions) {
      data.interactions = data.interactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);
    }

    return data;
  },

  create: async (contactData) => {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from('contacts')
      .insert({
        first_name: contactData.firstName,
        last_name: contactData.lastName,
        email: contactData.email || null,
        phone: contactData.phone || null,
        job_title: contactData.jobTitle || null,
        notes: contactData.notes || null,
        company_id: contactData.companyId || null,
        created_by_id: userId
      })
      .select('*, company:companies(id, name)')
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  update: async (id, contactData) => {
    const { data, error } = await supabase
      .from('contacts')
      .update({
        first_name: contactData.firstName,
        last_name: contactData.lastName,
        email: contactData.email || null,
        phone: contactData.phone || null,
        job_title: contactData.jobTitle || null,
        notes: contactData.notes || null,
        company_id: contactData.companyId || null
      })
      .eq('id', id)
      .select('*, company:companies(id, name)')
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { message: 'Contact deleted successfully' };
  }
};

// Companies API
export const companies = {
  list: async ({ page = 1, limit = 10, search = '' } = {}) => {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('companies')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (search) {
      query = query.or(`name.ilike.%${search}%,industry.ilike.%${search}%`);
    }

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);

    // Get contact counts
    const companiesWithCounts = await Promise.all(
      data.map(async (company) => {
        const { count: contactCount } = await supabase
          .from('contacts')
          .select('*', { count: 'exact', head: true })
          .eq('company_id', company.id);

        return { ...company, _count: { contacts: contactCount || 0 } };
      })
    );

    return {
      data: companiesWithCounts,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  },

  get: async (id) => {
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();

    if (companyError) throw new Error(companyError.message);

    const [{ data: companyContacts }, { data: companyInteractions }] = await Promise.all([
      supabase
        .from('contacts')
        .select('*')
        .eq('company_id', id)
        .order('created_at', { ascending: false }),
      supabase
        .from('interactions')
        .select('*, contact:contacts(first_name, last_name)')
        .eq('company_id', id)
        .order('date', { ascending: false })
        .limit(10)
    ]);

    return {
      ...company,
      contacts: companyContacts || [],
      interactions: companyInteractions || []
    };
  },

  create: async (companyData) => {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from('companies')
      .insert({
        name: companyData.name,
        industry: companyData.industry || null,
        website: companyData.website || null,
        address: companyData.address || null,
        phone: companyData.phone || null,
        notes: companyData.notes || null,
        created_by_id: userId
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  update: async (id, companyData) => {
    const { data, error } = await supabase
      .from('companies')
      .update({
        name: companyData.name,
        industry: companyData.industry || null,
        website: companyData.website || null,
        address: companyData.address || null,
        phone: companyData.phone || null,
        notes: companyData.notes || null
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { message: 'Company deleted successfully' };
  }
};

// Interactions API
export const interactions = {
  list: async ({ page = 1, limit = 20, contactId, companyId } = {}) => {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('interactions')
      .select(
        '*, contact:contacts(id, first_name, last_name), company:companies(id, name)',
        { count: 'exact' }
      )
      .order('date', { ascending: false })
      .range(from, to);

    if (contactId) {
      query = query.eq('contact_id', contactId);
    }

    if (companyId) {
      query = query.eq('company_id', companyId);
    }

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);

    return {
      data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  },

  create: async (interactionData) => {
    const userId = await getCurrentUserId();

    if (!interactionData.contactId && !interactionData.companyId) {
      throw new Error('Must specify a contact or company');
    }

    const { data, error } = await supabase
      .from('interactions')
      .insert({
        type: interactionData.type,
        description: interactionData.description,
        date: interactionData.date,
        contact_id: interactionData.contactId || null,
        company_id: interactionData.companyId || null,
        created_by_id: userId
      })
      .select('*, contact:contacts(id, first_name, last_name), company:companies(id, name)')
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('interactions')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { message: 'Interaction deleted successfully' };
  }
};
