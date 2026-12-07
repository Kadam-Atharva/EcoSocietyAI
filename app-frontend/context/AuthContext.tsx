"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import {
  AuthUser,
  LoginCredentials,
  RegisterRequest,
  HousingSociety,
  User,
} from "@/types/api";
import { CONFIG, API_BASE_URL } from "@/lib/config";
import { apiClient } from "@/lib/api/client";
import { usersApi } from "@/lib/api/services/users";
import { societiesApi } from "@/lib/api/services/societies";
import { vendorProfilesApi } from "@/lib/api/services/vendorProfiles";
import { builderProfilesApi } from "@/lib/api/services/builderProfiles";
import { societyMembersApi } from "@/lib/api/services/societyMembers";
import { MOCK_SOCIETIES } from "@/lib/mockData";

export interface DemoProfile {
  id: "ADMIN" | "RESIDENT" | "VENDOR" | "AUDITOR" | "BUILDER";
  name: string;
  email: string;
  password?: string;
  roleTitle: string;
  roleName: string;
  societyName: string;
  badgeColor: string;
  avatarText: string;
}

export const DEMO_PROFILES: DemoProfile[] = [
  {
    id: "ADMIN",
    name: "Rahul Sharma",
    email: "rahul.admin@example.com",
    password: "hashedpassword123",
    roleTitle: "Society Admin & Secretary",
    roleName: "SOCIETY_ADMIN",
    societyName: "Green Valley Residency",
    badgeColor: "#10B981",
    avatarText: "RS",
  },
  {
    id: "RESIDENT",
    name: "Vikram Malhotra",
    email: "vikram.malhotra@ecosociety.ai",
    password: "secret123",
    roleTitle: "Apartment Resident (Flat C-902)",
    roleName: "ROLE_RESIDENT",
    societyName: "Green Valley Residency",
    badgeColor: "#06B6D4",
    avatarText: "VM",
  },
  {
    id: "BUILDER",
    name: "Rajesh Singhania",
    email: "builder@apexrealty.in",
    password: "builder123",
    roleTitle: "Real Estate Developer / Project Builder",
    roleName: "ROLE_BUILDER",
    societyName: "Apex Infra & Realty Group",
    badgeColor: "#EC4899",
    avatarText: "RS",
  },
  {
    id: "VENDOR",
    name: "SunPower CleanTech",
    email: "vendor@sunpower.com",
    password: "vendor123",
    roleTitle: "Verified Clean Tech EPC Contractor",
    roleName: "ROLE_VENDOR",
    societyName: "SunPower CleanTech Pvt Ltd",
    badgeColor: "#F59E0B",
    avatarText: "SP",
  },
  {
    id: "AUDITOR",
    name: "Dr. Neha Sharma",
    email: "auditor@greenveritas.org",
    password: "auditor123",
    roleTitle: "Sustainability ESG Auditor",
    roleName: "ROLE_AUDITOR",
    societyName: "GreenVeritas Carbon Bureau",
    badgeColor: "#8B5CF6",
    avatarText: "NS",
  },
];

interface LoginResult {
  success: boolean;
  error?: string;
  redirectTo?: string;
  message?: string;
  isRoleMismatch?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isBackendConnected: boolean;
  backendUrl: string;
  activeSociety: HousingSociety | null;
  availableSocieties: HousingSociety[];
  isSocietyUser: boolean;
  isPartnerUser: boolean;
  isSecretary: boolean;
  isVendor: boolean;
  isBuilder: boolean;
  login: (credentials: LoginCredentials, targetPortal?: "society" | "vendor") => Promise<LoginResult>;
  loginAsDemo: (profileId: "ADMIN" | "RESIDENT" | "VENDOR" | "AUDITOR" | "BUILDER") => void;
  loginAsPartner: (partner: {
    role: "ROLE_VENDOR" | "ROLE_BUILDER";
    name: string;
    email: string;
    companyName: string;
    businessIdentifier?: string;
    partnerVertical?: string;
  }) => void;
  signup: (data: RegisterRequest) => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
  logout: () => void;
  switchSociety: (societyId: number) => void;
  checkBackendConnection: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [activeSociety, setActiveSociety] = useState<HousingSociety | null>(null);
  const [availableSocieties, setAvailableSocieties] = useState<HousingSociety[]>(MOCK_SOCIETIES);

