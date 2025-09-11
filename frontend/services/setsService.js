// services/setsService.js
//
// Functions for interacting with music sets on the backend.  These
// include standard CRUD operations as well as actions to increment
// play and download counts or upload associated files.  All calls
// return the unwrapped response data.

import api from './api';

const setsService = {
  /**
   * Retrieve a list of sets.  Accepts optional query parameters for
   * filtering and pagination.  The backend returns either an array or
   * an object with a `data` property; the caller is responsible for
   * handling whichever format is returned.
   */
  async getSets(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return await api.get(`/api/sets${qs ? `?${qs}` : ''}`);
  },

  /**
   * Retrieve all sets including unpublished ones (for admin)
   */
  async getAllSets(includeUnpublished = false) {
    try {
      const endpoint = includeUnpublished ? '/api/sets/admin' : '/api/sets';
      const response = await api.get(endpoint);
      return response.data || response;
    } catch (error) {
      console.error('Error fetching sets:', error);
      throw new Error('Error al obtener los sets');
    }
  },

  /** Retrieve a single set by its identifier. */
  async getSet(id) {
    try {
      const response = await api.get(`/api/sets/${id}`);
      return response.data || response;
    } catch (error) {
      console.error('Error fetching set:', error);
      throw new Error('Error al obtener el set');
    }
  },

  /** Create a new set.  Accepts a data object describing the set. */
  async createSet(data) {
    try {
      const response = await api.post('/api/sets', data);
      return response.data || response;
    } catch (error) {
      console.error('Error creating set:', error);
      const message = error.response?.data?.message || 'Error al crear el set';
      throw new Error(message);
    }
  },

  /** Update an existing set. */
  async updateSet(id, data) {
    try {
      const response = await api.put(`/api/sets/${id}`, data);
      return response.data || response;
    } catch (error) {
      console.error('Error updating set:', error);
      const message = error.response?.data?.message || 'Error al actualizar el set';
      throw new Error(message);
    }
  },

  /** Delete a set by its identifier. */
  async deleteSet(id) {
    try {
      await api.delete(`/api/sets/${id}`);
      return true;
    } catch (error) {
      console.error('Error deleting set:', error);
      const message = error.response?.data?.message || 'Error al eliminar el set';
      throw new Error(message);
    }
  },

  /** Toggle published status of a set */
  async togglePublished(id, published) {
    try {
      const response = await api.patch(`/api/sets/${id}/publish`, { published });
      return response.data || response;
    } catch (error) {
      console.error('Error toggling published status:', error);
      throw new Error('Error al cambiar el estado de publicación');
    }
  },

  /**
   * Upload a file associated with a set.  The backend expects
   * multipart/form-data with fields `file` and `type`.  Type may be
   * 'audio' or 'image' depending on the use case.  Additional form
   * fields can be supplied via params if needed.
   */
  async uploadSetFile(id, file, type = 'audio') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return await api.post(`/api/sets/${id}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** Increment the play counter for a given set. */
  async incrementPlayCount(id) {
    return await api.post(`/api/sets/${id}/play`);
  },

  /** Increment the download counter for a given set. */
  async incrementDownloadCount(id) {
    return await api.post(`/api/sets/${id}/download`);
  },
};

export default setsService;