import apiClient from "../client";
import { BuilderProfile, CreateBuilderProfileRequest } from "@/types/api";

export const builderProfilesApi = {
  /**
   * Fetch all builder profiles
   * GET /api/builder-profiles
   */
  getAll: async (): Promise<BuilderProfile[]> => {
    return apiClient.get<BuilderProfile[]>("/api/builder-profiles");
  },

  /**
   * Fetch a specific builder profile by ID
   * GET /api/builder-profiles/{id}
   */
  getById: async (id: number): Promise<BuilderProfile> => {
    return apiClient.get<BuilderProfile>(`/api/builder-profiles/${id}`);
  },

  /**
   * Fetch a builder profile linked to a specific user ID
   * GET /api/builder-profiles/user/{userId}
   */
  getByUserId: async (userId: number): Promise<BuilderProfile> => {
    return apiClient.get<BuilderProfile>(`/api/builder-profiles/user/${userId}`);
  },

  /**
   * Fetch only verified builder profiles
   * GET /api/builder-profiles/verified
   */
  getVerified: async (): Promise<BuilderProfile[]> => {
    return apiClient.get<BuilderProfile[]>("/api/builder-profiles/verified");
  },

  /**
   * Create a new builder profile
   * POST /api/builder-profiles
   */
  create: async (data: CreateBuilderProfileRequest): Promise<BuilderProfile> => {
    return apiClient.post<BuilderProfile>("/api/builder-profiles", data);
  },

  /**
   * Delete a builder profile by ID
   * DELETE /api/builder-profiles/{id}
   */
  delete: async (id: number): Promise<void> => {
    return apiClient.delete<void>(`/api/builder-profiles/${id}`);
  },
};

export default builderProfilesApi;