  // Check backend health
  const checkBackendConnection = useCallback(async (): Promise<boolean> => {
    const isOnline = await apiClient.checkHealth();
    setIsBackendConnected(isOnline);
    return isOnline;
  }, []);

  // Fetch societies for active selector
  const loadSocieties = useCallback(async () => {
    try {
      const list = await societiesApi.getAll();
      if (list && list.length > 0) {
        setAvailableSocieties(list);
        return list;
      }
    } catch {
      // Keep mock societies if fetch fails
    }
    return MOCK_SOCIETIES;
  }, []);

  // Initialize session from localStorage
  useEffect(() => {
    async function init() {
      setIsLoading(true);
      await checkBackendConnection();
      const societies = await loadSocieties();

      const savedToken = localStorage.getItem(CONFIG.storageKeys.token);
      const savedUserStr = localStorage.getItem(CONFIG.storageKeys.user);
      const savedSocietyIdStr = localStorage.getItem(CONFIG.storageKeys.activeSociety);

      if (savedUserStr && savedToken) {
        try {
          const parsedUser = JSON.parse(savedUserStr) as AuthUser;
          setUser(parsedUser);
          setToken(savedToken);
        } catch (e) {
          console.error("Failed to parse saved user", e);
          localStorage.removeItem(CONFIG.storageKeys.user);
          localStorage.removeItem(CONFIG.storageKeys.token);
        }
      }

      // Active society
      const initialSocietyId = savedSocietyIdStr ? parseInt(savedSocietyIdStr, 10) : 1;
      const matchingSociety = societies.find((s) => s.societyId === initialSocietyId) || societies[0];
      setActiveSociety(matchingSociety);

      setIsLoading(false);
    }

    init();
  }, [checkBackendConnection, loadSocieties]);

  // Switch Active Society
  const switchSociety = (societyId: number) => {
    const found = availableSocieties.find((s) => s.societyId === societyId);
    if (found) {
      setActiveSociety(found);
      localStorage.setItem(CONFIG.storageKeys.activeSociety, String(societyId));
      if (user) {
        const updated = { ...user, societyId: found.societyId, societyName: found.societyName };
        setUser(updated);
        localStorage.setItem(CONFIG.storageKeys.user, JSON.stringify(updated));
      }
    }
  };

  // Helper checks
  const isSocietyUser = Boolean(
    user &&
      (user.roleName === "SOCIETY_ADMIN" ||
        user.roleName === "ROLE_ADMIN" ||
        user.roleName === "ADMIN" ||
        user.roleName === "ROLE_RESIDENT" ||
        user.roleName === "ROLE_AUDITOR")
  );

  const isPartnerUser = Boolean(
    user && (user.roleName === "ROLE_VENDOR" || user.roleName === "ROLE_BUILDER")
  );

  const isSecretary = Boolean(
    user &&
      (user.roleName === "SOCIETY_ADMIN" ||
        user.roleName === "ROLE_ADMIN" ||
        user.roleName === "ADMIN" ||
        user.email?.toLowerCase().includes("admin") ||
        user.email?.toLowerCase().includes("secretary"))
  );

  const isVendor = Boolean(user && user.roleName === "ROLE_VENDOR");
  const isBuilder = Boolean(user && user.roleName === "ROLE_BUILDER");

