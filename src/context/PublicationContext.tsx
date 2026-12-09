import React, { createContext, useContext, useState, useEffect } from 'react';
import { Publication } from '../types';
import { apiRequest, ApiClientError } from '../lib/api';

interface PublicationContextType {
  publications: Publication[];
  isPublicationsLoading: boolean;
  publicationsError: string | null;
  publishedPublications: Publication[];
  works: Publication[];
  magazines: Publication[];
  getPublicationBySlug: (slug: string) => Publication | undefined;
  getPublicationById: (id: string) => Publication | undefined;
  refreshPublications: () => Promise<void>;
  updatePublication: (
    id: string,
    updates: Pick<Partial<Publication>, 'title' | 'description' | 'semester' | 'theme' | 'status' | 'publication_type' | 'editorial_stage'>,
  ) => Promise<void>;
  deletePublication: (id: string) => Promise<void>;
  
  // Server-verified administrator session
  isAdminAuthenticated: boolean;
  isAdminAuthLoading: boolean;
  adminAuthError: string | null;
  adminUsername: string | null;
  adminRole: 'super_admin' | 'admin' | null;
  refreshAdminSession: () => void;
  loginAdmin: (user: string, pass: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const PublicationContext = createContext<PublicationContextType | undefined>(undefined);

export const PublicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isPublicationsLoading, setIsPublicationsLoading] = useState(true);
  const [publicationsError, setPublicationsError] = useState<string | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminAuthLoading, setIsAdminAuthLoading] = useState(true);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState<'super_admin' | 'admin' | null>(null);
  const [authCheckVersion, setAuthCheckVersion] = useState(0);

  const fetchPublications = async (): Promise<Publication[]> => {
    const { items } = await apiRequest<{ items: Publication[] }>('/api/publications');
    return items;
  };

  const fetchAdminPublications = async (): Promise<Publication[]> => {
    const allItems: Publication[] = [];
    let page = 1;
    let totalPages = 1;

    do {
      const result = await apiRequest<{
        items: Publication[];
        pagination: { totalPages: number };
      }>(`/api/admin/publications?page=${page}&pageSize=100`);
      allItems.push(...result.items);
      totalPages = result.pagination.totalPages;
      page += 1;
    } while (page <= totalPages);

    return allItems;
  };

  const refreshPublications = async (): Promise<void> => {
    setPublicationsError(null);
    setIsPublicationsLoading(true);
    try {
      const items = isAdminAuthenticated
        ? await fetchAdminPublications()
        : await fetchPublications();
      setPublications(items);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Publikasi tidak dapat dimuat.';
      setPublicationsError(message);
      throw error;
    } finally {
      setIsPublicationsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    setIsAdminAuthLoading(true);
    setAdminAuthError(null);
    setIsPublicationsLoading(true);
    void (async () => {
      try {
        const { admin } = await apiRequest<{
          admin: { username: string; role: 'super_admin' | 'admin' };
        }>('/api/admin/auth/me');
        const items = await fetchAdminPublications();
        if (!active) return;
        setPublications(items);
        setIsAdminAuthenticated(true);
        setAdminUsername(admin.username);
        setAdminRole(admin.role);
        setPublicationsError(null);
      } catch (error: unknown) {
        if (!active) return;
        setIsAdminAuthenticated(false);
        setAdminUsername(null);
        setAdminRole(null);

        if (!(error instanceof ApiClientError && error.status === 401)) {
          setAdminAuthError(
            error instanceof Error ? error.message : 'Sesi admin tidak dapat diverifikasi.',
          );
        }

        try {
          const items = await fetchPublications();
          if (!active) return;
          setPublications(items);
          setPublicationsError(null);
        } catch (loadError) {
          if (!active) return;
          setPublicationsError(
            loadError instanceof Error ? loadError.message : 'Publikasi tidak dapat dimuat.',
          );
        }
      } finally {
        if (active) {
          setIsAdminAuthLoading(false);
          setIsPublicationsLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authCheckVersion]);

  const publishedPublications = publications.filter(p => p.status === 'published');
  const works = publishedPublications.filter(p => p.publication_type === 'work');
  const magazines = publishedPublications.filter(p => p.publication_type === 'magazine_issue');

  const getPublicationBySlug = (slug: string) => {
    return publications.find(p => p.slug === slug);
  };

  const getPublicationById = (id: string) => {
    return publications.find(p => p.id === id);
  };

  const updatePublication = async (
    id: string,
    updates: Pick<Partial<Publication>, 'title' | 'description' | 'semester' | 'theme' | 'status' | 'publication_type' | 'editorial_stage'>,
  ): Promise<void> => {
    await apiRequest(`/api/admin/publications/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...updates,
        publicationType: updates.publication_type,
        editorialStage: updates.editorial_stage,
        publication_type: undefined,
        editorial_stage: undefined,
      }),
    });
    await refreshPublications();
  };

  const deletePublication = async (id: string): Promise<void> => {
    await apiRequest(`/api/admin/publications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await refreshPublications();
  };

  const refreshAdminSession = () => {
    setAuthCheckVersion((version) => version + 1);
  };

  const loginAdmin = async (user: string, pass: string): Promise<void> => {
    const { admin } = await apiRequest<{
      admin: { username: string; role: 'super_admin' | 'admin' };
    }>(
      '/api/admin/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ username: user.trim(), password: pass }),
      },
    );
    const items = await fetchAdminPublications();
    setPublications(items);
    setPublicationsError(null);
    setAdminUsername(admin.username);
    setAdminRole(admin.role);
    setIsAdminAuthenticated(true);
    setAdminAuthError(null);
  };

  const logoutAdmin = async (): Promise<void> => {
    try {
      await apiRequest('/api/admin/auth/logout', { method: 'POST' });
    } catch (error) {
      if (!(error instanceof ApiClientError && error.status === 401)) {
        throw error;
      }
    }
    setIsAdminAuthenticated(false);
    setAdminUsername(null);
    setAdminRole(null);
    const items = await fetchPublications();
    setPublications(items);
    setPublicationsError(null);
  };

  return (
    <PublicationContext.Provider
      value={{
        publications,
        isPublicationsLoading,
        publicationsError,
        publishedPublications,
        works,
        magazines,
        getPublicationBySlug,
        getPublicationById,
        updatePublication,
        deletePublication,
        refreshPublications,
        isAdminAuthenticated,
        isAdminAuthLoading,
        adminAuthError,
        adminUsername,
        adminRole,
        refreshAdminSession,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </PublicationContext.Provider>
  );
};

export const usePublications = () => {
  const context = useContext(PublicationContext);
  if (!context) {
    throw new Error('usePublications must be used within a PublicationProvider');
  }
  return context;
};