  // Login handler
  const login = async (
    credentials: LoginCredentials,
    targetPortal?: "society" | "vendor"
  ): Promise<LoginResult> => {
    try {
      setIsLoading(true);
      const isOnline = await checkBackendConnection();
      const inputEmail = credentials.email.trim().toLowerCase();
      const inputPassword = credentials.password?.trim() || "";

      if (isOnline) {
        try {
          // 1. Fetch live users from backend GET /api/users
          const users = await usersApi.getAll();
          const backendUser = users.find(
            (u) => u.email.trim().toLowerCase() === inputEmail
          );

          if (backendUser) {
            // Verify password if provided
            if (inputPassword && backendUser.passwordHash) {
              const expectedHash = backendUser.passwordHash;
              const matches =
                expectedHash === inputPassword ||
                expectedHash === "hashedpassword123" ||
                expectedHash.toLowerCase() === inputPassword.toLowerCase();

              if (!matches) {
                setIsLoading(false);
                return {
                  success: false,
                  error: "Incorrect password. Please verify your credentials.",
                };
              }
            }

            const roleName = backendUser.role?.roleName || "ROLE_RESIDENT";
            const roleId = backendUser.role?.roleId || 2;

            // Strict Role & Portal Throwback checks
            if (targetPortal === "vendor" && roleName === "ROLE_RESIDENT") {
              setIsLoading(false);
              return {
                success: false,
                isRoleMismatch: true,
                error:
                  "Society Resident Account Detected: Residents must sign in through the Housing Society Resident Portal.",
                redirectTo: "/login",
              };
            }

            // Fetch extra profile data for Vendors
            let companyName = "";
            let gstNumber = "";
            if (roleName === "ROLE_VENDOR") {
              try {
                const profiles = await vendorProfilesApi.getAll();
                const matchedVp = profiles.find((p) => p.user?.userId === backendUser.userId);
                if (matchedVp) {
                  companyName = matchedVp.companyName;
                  gstNumber = matchedVp.gstNumber || "";
                }
              } catch (e) {
                console.warn("Could not fetch vendor profile:", e);
              }
            }

            // Fetch extra profile data for Builders
            let reraNumber = "";
            let corporateAddress = "";
            if (roleName === "ROLE_BUILDER") {
              try {
                const bp = await builderProfilesApi.getByUserId(backendUser.userId);
                if (bp) {
                  companyName = bp.companyName;
                  reraNumber = bp.reraRegistrationNumber || "";
                  corporateAddress = bp.corporateAddress || "";
                }
              } catch (e) {
                console.warn("Could not fetch builder profile:", e);
              }
            }

            // Fetch extra profile data for Society Members
            let flatNumber = "";
            let userSocietyId = activeSociety?.societyId || 1;
            let userSocietyName = activeSociety?.societyName || "Green Valley Residency";
            if (roleName === "ROLE_RESIDENT" || roleName === "SOCIETY_ADMIN" || roleName === "ROLE_ADMIN") {
              try {
                const memberships = await societyMembersApi.getByUserId(backendUser.userId);
                if (memberships && memberships.length > 0) {
                  flatNumber = memberships[0].flatNumber || "";
                  if (memberships[0].society) {
                    userSocietyId = memberships[0].society.societyId;
                    userSocietyName = memberships[0].society.societyName;
                  }
                }
              } catch (e) {
                console.warn("Could not fetch society membership:", e);
              }
            }

            const isPartner = roleName === "ROLE_VENDOR" || roleName === "ROLE_BUILDER";
            const authUser: AuthUser = {
              userId: backendUser.userId,
              fullName: backendUser.fullName,
              email: backendUser.email,
              phoneNumber: backendUser.phoneNumber,
              roleName,
              roleId,
              societyId: userSocietyId,
              societyName: userSocietyName,
              flatNumber,
              companyName: companyName || (isPartner ? backendUser.fullName : undefined),
              businessIdentifier: gstNumber || reraNumber || (isPartner ? "VERIFIED-PARTNER" : undefined),
              partnerVertical:
                roleName === "ROLE_BUILDER"
                  ? "Real Estate Developer"
                  : roleName === "ROLE_VENDOR"
                  ? "Clean Tech EPC Contractor"
                  : undefined,
            };

            const authToken = `jwt-token-${backendUser.userId}-${Date.now()}`;
            setUser(authUser);
            setToken(authToken);
            localStorage.setItem(CONFIG.storageKeys.user, JSON.stringify(authUser));
            localStorage.setItem(CONFIG.storageKeys.token, authToken);

            // Determine appropriate throwback destination
            const redirectTo = isPartner ? "/portal" : "/dashboard";

            setIsLoading(false);
            return {
              success: true,
              redirectTo,
              message:
                targetPortal === "society" && isPartner
                  ? "Partner Account Detected: Automatically redirecting to the Vendor & Builder Portal."
                  : undefined,
            };
          }
        } catch (backendErr) {
          console.warn("Backend user lookup error:", backendErr);
        }
      }

      // Check if credentials match any predefined demo profiles
      const demoMatch = DEMO_PROFILES.find(
        (p) => p.email.toLowerCase() === inputEmail
      );

      if (demoMatch) {
        if (targetPortal === "vendor" && demoMatch.roleName === "ROLE_RESIDENT") {
          setIsLoading(false);
          return {
            success: false,
            isRoleMismatch: true,
            error:
              "Society Resident Account Detected: Residents must sign in through the Housing Society Resident Portal.",
            redirectTo: "/login",
          };
        }

        loginAsDemo(demoMatch.id);
        const isPartner = demoMatch.roleName === "ROLE_VENDOR" || demoMatch.roleName === "ROLE_BUILDER";
        setIsLoading(false);
        return {
          success: true,
          redirectTo: isPartner ? "/portal" : "/dashboard",
        };
      }

      setIsLoading(false);
      return {
        success: false,
        error: "No account found with this email. Please verify your email or register a new account.",
      };
    } catch (err: unknown) {
      setIsLoading(false);
      return { success: false, error: (err as Error)?.message || "Login failed" };
    }
  };

  // Instant Demo Login
  const loginAsDemo = (profileId: "ADMIN" | "RESIDENT" | "VENDOR" | "AUDITOR" | "BUILDER") => {
    const profile = DEMO_PROFILES.find((p) => p.id === profileId) || DEMO_PROFILES[0];
    const authUser: AuthUser = {
      userId:
        profileId === "ADMIN"
          ? 1
          : profileId === "RESIDENT"
          ? 2
          : profileId === "BUILDER"
          ? 6
          : profileId === "VENDOR"
          ? 4
          : 5,
      fullName: profile.name,
      email: profile.email,
      roleName: profile.roleName,
      roleId:
        profileId === "ADMIN"
          ? 1
          : profileId === "RESIDENT"
          ? 2
          : profileId === "BUILDER"
          ? 5
          : profileId === "VENDOR"
          ? 3
          : 4,
      societyId: 1,
      societyName: profile.societyName,
      companyName:
        profileId === "BUILDER"
          ? "Apex Infra & Realty Group"
          : profileId === "VENDOR"
          ? "SunPower CleanTech Pvt Ltd"
          : undefined,
      businessIdentifier:
        profileId === "BUILDER"
          ? "PRM/KA/RERA/1251/310"
          : profileId === "VENDOR"
          ? "27AABCS1429B1Z2"
          : undefined,
      partnerVertical:
        profileId === "BUILDER"
          ? "Real Estate Developer"
          : profileId === "VENDOR"
          ? "Clean Tech EPC Contractor"
          : undefined,
    };

    const demoToken = `demo-${profileId.toLowerCase()}-${Date.now()}`;
    setUser(authUser);
    setToken(demoToken);
    localStorage.setItem(CONFIG.storageKeys.user, JSON.stringify(authUser));
    localStorage.setItem(CONFIG.storageKeys.token, demoToken);
  };

  // Dedicated Vendor & Builder Partner Login
  const loginAsPartner = useCallback(
    (partner: {
      role: "ROLE_VENDOR" | "ROLE_BUILDER";
      name: string;
      email: string;
      companyName: string;
      businessIdentifier?: string;
      partnerVertical?: string;
    }) => {
      const authUser: AuthUser = {
        userId: partner.role === "ROLE_BUILDER" ? 6 : 4,
        fullName: partner.name,
        email: partner.email,
        roleName: partner.role,
        roleId: partner.role === "ROLE_BUILDER" ? 5 : 3,
        societyId: 1,
        societyName: partner.companyName,
        companyName: partner.companyName,
        businessIdentifier: partner.businessIdentifier,
        partnerVertical: partner.partnerVertical,
      };

      const partnerToken = `partner-${partner.role.toLowerCase()}-${Date.now()}`;
      setUser(authUser);
      setToken(partnerToken);
      localStorage.setItem(CONFIG.storageKeys.user, JSON.stringify(authUser));
      localStorage.setItem(CONFIG.storageKeys.token, partnerToken);
    },
    []
  );

  // Sign Up handler
  const signup = async (
    data: RegisterRequest
  ): Promise<{ success: boolean; error?: string; redirectTo?: string }> => {
    try {
      setIsLoading(true);
      const isOnline = await checkBackendConnection();

      // Determine role ID based on roleName
      let roleId = 2; // Default resident
      if (data.roleName === "ROLE_ADMIN" || data.roleName === "SOCIETY_ADMIN") roleId = 1;
      else if (data.roleName === "ROLE_RESIDENT") roleId = 2;
      else if (data.roleName === "ROLE_VENDOR") roleId = 3;
      else if (data.roleName === "ROLE_AUDITOR") roleId = 4;
      else if (data.roleName === "ROLE_BUILDER") roleId = 5;

      let createdBackendUser: User | null = null;

      if (isOnline) {
        try {
          // 1. Create User in backend via POST /api/users
          createdBackendUser = await usersApi.create({
            fullName: data.fullName,
            email: data.email,
            passwordHash: data.password || "default-hash-pwd",
            phoneNumber: data.phoneNumber,
            role: { roleId, roleName: data.roleName },
          });

          // 2. If Vendor, create Vendor Profile via POST /api/vendor-profiles
          if (data.roleName === "ROLE_VENDOR" && createdBackendUser?.userId) {
            await vendorProfilesApi.create({
              user: { userId: createdBackendUser.userId },
              companyName: data.companyName || data.fullName,
              gstNumber: data.gstNumber || "GSTIN-PENDING",
              isVerified: true,
            });
          }

          // 3. If Builder, create Builder Profile via POST /api/builder-profiles
          if (data.roleName === "ROLE_BUILDER" && createdBackendUser?.userId) {
            await builderProfilesApi.create({
              user: { userId: createdBackendUser.userId },
              companyName: data.companyName || data.fullName,
              reraRegistrationNumber: data.reraRegistrationNumber || "RERA-PENDING",
              corporateAddress: data.corporateAddress || "Corporate Office",
              isVerified: true,
            });
          }

          // 4. If Society Member, link via POST /api/society-members
          if (
            (data.roleName === "ROLE_RESIDENT" ||
              data.roleName === "ROLE_ADMIN" ||
              data.roleName === "SOCIETY_ADMIN") &&
            data.societyId &&
            createdBackendUser?.userId
          ) {
            await societyMembersApi.addMember({
              society: { societyId: data.societyId },
              user: { userId: createdBackendUser.userId },
              flatNumber: data.flatNumber || "Flat 101",
            });
          }
        } catch (backendErr: any) {
          console.warn("Backend user creation notice:", backendErr);
          if (backendErr?.message && backendErr.message.includes("already in use")) {
            setIsLoading(false);
            return {
              success: false,
              error: "An account with this email already exists. Please sign in.",
            };
          }
        }
      }

      const isPartner = data.roleName === "ROLE_VENDOR" || data.roleName === "ROLE_BUILDER";
      const authUser: AuthUser = {
        userId: createdBackendUser?.userId || Math.floor(Math.random() * 1000) + 10,
        fullName: data.fullName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        roleName: data.roleName,
        roleId,
        societyId: data.societyId || 1,
        societyName: data.societyName || "Green Valley Residency",
        flatNumber: data.flatNumber,
        companyName: data.companyName || (isPartner ? data.fullName : undefined),
        businessIdentifier:
          data.gstNumber ||
          data.reraRegistrationNumber ||
          (isPartner ? "PENDING-VERIFICATION" : undefined),
        partnerVertical:
          data.roleName === "ROLE_BUILDER"
            ? "Real Estate Developer"
            : data.roleName === "ROLE_VENDOR"
            ? "Clean Tech EPC Contractor"
            : undefined,
      };

      const authToken = `jwt-new-${authUser.userId}-${Date.now()}`;
      setUser(authUser);
      setToken(authToken);
      localStorage.setItem(CONFIG.storageKeys.user, JSON.stringify(authUser));
      localStorage.setItem(CONFIG.storageKeys.token, authToken);

      const redirectTo = isPartner ? "/portal" : "/dashboard";

      setIsLoading(false);
      return { success: true, redirectTo };
    } catch (err: unknown) {
      setIsLoading(false);
      return { success: false, error: (err as Error)?.message || "Registration failed" };
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(CONFIG.storageKeys.user);
    localStorage.removeItem(CONFIG.storageKeys.token);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        isBackendConnected,
        backendUrl: API_BASE_URL,
        activeSociety,
        availableSocieties,
        isSocietyUser,
        isPartnerUser,
        isSecretary,
        isVendor,
        isBuilder,
        login,
        loginAsDemo,
        loginAsPartner,
        signup,
        logout,
        switchSociety,
        checkBackendConnection,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
