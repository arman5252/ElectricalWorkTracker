import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import { 
  CableEntry, 
  CableLayingStatus, 
  CableTerminationStatus,
  CommissioningStatus, 
  BoqItem, 
  ProjectSettings, 
  AppUser,
  WorkAssignment,
  STAFF_MEMBERS,
  StaffEditRecord,
  StaffAccountItem,
  UserRole,
  CableStockItem,
  OtherMaterialStockItem,
  AccessConfig,
  ProjectDocument,
  DocumentCategory
} from '../types';
import { 
  AUTH_STORAGE_KEY, 
  canEditSchedule, 
  canSignApproval, 
  isStaffProfile,
  loadStoredStaffAccounts,
  mergeStaffAccountsWithDefaults,
  saveStoredStaffAccounts,
  DEFAULT_STAFF_ACCOUNTS
} from '../services/authService';
import { initialCables, boqSummary, projectMeta } from '../data/cableData';
import { INITIAL_EDIT_HISTORY } from '../data/editHistoryData';
import {
  HANDOVER_CHECKLIST_ITEMS,
  PROJECT_PUNCH_LIST_ITEMS,
  HandoverChecklistItem,
  PunchListItem,
  HandoverOverrides
} from '../data/handoverChecklist';
import {
  ALL_TERMINATION_SPECS,
  CableTerminationSpec
} from '../data/cableTerminationSpecs';
import { 
  getSupabaseClient, 
  fetchAllCablesFromSupabase, 
  updateCableInSupabase, 
  bulkSeedCablesToSupabase,
  mapDbRowToCableEntry,
  sortCablesInOrder,
  fetchWorkAssignmentsFromSupabase,
  saveWorkAssignmentsToSupabase,
  WORK_ASSIGNMENTS_RECORD_ID,
  fetchEditHistoryFromSupabase,
  saveEditHistoryToSupabase,
  EDIT_HISTORY_RECORD_ID,
  fetchStaffAccountsFromSupabase,
  saveStaffAccountsToSupabase,
  STAFF_ACCOUNTS_RECORD_ID,
  fetchCustomStatusesFromSupabase,
  saveCustomStatusesToSupabase,
  CUSTOM_STATUSES_RECORD_ID,
  fetchCableStockFromSupabase,
  saveCableStockToSupabase,
  CABLE_STOCK_RECORD_ID,
  fetchHandoverDataFromSupabase,
  saveHandoverDataToSupabase,
  HANDOVER_DATA_RECORD_ID,
  fetchTerminationSpecsFromSupabase,
  saveTerminationSpecsToSupabase,
  TERMINATION_SPECS_RECORD_ID,
  fetchDocumentsMetaFromSupabase,
  saveDocumentsMetaToSupabase,
  uploadDocumentPayloadToSupabase,
  fetchDocumentDataUrlFromSupabase,
  deleteDocumentPayloadFromSupabase,
  DOCUMENTS_META_RECORD_ID,
  fetchOtherMaterialsStockFromSupabase,
  saveOtherMaterialsStockToSupabase,
  OTHER_MATERIALS_STOCK_RECORD_ID,
  fetchAccessConfigFromSupabase,
  saveAccessConfigToSupabase,
  ACCESS_CONFIG_RECORD_ID
} from '../services/supabaseService';
import * as XLSX from 'xlsx';

const STORAGE_KEY = 'volttrack_cables_schedule_state_v4_uploaded';
const CABLES_DIRTY_IDS_KEY = 'volttrack_cables_dirty_ids_v1';
const SETTINGS_KEY = 'volttrack_settings_state_v3';
const ASSIGNMENTS_STORAGE_KEY = 'volttrack_work_assignments_v1';
const ASSIGNMENTS_DIRTY_KEY = 'volttrack_work_assignments_dirty_v1';
const EDIT_HISTORY_STORAGE_KEY = 'volttrack_staff_edit_history_v1';
const CUSTOM_STATUSES_STORAGE_KEY = 'volttrack_custom_status_options_v1';
const CABLE_STOCK_STORAGE_KEY = 'volttrack_cable_stock_v1';
const CABLE_STOCK_DIRTY_KEY = 'volttrack_cable_stock_dirty_v1';
const HANDOVER_STORAGE_KEY = 'volttrack_handover_overrides_v1';
const HANDOVER_DIRTY_KEY = 'volttrack_handover_dirty_v1';
const TERMINATION_SPECS_STORAGE_KEY = 'volttrack_termination_specs_overrides_v1';
const TERMINATION_SPECS_DIRTY_KEY = 'volttrack_termination_specs_dirty_v1';
const DOCUMENTS_META_STORAGE_KEY = 'volttrack_documents_meta_v1';
const DOC_PAYLOAD_PREFIX = 'volttrack_doc_payload_';
const OTHER_MATERIALS_STOCK_STORAGE_KEY = 'volttrack_other_materials_stock_v1';
const OTHER_MATERIALS_STOCK_DIRTY_KEY = 'volttrack_other_materials_stock_dirty_v1';
const ACCESS_CONFIG_STORAGE_KEY = 'volttrack_access_config_v1';
const DEFAULT_ENTRY_LOGIN_CODE = '30MW2026';
const DEFAULT_TURNSTILE_SITE_KEY = '0x4AAAAAAG_luyxeVUOXB5Xo';
const LEGACY_TEST_TURNSTILE_SITE_KEY = '1x00000000000000000000AA';

export function normalizeCableStockKey(cableType: string, conductorSize: string): string {
  const normType = (cableType || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const normSize = (conductorSize || '').trim().replace(/\s+/g, ' ').toLowerCase();
  return `${normType}::${normSize}`;
}

function parseTimestampMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function dedupeCableStockList(list: CableStockItem[]): CableStockItem[] {
  const map = new Map<string, CableStockItem>();
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const key = normalizeCableStockKey(item.cableType || '', item.conductorSize || '');
    const existing = map.get(key);
    if (!existing || parseTimestampMs(item.updatedAt) >= parseTimestampMs(existing.updatedAt)) {
      map.set(key, item);
    }
  }
  return Array.from(map.values());
}

function mergeCableStockByTimestamp(
  localList: CableStockItem[],
  remoteList: CableStockItem[]
): CableStockItem[] {
  const merged = new Map<string, CableStockItem>();
  for (const item of remoteList) {
    if (!item || typeof item !== 'object') continue;
    merged.set(normalizeCableStockKey(item.cableType || '', item.conductorSize || ''), item);
  }
  for (const item of localList) {
    if (!item || typeof item !== 'object') continue;
    const key = normalizeCableStockKey(item.cableType || '', item.conductorSize || '');
    const existing = merged.get(key);
    if (!existing || parseTimestampMs(item.updatedAt) >= parseTimestampMs(existing.updatedAt)) {
      merged.set(key, item);
    }
  }
  return Array.from(merged.values());
}

function mergeWorkAssignmentsList(localList: WorkAssignment[], remoteList: WorkAssignment[]): WorkAssignment[] {
  const map = new Map<string, WorkAssignment>();
  for (const item of remoteList) {
    if (item && item.id) map.set(item.id, item);
  }
  for (const item of localList) {
    if (!item || !item.id) continue;
    const existing = map.get(item.id);
    if (!existing || parseTimestampMs(item.createdAt) >= parseTimestampMs(existing.createdAt)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values()).sort((a, b) => parseTimestampMs(b.createdAt) - parseTimestampMs(a.createdAt));
}

function mergeHandoverOverridesData(localData: HandoverOverrides, remoteData: HandoverOverrides): HandoverOverrides {
  const checklist: HandoverOverrides['checklist'] = { ...(remoteData?.checklist || {}) };
  for (const [k, v] of Object.entries(localData?.checklist || {})) {
    const numKey = Number(k);
    checklist[numKey] = { ...(checklist[numKey] || {}), ...v };
  }
  const punchList: HandoverOverrides['punchList'] = { ...(remoteData?.punchList || {}) };
  for (const [k, v] of Object.entries(localData?.punchList || {})) {
    const numKey = Number(k);
    punchList[numKey] = { ...(punchList[numKey] || {}), ...v };
  }
  return { checklist, punchList };
}

function mergeTerminationSpecsData(
  localData: Record<string, Partial<CableTerminationSpec>>,
  remoteData: Record<string, Partial<CableTerminationSpec>>
): Record<string, Partial<CableTerminationSpec>> {
  const merged: Record<string, Partial<CableTerminationSpec>> = { ...(remoteData || {}) };
  for (const [k, v] of Object.entries(localData || {})) {
    merged[k] = { ...(merged[k] || {}), ...v };
  }
  return merged;
}

function mergeEditHistoryList(localList: StaffEditRecord[], remoteList: StaffEditRecord[], maxRecords: number): StaffEditRecord[] {
  const map = new Map<string, StaffEditRecord>();
  for (const r of [...remoteList, ...localList]) {
    if (r && r.id && !map.has(r.id)) {
      map.set(r.id, r);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => parseTimestampMs(b.timestamp) - parseTimestampMs(a.timestamp))
    .slice(0, maxRecords);
}

export const DEFAULT_STATUS_OPTIONS: string[] = [
  'Complete By VEL',
  'Complete By Bargen',
  'Progress',
  'Pending',
  'Scope of Bargen',
  'Scope of VEL',
  'Scope of Akij',
  'Out of Scope',
  'N/A'
];

export const INITIAL_WORK_ASSIGNMENTS: WorkAssignment[] = [
  {
    id: 'WRK-2026-001',
    title: 'Pre-Commissioning Megger Test on Trafo Feeder PCC1W01*',
    description: 'Perform 2.5kV insulation resistance (megger) test between phases and earth before connection to Auxiliary Transformer 1. Record all readings in log.',
    taskType: 'Insulation & Megger Test',
    priority: 'High',
    status: 'In Progress',
    assignedToName: 'Nayem Siddik',
    assignedToUsername: 'Nayem',
    assignedByName: 'Md Fahad (Manager PP)',
    assignedByUsername: 'Fahad',
    cableTag: 'PCC1W01*',
    cableId: 'LV-001',
    section: 'PCC (Power Control Center)',
    scheduleType: 'LV Power Cable Schedule',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    notes: 'Safety clearance obtained. Trafo secondary isolated.'
  },
  {
    id: 'WRK-2026-002',
    title: 'Inspect Generator Junction Box Cable Clamping',
    description: 'Verify 4C x 2.5 2XWY cable gland tight seal and wire ferrules numbering at Generator Junction Box for G1W01.',
    taskType: 'Glanding & Termination',
    priority: 'Urgent',
    status: 'Assigned',
    assignedToName: 'Mossadek Hossain',
    assignedToUsername: 'Mossadek',
    assignedByName: 'Md Fahad (Manager PP)',
    assignedByUsername: 'Fahad',
    cableTag: 'G1W01',
    cableId: 'CTRL-001',
    section: 'GENERATOR CONTROL CABINET GCC-1',
    scheduleType: 'Control Cable Schedule',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  },
  {
    id: 'WRK-2026-003',
    title: 'Final Commissioning Check for EMCC-1 Incomer',
    description: 'Verify 3.5C x 240 YFY voltage drop and phase sequencing before energization of PCC1W03.',
    taskType: 'Commissioning',
    priority: 'High',
    status: 'Completed',
    assignedToName: 'Md Fahad',
    assignedToUsername: 'Fahad',
    assignedByName: 'Nayem Siddik (Sr. Engr)',
    assignedByUsername: 'Nayem',
    cableTag: 'PCC1W03',
    cableId: 'LV-003',
    section: 'PCC (Power Control Center)',
    scheduleType: 'LV Power Cable Schedule',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    completionRemarks: 'Phase rotation verified L1-L2-L3 clockwise. Ready for full energization.'
  }
];

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface AppContextType {
  cables: CableEntry[];
  boq: BoqItem[];
  settings: ProjectSettings;
  activeView: 'schedule' | 'assignments' | 'stock' | 'other-stock' | 'termination-spec' | 'handover' | 'documents' | 'analytics';
  setActiveView: (view: 'schedule' | 'assignments' | 'stock' | 'other-stock' | 'termination-spec' | 'handover' | 'documents' | 'analytics') => void;
  selectedCable: CableEntry | null;
  setSelectedCable: (cable: CableEntry | null) => void;

  // Work Assignments
  workAssignments: WorkAssignment[];
  isAssignModalOpen: boolean;
  setIsAssignModalOpen: (open: boolean) => void;
  preselectedCableForAssignment: CableEntry | null;
  setPreselectedCableForAssignment: (cable: CableEntry | null) => void;
  openAssignWorkModal: (cable?: CableEntry | null) => void;
  createWorkAssignment: (data: Omit<WorkAssignment, 'id' | 'createdAt'>) => Promise<WorkAssignment>;
  updateWorkAssignment: (id: string, updates: Partial<WorkAssignment>) => Promise<boolean>;
  deleteWorkAssignment: (id: string) => Promise<boolean>;
  
  // Authentication & Permissions
  currentUser: AppUser | null;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  profileModalTab: 'profile' | 'history' | 'accounts';
  setProfileModalTab: (tab: 'profile' | 'history' | 'accounts') => void;
  isImportModalOpen: boolean;
  setIsImportModalOpen: (open: boolean) => void;
  login: (user: AppUser) => void;
  logout: () => void;
  canEdit: boolean;
  isStaff: boolean;
  canApproveLevel: (level: 1 | 2 | 3) => boolean;

  // Staff Credentials & Security (Admin Managed)
  staffAccounts: StaffAccountItem[];
  updateStaffCredentials: (staffId: string, newUsername: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  addStaffAccount: (input: { name: string; title: string; role: UserRole; username: string; password: string }) => Promise<{ success: boolean; message: string }>;
  removeStaffAccount: (staffId: string) => Promise<{ success: boolean; message: string }>;
  resetStaffCredentialsToDefault: () => Promise<void>;

  // Custom Dynamic Status Options
  customStatusOptions: string[];
  allStatusOptions: string[];
  addCustomStatusOption: (newOption: string) => Promise<boolean>;
  removeCustomStatusOption: (optionToRemove: string) => Promise<boolean>;

  // Remaining Cable Stock Management
  cableStock: CableStockItem[];
  upsertCableStockItem: (item: Partial<CableStockItem> & { cableType: string; conductorSize: string }) => Promise<boolean>;
  deleteCableStockItem: (id: string, cableType?: string, conductorSize?: string) => Promise<boolean>;
  restoreHiddenCableStock: () => Promise<void>;
  bulkImportCableStock: (items: CableStockItem[]) => Promise<void>;

  // Other Materials Stock Management
  otherMaterialsStock: OtherMaterialStockItem[];
  upsertOtherMaterialItem: (item: Partial<OtherMaterialStockItem> & { materialName: string }) => Promise<boolean>;
  deleteOtherMaterialItem: (id: string) => Promise<boolean>;

  // Entry Gate & Cloudflare Verification Config
  accessConfig: AccessConfig;
  updateAccessConfig: (patch: Partial<AccessConfig>) => Promise<boolean>;

  // Handover Checklist & Punch List Management
  handoverChecklist: HandoverChecklistItem[];
  handoverPunchList: PunchListItem[];
  updateHandoverChecklistItem: (slNo: number, patch: Partial<HandoverChecklistItem>) => Promise<boolean>;
  updatePunchListItem: (slNo: number, patch: Partial<PunchListItem>) => Promise<boolean>;

  // Cable Termination Specs Management
  terminationSpecs: CableTerminationSpec[];
  updateTerminationSpec: (specId: string, patch: Partial<CableTerminationSpec>) => Promise<boolean>;
  addTerminationSpec: (spec: Omit<CableTerminationSpec, 'id'>) => Promise<string | null>;

  // Report, Manual and Design Document Library
  projectDocuments: ProjectDocument[];
  uploadProjectDocument: (params: {
    file: File;
    title: string;
    category: DocumentCategory;
    description?: string;
  }) => Promise<boolean>;
  getProjectDocumentDataUrl: (doc: ProjectDocument) => Promise<string | null>;
  deleteProjectDocument: (docId: string) => Promise<boolean>;

  // Staff Edit History & Audit Logs
  editHistory: StaffEditRecord[];
  recordStaffEdit: (entry: Omit<StaffEditRecord, 'id' | 'timestamp' | 'staffUsername' | 'staffName' | 'staffRole'>) => void;
  clearEditHistory: () => Promise<void>;
  
  // Database Connection Status
  dbStatus: 'connected' | 'connecting' | 'standby';
  reloadFromSupabase: () => Promise<void>;

  // Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  scheduleTypeFilter: string;
  setScheduleTypeFilter: (val: string) => void;
  sectionFilter: string;
  setSectionFilter: (val: string) => void;
  fromLocationFilter: string;
  setFromLocationFilter: (val: string) => void;
  toLocationFilter: string;
  setToLocationFilter: (val: string) => void;
  cableSizeFilter: string;
  setCableSizeFilter: (val: string) => void;
  cableTypeFilter: string;
  setCableTypeFilter: (val: string) => void;
  
  // Progress & Approval Filters
  cableLayingFilter: string;
  setCableLayingFilter: (val: string) => void;
  cableTerminationFilter: string;
  setCableTerminationFilter: (val: string) => void;
  preCommissioningFilter: string;
  setPreCommissioningFilter: (val: string) => void;
  commissioningFilter: string;
  setCommissioningFilter: (val: string) => void;
  approverFilter: string;
  setApproverFilter: (val: string) => void;

  resetAllFilters: () => void;

  // Actions for the stages & approvals
  updateCableLayingStatus: (id: string, status: CableLayingStatus, remarks?: string) => void;
  updateCableTerminationStatus: (id: string, status: CableTerminationStatus, remarks?: string) => void;
  updatePreCommissioningStatus: (id: string, status: CommissioningStatus, remarks?: string) => void;
  updateCommissioningStatus: (id: string, status: CommissioningStatus, remarks?: string) => void;
  updateApprovers: (id: string, level: 1 | 2 | 3, name: string, note?: string) => void;
  updateCable: (id: string, updates: Partial<CableEntry>) => void;
  addSingleCable: (cable: CableEntry, saveToSupabase?: boolean) => Promise<boolean>;
  bulkImportCables: (newCables: CableEntry[], mode?: 'append' | 'replace', saveToSupabase?: boolean) => Promise<number>;
  importSpreadsheetData: (newCables: CableEntry[]) => void;
  resetToOriginalSpreadsheet: () => void;
  updateSettings: (newSettings: Partial<ProjectSettings>) => void;

  // Local Excel State & Client-side Exporter
  isSyncing: boolean;
  downloadExcelFile: () => void;
  lastExcelSaveTime: string | null;

  // Toast notifications
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cables, setCables] = useState<CableEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].cableLayingStatus) {
          return sortCablesInOrder(parsed.map(c => ({
            ...c,
            cableTerminationStatus: c.cableTerminationStatus || 'Pending'
          })));
        }
      }
    } catch (e) {
      console.warn('Failed to load local storage:', e);
    }
    return sortCablesInOrder(initialCables.map(c => ({
      ...c,
      cableTerminationStatus: (c as any).cableTerminationStatus || 'Pending'
    })));
  });

  const cablesRef = useRef<CableEntry[]>(cables);
  const dirtyCableIdsRef = useRef<Set<string>>((() => {
    try {
      const raw = localStorage.getItem(CABLES_DIRTY_IDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set<string>(parsed);
      }
    } catch (e) {}
    return new Set<string>();
  })());

  const persistDirtyCableIds = () => {
    try {
      const arr = Array.from(dirtyCableIdsRef.current);
      if (arr.length > 0) {
        localStorage.setItem(CABLES_DIRTY_IDS_KEY, JSON.stringify(arr));
      } else {
        localStorage.removeItem(CABLES_DIRTY_IDS_KEY);
      }
    } catch (e) {}
  };

  const persistLocalCables = (nextList: CableEntry[]) => {
    cablesRef.current = nextList;
    setCables(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch (e) {}
    return nextList;
  };

  const [boq] = useState<BoqItem[]>(boqSummary);
  const [settings, setSettings] = useState<ProjectSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...projectMeta,
          ...parsed
        };
      }
    } catch (e) {}
    return {
      ...projectMeta,
      lastSyncTimestamp: null
    };
  });

  const [activeView, setActiveView] = useState<'schedule' | 'assignments' | 'stock' | 'other-stock' | 'termination-spec' | 'handover' | 'documents' | 'analytics'>('schedule');
  const [selectedCable, setSelectedCable] = useState<CableEntry | null>(null);

  // Work Assignments State
  const [workAssignments, setWorkAssignments] = useState<WorkAssignment[]>(() => {
    try {
      const saved = localStorage.getItem(ASSIGNMENTS_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return INITIAL_WORK_ASSIGNMENTS;
  });

  const workAssignmentsRef = useRef<WorkAssignment[]>(workAssignments);
  const assignmentsWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const assignmentsInFlightRef = useRef<number>(0);
  const hasLocalAssignmentsMutationRef = useRef<boolean>(false);

  const persistLocalAssignments = (nextList: WorkAssignment[], isDirty?: boolean) => {
    workAssignmentsRef.current = nextList;
    setWorkAssignments(nextList);
    try {
      localStorage.setItem(ASSIGNMENTS_STORAGE_KEY, JSON.stringify(nextList));
      if (isDirty === true) {
        localStorage.setItem(ASSIGNMENTS_DIRTY_KEY, '1');
      } else if (isDirty === false) {
        localStorage.removeItem(ASSIGNMENTS_DIRTY_KEY);
      }
    } catch (e) {}
    return nextList;
  };

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [preselectedCableForAssignment, setPreselectedCableForAssignment] = useState<CableEntry | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ASSIGNMENTS_STORAGE_KEY, JSON.stringify(workAssignments));
    } catch (e) {}
  }, [workAssignments]);

  // Authentication state (Default is public Viewer)
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState<'profile' | 'history' | 'accounts'>('profile');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Staff Credentials Accounts State (Admin Managed)
  const [staffAccounts, setStaffAccounts] = useState<StaffAccountItem[]>(() => loadStoredStaffAccounts());

  // Custom Dynamic Status Options State
  const [customStatusOptions, setCustomStatusOptions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_STATUSES_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  const allStatusOptions = useMemo(() => {
    const list = [...DEFAULT_STATUS_OPTIONS];
    for (const opt of customStatusOptions) {
      if (!list.includes(opt)) list.push(opt);
    }
    return list;
  }, [customStatusOptions]);

  const addCustomStatusOption = async (newOption: string): Promise<boolean> => {
    const clean = String(newOption || '').trim();
    if (!clean) {
      showToast('Status name cannot be empty', 'warning');
      return false;
    }
    if (allStatusOptions.some(opt => opt.toLowerCase() === clean.toLowerCase())) {
      showToast(`Status option "${clean}" already exists!`, 'info');
      return true;
    }

    const updated = [...customStatusOptions, clean];
    setCustomStatusOptions(updated);
    try {
      localStorage.setItem(CUSTOM_STATUSES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}

    await saveCustomStatusesToSupabase(updated);
    showToast(`Added new status option: "${clean}"`, 'success');
    return true;
  };

  const removeCustomStatusOption = async (optionToRemove: string): Promise<boolean> => {
    const updated = customStatusOptions.filter(opt => opt !== optionToRemove);
    setCustomStatusOptions(updated);
    try {
      localStorage.setItem(CUSTOM_STATUSES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
    await saveCustomStatusesToSupabase(updated);
    showToast(`Removed custom status option: "${optionToRemove}"`, 'info');
    return true;
  };

  // Remaining Cable Stock State & Actions
  const [cableStock, setCableStock] = useState<CableStockItem[]>(() => {
    try {
      const saved = localStorage.getItem(CABLE_STOCK_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return dedupeCableStockList(parsed);
      }
    } catch (e) {}
    return [];
  });

  const cableStockRef = useRef<CableStockItem[]>(cableStock);
  const stockWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const stockWriteInFlightRef = useRef<number>(0);
  const hasLocalStockMutationRef = useRef<boolean>(false);

  const persistLocalCableStock = (list: CableStockItem[], isDirty?: boolean) => {
    const deduped = dedupeCableStockList(list);
    cableStockRef.current = deduped;
    setCableStock(deduped);
    try {
      localStorage.setItem(CABLE_STOCK_STORAGE_KEY, JSON.stringify(deduped));
      if (isDirty === true) {
        localStorage.setItem(CABLE_STOCK_DIRTY_KEY, '1');
      } else if (isDirty === false) {
        localStorage.removeItem(CABLE_STOCK_DIRTY_KEY);
      }
    } catch (e) {}
    return deduped;
  };

  const enqueueStockSync = (
    mutate: (baseList: CableStockItem[]) => CableStockItem[]
  ): Promise<{ synced: boolean; finalList: CableStockItem[] }> => {
    hasLocalStockMutationRef.current = true;
    const optimisticList = persistLocalCableStock(mutate(cableStockRef.current), true);

    return new Promise((resolve) => {
      stockWriteQueueRef.current = stockWriteQueueRef.current.then(async () => {
        stockWriteInFlightRef.current += 1;
        let synced = false;
        let finalList = optimisticList;
        try {
          const remoteList = await fetchCableStockFromSupabase();
          const baseList =
            remoteList !== null && Array.isArray(remoteList)
              ? mergeCableStockByTimestamp(cableStockRef.current, remoteList)
              : cableStockRef.current;

          finalList = dedupeCableStockList(mutate(baseList));
          synced = await saveCableStockToSupabase(finalList);
          persistLocalCableStock(finalList, !synced);
        } catch (err) {
          console.warn('[Cable Stock Sync Queue Error]:', err);
          synced = false;
        } finally {
          stockWriteInFlightRef.current = Math.max(0, stockWriteInFlightRef.current - 1);
          resolve({ synced, finalList });
        }
      });
    });
  };

  // Handover Checklist & Punch List Overrides State
  const [handoverOverrides, setHandoverOverrides] = useState<HandoverOverrides>(() => {
    try {
      const saved = localStorage.getItem(HANDOVER_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            checklist: parsed.checklist || {},
            punchList: parsed.punchList || {}
          };
        }
      }
    } catch (e) {}
    return { checklist: {}, punchList: {} };
  });

  const handoverOverridesRef = useRef<HandoverOverrides>(handoverOverrides);
  const handoverWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const handoverInFlightRef = useRef<number>(0);
  const hasLocalHandoverMutationRef = useRef<boolean>(false);

  const persistLocalHandover = (nextOverrides: HandoverOverrides, isDirty?: boolean) => {
    handoverOverridesRef.current = nextOverrides;
    setHandoverOverrides(nextOverrides);
    try {
      localStorage.setItem(HANDOVER_STORAGE_KEY, JSON.stringify(nextOverrides));
      if (isDirty === true) localStorage.setItem(HANDOVER_DIRTY_KEY, '1');
      else if (isDirty === false) localStorage.removeItem(HANDOVER_DIRTY_KEY);
    } catch (e) {}
    return nextOverrides;
  };

  const enqueueHandoverSync = (mutate: (base: HandoverOverrides) => HandoverOverrides): Promise<boolean> => {
    hasLocalHandoverMutationRef.current = true;
    persistLocalHandover(mutate(handoverOverridesRef.current), true);

    return new Promise(resolve => {
      handoverWriteQueueRef.current = handoverWriteQueueRef.current.then(async () => {
        handoverInFlightRef.current += 1;
        let synced = false;
        try {
          const remote = await fetchHandoverDataFromSupabase();
          const base = remote ? mergeHandoverOverridesData(handoverOverridesRef.current, remote) : handoverOverridesRef.current;
          const finalOverrides = mutate(base);
          synced = await saveHandoverDataToSupabase(finalOverrides);
          persistLocalHandover(finalOverrides, !synced);
        } catch (err) {
          console.warn('[Handover Sync Queue Error]:', err);
          synced = false;
        } finally {
          handoverInFlightRef.current = Math.max(0, handoverInFlightRef.current - 1);
          resolve(synced);
        }
      });
    });
  };

  const handoverChecklist = useMemo(() => {
    return HANDOVER_CHECKLIST_ITEMS.map(item => ({
      ...item,
      ...(handoverOverrides.checklist[item.slNo] || {})
    }));
  }, [handoverOverrides]);

  const handoverPunchList = useMemo(() => {
    return PROJECT_PUNCH_LIST_ITEMS.map(item => ({
      ...item,
      ...(handoverOverrides.punchList[item.slNo] || {})
    }));
  }, [handoverOverrides]);

  const updateHandoverChecklistItem = async (
    slNo: number,
    patch: Partial<HandoverChecklistItem>
  ): Promise<boolean> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Staff login required to update Handover Checklist.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }
    const synced = await enqueueHandoverSync(base => ({
      ...base,
      checklist: {
        ...base.checklist,
        [slNo]: {
          ...(base.checklist[slNo] || {}),
          ...patch
        }
      }
    }));
    if (!synced) {
      showToast('Saved locally; cloud sync pending.', 'warning');
    }
    return true;
  };

  const updatePunchListItem = async (
    slNo: number,
    patch: Partial<PunchListItem>
  ): Promise<boolean> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Staff login required to update Punch List.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }
    const synced = await enqueueHandoverSync(base => ({
      ...base,
      punchList: {
        ...base.punchList,
        [slNo]: {
          ...(base.punchList[slNo] || {}),
          ...patch
        }
      }
    }));
    if (!synced) {
      showToast('Saved locally; cloud sync pending.', 'warning');
    }
    return true;
  };

  // Cable Termination Specs Overrides State
  const [terminationSpecOverrides, setTerminationSpecOverrides] = useState<
    Record<string, Partial<CableTerminationSpec>>
  >(() => {
    try {
      const saved = localStorage.getItem(TERMINATION_SPECS_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {};
  });

  const terminationSpecsRef = useRef<Record<string, Partial<CableTerminationSpec>>>(terminationSpecOverrides);
  const terminationSpecsWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const terminationSpecsInFlightRef = useRef<number>(0);
  const hasLocalTerminationSpecsMutationRef = useRef<boolean>(false);

  const persistLocalTerminationSpecs = (
    nextOverrides: Record<string, Partial<CableTerminationSpec>>,
    isDirty?: boolean
  ) => {
    terminationSpecsRef.current = nextOverrides;
    setTerminationSpecOverrides(nextOverrides);
    try {
      localStorage.setItem(TERMINATION_SPECS_STORAGE_KEY, JSON.stringify(nextOverrides));
      if (isDirty === true) localStorage.setItem(TERMINATION_SPECS_DIRTY_KEY, '1');
      else if (isDirty === false) localStorage.removeItem(TERMINATION_SPECS_DIRTY_KEY);
    } catch (e) {}
    return nextOverrides;
  };

  const terminationSpecs = useMemo(() => {
    const baseIds = new Set(ALL_TERMINATION_SPECS.map(s => s.id));
    const mergedBase = ALL_TERMINATION_SPECS.map(spec => ({
      ...spec,
      ...(terminationSpecOverrides[spec.id] || {})
    }));
    const customSpecs: CableTerminationSpec[] = [];
    for (const [id, override] of Object.entries(terminationSpecOverrides)) {
      if (!baseIds.has(id) && override && override.cableTag) {
        customSpecs.push({
          id,
          cabinet: (override.cabinet as CableTerminationSpec['cabinet']) || 'GCC',
          page: Number(override.page) || 1,
          cableTag: override.cableTag,
          conductors: override.conductors || '1C',
          crossSection: override.crossSection || '1.5 mm²',
          cableType: override.cableType || '2XWY',
          functionText: override.functionText || '',
          cores: Array.isArray(override.cores) ? override.cores : []
        });
      }
    }
    return [...mergedBase, ...customSpecs];
  }, [terminationSpecOverrides]);

  const addTerminationSpec = async (
    spec: Omit<CableTerminationSpec, 'id'>
  ): Promise<string | null> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Staff login required to add Cable Termination Spec.', 'warning');
      setIsLoginModalOpen(true);
      return null;
    }
    const newId = `${spec.cabinet}-CUSTOM-${Date.now()}`;
    const fullSpec: CableTerminationSpec = {
      id: newId,
      ...spec
    };
    hasLocalTerminationSpecsMutationRef.current = true;
    const mutate = (base: Record<string, Partial<CableTerminationSpec>>) => ({
      ...base,
      [newId]: fullSpec
    });
    persistLocalTerminationSpecs(mutate(terminationSpecsRef.current), true);

    const synced = await new Promise<boolean>(resolve => {
      terminationSpecsWriteQueueRef.current = terminationSpecsWriteQueueRef.current.then(async () => {
        terminationSpecsInFlightRef.current += 1;
        let ok = false;
        try {
          const remote = await fetchTerminationSpecsFromSupabase();
          const base = remote ? mergeTerminationSpecsData(terminationSpecsRef.current, remote) : terminationSpecsRef.current;
          const finalOverrides = mutate(base);
          ok = await saveTerminationSpecsToSupabase(finalOverrides);
          persistLocalTerminationSpecs(finalOverrides, !ok);
        } catch (err) {
          console.warn('[Termination Specs Add Sync Error]:', err);
          ok = false;
        } finally {
          terminationSpecsInFlightRef.current = Math.max(0, terminationSpecsInFlightRef.current - 1);
          resolve(ok);
        }
      });
    });

    if (!synced) {
      showToast('Added locally; cloud sync pending.', 'warning');
    } else {
      showToast('Cable Termination Spec added', 'success');
    }
    return newId;
  };

  const updateTerminationSpec = async (
    specId: string,
    patch: Partial<CableTerminationSpec>
  ): Promise<boolean> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Staff login required to edit Cable Termination Spec.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }
    hasLocalTerminationSpecsMutationRef.current = true;
    const mutate = (base: Record<string, Partial<CableTerminationSpec>>) => ({
      ...base,
      [specId]: {
        ...(base[specId] || {}),
        ...patch
      }
    });
    persistLocalTerminationSpecs(mutate(terminationSpecsRef.current), true);

    const synced = await new Promise<boolean>(resolve => {
      terminationSpecsWriteQueueRef.current = terminationSpecsWriteQueueRef.current.then(async () => {
        terminationSpecsInFlightRef.current += 1;
        let ok = false;
        try {
          const remote = await fetchTerminationSpecsFromSupabase();
          const base = remote ? mergeTerminationSpecsData(terminationSpecsRef.current, remote) : terminationSpecsRef.current;
          const finalOverrides = mutate(base);
          ok = await saveTerminationSpecsToSupabase(finalOverrides);
          persistLocalTerminationSpecs(finalOverrides, !ok);
        } catch (err) {
          console.warn('[Termination Specs Sync Queue Error]:', err);
          ok = false;
        } finally {
          terminationSpecsInFlightRef.current = Math.max(0, terminationSpecsInFlightRef.current - 1);
          resolve(ok);
        }
      });
    });

    if (!synced) {
      showToast('Saved locally; cloud sync pending.', 'warning');
    } else {
      showToast('Cable Termination Spec updated', 'success');
    }
    return true;
  };

  // Report, Manual and Design Document Library State & Actions
  const [projectDocuments, setProjectDocuments] = useState<ProjectDocument[]>(() => {
    try {
      const saved = localStorage.getItem(DOCUMENTS_META_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const docPayloadCacheRef = useRef<Map<string, string>>(new Map());

  const uploadProjectDocument = async (params: {
    file: File;
    title: string;
    category: DocumentCategory;
    description?: string;
  }): Promise<boolean> => {
    if (!isStaffProfile(currentUser) || !currentUser) {
      showToast('Staff login required to upload files.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }

    const { file, title, category, description } = params;
    const maxBytes = 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast('File exceeds 15 MB limit. Please upload a smaller file.', 'error');
      return false;
    }

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const docId = `DOC-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      docPayloadCacheRef.current.set(docId, dataUrl);
      try {
        localStorage.setItem(`${DOC_PAYLOAD_PREFIX}${docId}`, dataUrl);
      } catch (e) {
        // Ignore localStorage quota exceeded for large files
      }

      const uploaded = await uploadDocumentPayloadToSupabase(docId, file, dataUrl);
      const newDoc: ProjectDocument = {
        id: docId,
        title: title.trim() || file.name,
        category,
        description: description?.trim() || '',
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || 'application/octet-stream',
        uploadedBy: currentUser.name,
        uploadedByUsername: currentUser.username,
        uploadedAt: new Date().toISOString(),
        storageType: uploaded.storageType,
        storagePath: uploaded.storagePath
      };

      const remoteDocs = await fetchDocumentsMetaFromSupabase();
      const baseDocs = Array.isArray(remoteDocs) ? remoteDocs : projectDocuments;
      const mergedMap = new Map<string, ProjectDocument>();
      mergedMap.set(newDoc.id, newDoc);
      for (const d of baseDocs) {
        if (!mergedMap.has(d.id)) mergedMap.set(d.id, d);
      }
      for (const d of projectDocuments) {
        if (!mergedMap.has(d.id)) mergedMap.set(d.id, d);
      }
      const nextDocs = Array.from(mergedMap.values());
      setProjectDocuments(nextDocs);
      try {
        localStorage.setItem(DOCUMENTS_META_STORAGE_KEY, JSON.stringify(nextDocs));
      } catch (e) {}
      const metaSaved = await saveDocumentsMetaToSupabase(nextDocs);

      if (uploaded.storageType === 'local' || !metaSaved) {
        showToast(`Saved "${newDoc.title}" locally (cloud sync pending).`, 'warning');
      } else {
        showToast(`Uploaded "${newDoc.title}" (${category})`, 'success');
      }
      return true;
    } catch (e) {
      console.error('Upload error:', e);
      showToast('Failed to read or upload file.', 'error');
      return false;
    }
  };

  const getProjectDocumentDataUrl = async (doc: ProjectDocument): Promise<string | null> => {
    const cached = docPayloadCacheRef.current.get(doc.id);
    if (cached) return cached;

    try {
      const localVal = localStorage.getItem(`${DOC_PAYLOAD_PREFIX}${doc.id}`);
      if (localVal) {
        docPayloadCacheRef.current.set(doc.id, localVal);
        return localVal;
      }
    } catch (e) {}

    const remoteVal = await fetchDocumentDataUrlFromSupabase(doc);
    if (remoteVal) {
      docPayloadCacheRef.current.set(doc.id, remoteVal);
      return remoteVal;
    }
    return null;
  };

  const deleteProjectDocument = async (docId: string): Promise<boolean> => {
    if (currentUser?.role !== 'admin') {
      showToast('Admin Only: Only Administrator can remove uploaded files.', 'warning');
      return false;
    }
    const target = projectDocuments.find(d => d.id === docId);
    if (!target) return false;

    const remoteDocs = await fetchDocumentsMetaFromSupabase();
    const baseDocs = Array.isArray(remoteDocs) ? remoteDocs : projectDocuments;
    const nextDocs = baseDocs.filter(d => d.id !== docId);
    setProjectDocuments(nextDocs);
    docPayloadCacheRef.current.delete(docId);
    try {
      localStorage.removeItem(`${DOC_PAYLOAD_PREFIX}${docId}`);
      localStorage.setItem(DOCUMENTS_META_STORAGE_KEY, JSON.stringify(nextDocs));
    } catch (e) {}

    await deleteDocumentPayloadFromSupabase(target);
    await saveDocumentsMetaToSupabase(nextDocs);
    showToast(`Removed "${target.title}"`, 'info');
    return true;
  };

  const upsertCableStockItem = async (
    item: Partial<CableStockItem> & { cableType: string; conductorSize: string }
  ): Promise<boolean> => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Senior Engineer or Admin to update cable stock.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }

    const normalizedType = item.cableType.trim().replace(/\s+/g, ' ');
    const normalizedSize = item.conductorSize.trim().replace(/\s+/g, ' ');
    const targetKey = normalizeCableStockKey(normalizedType, normalizedSize);
    const itemId = item.id || `${normalizedType}::${normalizedSize}`;
    const nowIso = new Date().toISOString();
    const actor = currentUser?.name || currentUser?.username || 'Staff';

    const previousItem = cableStockRef.current.find(
      s => s.id === itemId || normalizeCableStockKey(s.cableType, s.conductorSize) === targetKey
    );

    const buildNextItem = (existing?: CableStockItem): CableStockItem => {
      const receivedQty = Number(item.receivedQty ?? existing?.receivedQty ?? 0) || 0;
      const usedQty = Number(item.usedQty ?? existing?.usedQty ?? 0) || 0;
      return {
        id: existing?.id || itemId,
        cableType: normalizedType,
        conductorSize: normalizedSize,
        receivedQty,
        usedQty,
        minThreshold: item.minThreshold !== undefined ? Number(item.minThreshold) || 0 : existing?.minThreshold,
        unit: item.unit || existing?.unit || 'm',
        drumNo: item.drumNo !== undefined ? item.drumNo : (existing?.drumNo || ''),
        storeLocation: item.storeLocation !== undefined ? item.storeLocation : (existing?.storeLocation || ''),
        remarks: item.remarks !== undefined ? item.remarks : (existing?.remarks || ''),
        hidden: false,
        updatedAt: nowIso,
        updatedBy: actor
      };
    };

    const previewNext = buildNextItem(previousItem);
    const { synced } = await enqueueStockSync(list => {
      const existing = list.find(
        s => s.id === itemId || normalizeCableStockKey(s.cableType, s.conductorSize) === targetKey
      );
      const nextItem = buildNextItem(existing);
      return existing
        ? list.map(s => (s.id === existing.id || normalizeCableStockKey(s.cableType, s.conductorSize) === targetKey ? nextItem : s))
        : [...list, nextItem];
    });

    const remaining = previewNext.receivedQty - previewNext.usedQty;
    if (synced) {
      showToast(
        `Stock updated for ${normalizedType} (${normalizedSize}): ${remaining} ${previewNext.unit} remaining (Cloud Synced)`,
        'success'
      );
    } else {
      showToast(
        `Saved locally for ${normalizedType} (${normalizedSize}), but Cloud Sync failed. Will retry automatically.`,
        'warning'
      );
    }

    recordStaffEdit({
      targetType: 'General',
      targetIdentifier: `${normalizedType} ${normalizedSize}`,
      action: 'Updated Cable Stock',
      fieldChanged: 'Remaining Stock',
      oldValue: previousItem ? `${previousItem.receivedQty - previousItem.usedQty} ${previousItem.unit}` : '0',
      newValue: `${remaining} ${previewNext.unit} (Rec: ${previewNext.receivedQty}, Used: ${previewNext.usedQty})`,
      notes: previewNext.remarks || undefined
    });

    return true;
  };

  const deleteCableStockItem = async (
    id: string,
    cableType?: string,
    conductorSize?: string
  ): Promise<boolean> => {
    if (currentUser?.role !== 'admin') {
      showToast('Admin Only: Please log in as Administrator to remove cable items from Cable Stock.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }

    const prevMatch = cableStockRef.current.find(
      s =>
        s.id === id ||
        (cableType && conductorSize && normalizeCableStockKey(s.cableType, s.conductorSize) === normalizeCableStockKey(cableType, conductorSize))
    );
    const resolvedType = (cableType || prevMatch?.cableType || '').trim();
    const resolvedSize = (conductorSize || prevMatch?.conductorSize || '').trim();
    const targetKey = normalizeCableStockKey(resolvedType, resolvedSize);
    const nowIso = new Date().toISOString();
    const actor = currentUser?.name || currentUser?.username || 'Admin';

    const isFromScheduleOrBoq =
      boq.some(b => normalizeCableStockKey(b.cableType || 'Other', b.conductorSize || 'Unknown') === targetKey) ||
      cables.some(c => normalizeCableStockKey(c.cableType || 'Other', c.cableSize || 'Unknown') === targetKey);

    const { synced } = await enqueueStockSync(list => {
      const existing = list.find(
        s => s.id === id || normalizeCableStockKey(s.cableType, s.conductorSize) === targetKey
      );
      if (isFromScheduleOrBoq) {
        const hiddenRecord: CableStockItem = {
          id: existing?.id || id || `${resolvedType}::${resolvedSize}`,
          cableType: resolvedType,
          conductorSize: resolvedSize,
          receivedQty: 0,
          usedQty: 0,
          minThreshold: existing?.minThreshold ?? 50,
          unit: existing?.unit || 'm',
          drumNo: '',
          storeLocation: '',
          remarks: '',
          hidden: true,
          updatedAt: nowIso,
          updatedBy: actor
        };
        return existing
          ? list.map(s => (s.id === existing.id || normalizeCableStockKey(s.cableType, s.conductorSize) === targetKey ? hiddenRecord : s))
          : [...list, hiddenRecord];
      }
      return list.filter(
        s => s.id !== id && normalizeCableStockKey(s.cableType, s.conductorSize) !== targetKey
      );
    });

    showToast(
      synced
        ? `Removed "${resolvedType} (${resolvedSize})" from Cable Stock (Cloud Synced)`
        : `Removed "${resolvedType} (${resolvedSize})" locally (Cloud Sync pending)`,
      synced ? 'info' : 'warning'
    );

    recordStaffEdit({
      targetType: 'General',
      targetIdentifier: `${resolvedType} ${resolvedSize}`,
      action: 'Removed Cable Stock Item',
      fieldChanged: 'Cable Stock',
      oldValue: prevMatch ? `Rec: ${prevMatch.receivedQty}, Used: ${prevMatch.usedQty}` : 'Scheduled Item',
      newValue: 'Removed by Admin'
    });

    return true;
  };

  const restoreHiddenCableStock = async (): Promise<void> => {
    if (currentUser?.role !== 'admin') {
      showToast('Admin Only: Please log in as Administrator to restore hidden stock items.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    const { synced } = await enqueueStockSync(list => list.filter(s => !s.hidden));
    showToast(
      synced
        ? 'Restored all hidden schedule cable items to Cable Stock'
        : 'Restored locally (Cloud Sync pending)',
      synced ? 'success' : 'warning'
    );
  };

  const bulkImportCableStock = async (items: CableStockItem[]): Promise<void> => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Senior Engineer or Admin to import cable stock.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }

    const nowIso = new Date().toISOString();
    const actor = currentUser?.name || currentUser?.username || 'Staff';

    const { synced } = await enqueueStockSync(list => {
      const mergedMap = new Map<string, CableStockItem>();
      for (const item of list) {
        mergedMap.set(normalizeCableStockKey(item.cableType, item.conductorSize), item);
      }
      for (const item of items) {
        const cleanType = item.cableType.trim().replace(/\s+/g, ' ');
        const cleanSize = item.conductorSize.trim().replace(/\s+/g, ' ');
        const key = normalizeCableStockKey(cleanType, cleanSize);
        mergedMap.set(key, {
          ...item,
          id: item.id || `${cleanType}::${cleanSize}`,
          cableType: cleanType,
          conductorSize: cleanSize,
          hidden: false,
          updatedAt: nowIso,
          updatedBy: actor
        });
      }
      return Array.from(mergedMap.values());
    });

    showToast(
      synced
        ? `Imported & synced ${items.length} cable stock entries!`
        : `Imported ${items.length} cable stock entries locally (Cloud Sync pending).`,
      synced ? 'success' : 'warning'
    );
  };

  // Other Materials Stock State & Actions (All Staff Manual Entry Permission)
  const [otherMaterialsStock, setOtherMaterialsStock] = useState<OtherMaterialStockItem[]>(() => {
    try {
      const saved = localStorage.getItem(OTHER_MATERIALS_STOCK_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const otherMaterialsStockRef = useRef<OtherMaterialStockItem[]>(otherMaterialsStock);
  const otherStockWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const otherStockInFlightRef = useRef<number>(0);
  const hasLocalOtherStockMutationRef = useRef<boolean>(false);

  const persistLocalOtherMaterialsStock = (nextList: OtherMaterialStockItem[], isDirty?: boolean) => {
    otherMaterialsStockRef.current = nextList;
    setOtherMaterialsStock(nextList);
    try {
      localStorage.setItem(OTHER_MATERIALS_STOCK_STORAGE_KEY, JSON.stringify(nextList));
      if (isDirty === true) localStorage.setItem(OTHER_MATERIALS_STOCK_DIRTY_KEY, '1');
      else if (isDirty === false) localStorage.removeItem(OTHER_MATERIALS_STOCK_DIRTY_KEY);
    } catch (e) {}
  };

  const enqueueOtherStockSync = (
    mutate: (base: OtherMaterialStockItem[]) => OtherMaterialStockItem[]
  ): Promise<boolean> => {
    hasLocalOtherStockMutationRef.current = true;
    persistLocalOtherMaterialsStock(mutate(otherMaterialsStockRef.current), true);
    return new Promise<boolean>(resolve => {
      otherStockWriteQueueRef.current = otherStockWriteQueueRef.current.then(async () => {
        otherStockInFlightRef.current += 1;
        let synced = false;
        try {
          const remote = await fetchOtherMaterialsStockFromSupabase();
          const map = new Map<string, OtherMaterialStockItem>();
          for (const item of [...(remote || []), ...otherMaterialsStockRef.current]) {
            if (!item?.id) continue;
            const existing = map.get(item.id);
            if (!existing || (item.updatedAt || '') >= (existing.updatedAt || '')) {
              map.set(item.id, item);
            }
          }
          const finalList = mutate(Array.from(map.values()));
          synced = await saveOtherMaterialsStockToSupabase(finalList);
          persistLocalOtherMaterialsStock(finalList, !synced);
        } catch (err) {
          console.warn('[Other Stock Sync Queue Error]:', err);
          synced = false;
        } finally {
          otherStockInFlightRef.current = Math.max(0, otherStockInFlightRef.current - 1);
          resolve(synced);
        }
      });
    });
  };

  const upsertOtherMaterialItem = async (
    item: Partial<OtherMaterialStockItem> & { materialName: string }
  ): Promise<boolean> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Staff login required for manual entry in Other Materials Stock.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }
    const cleanName = item.materialName.trim();
    if (!cleanName) {
      showToast('Material Name is required.', 'warning');
      return false;
    }
    const nowIso = new Date().toISOString();
    const actor = currentUser?.name || currentUser?.username || 'Staff';
    const itemId = item.id || `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextItem: OtherMaterialStockItem = {
      id: itemId,
      materialName: cleanName,
      category: (item.category || 'General').trim(),
      specification: (item.specification || '').trim(),
      receivedQty: Number(item.receivedQty) || 0,
      usedQty: Number(item.usedQty) || 0,
      minThreshold: item.minThreshold !== undefined ? Number(item.minThreshold) || 0 : 10,
      unit: (item.unit || 'pcs').trim(),
      storeLocation: (item.storeLocation || '').trim(),
      remarks: (item.remarks || '').trim(),
      updatedAt: nowIso,
      updatedBy: actor
    };

    const synced = await enqueueOtherStockSync(list => {
      const exists = list.some(m => m.id === itemId);
      return exists ? list.map(m => (m.id === itemId ? nextItem : m)) : [nextItem, ...list];
    });

    showToast(
      synced
        ? `Saved "${cleanName}" in Other Materials Stock (Cloud Synced)`
        : `Saved "${cleanName}" locally; cloud sync pending.`,
      synced ? 'success' : 'warning'
    );
    return true;
  };

  const deleteOtherMaterialItem = async (id: string): Promise<boolean> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Staff login required to remove items from Other Materials Stock.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }
    const synced = await enqueueOtherStockSync(list => list.filter(m => m.id !== id));
    showToast(
      synced ? 'Material removed from Other Materials Stock' : 'Removed locally; cloud sync pending.',
      synced ? 'success' : 'warning'
    );
    return true;
  };

  // Entry Gate & Cloudflare Human Verification Config (Admin & Staff can change Entry Login Code)
  const [accessConfig, setAccessConfig] = useState<AccessConfig>(() => {
    try {
      const saved = localStorage.getItem(ACCESS_CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.entryLoginCode) {
          const siteKey = parsed.turnstileSiteKey && parsed.turnstileSiteKey !== LEGACY_TEST_TURNSTILE_SITE_KEY
            ? parsed.turnstileSiteKey
            : DEFAULT_TURNSTILE_SITE_KEY;
          return {
            entryLoginCode: String(parsed.entryLoginCode),
            turnstileSiteKey: siteKey,
            updatedAt: parsed.updatedAt,
            updatedBy: parsed.updatedBy
          };
        }
      }
    } catch (e) {}
    return {
      entryLoginCode: DEFAULT_ENTRY_LOGIN_CODE,
      turnstileSiteKey: DEFAULT_TURNSTILE_SITE_KEY
    };
  });

  const persistLocalAccessConfig = (nextConfig: AccessConfig) => {
    setAccessConfig(nextConfig);
    try {
      localStorage.setItem(ACCESS_CONFIG_STORAGE_KEY, JSON.stringify(nextConfig));
    } catch (e) {}
  };

  const updateAccessConfig = async (patch: Partial<AccessConfig>): Promise<boolean> => {
    if (!isStaffProfile(currentUser)) {
      showToast('Admin or Staff login required to change the Entry Login Code.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }
    const nextConfig: AccessConfig = {
      entryLoginCode: (patch.entryLoginCode ?? accessConfig.entryLoginCode).trim() || DEFAULT_ENTRY_LOGIN_CODE,
      turnstileSiteKey: (patch.turnstileSiteKey ?? accessConfig.turnstileSiteKey ?? DEFAULT_TURNSTILE_SITE_KEY).trim() || DEFAULT_TURNSTILE_SITE_KEY,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser?.name || currentUser?.username || 'Staff'
    };
    persistLocalAccessConfig(nextConfig);
    const synced = await saveAccessConfigToSupabase(nextConfig);
    showToast(
      synced ? 'Entry Login Code updated & synced to cloud' : 'Entry Login Code saved locally; cloud sync pending.',
      synced ? 'success' : 'warning'
    );
    return true;
  };

  // Maximum number of edit history records retained (auto-prunes older records)
  const MAX_EDIT_HISTORY_RECORDS = 500;

  // Staff Edit History & Audit Logs (recent 500 records)
  const [editHistory, setEditHistory] = useState<StaffEditRecord[]>(() => {
    try {
      const saved = localStorage.getItem(EDIT_HISTORY_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, MAX_EDIT_HISTORY_RECORDS);
      }
    } catch (e) {}
    return INITIAL_EDIT_HISTORY.slice(0, MAX_EDIT_HISTORY_RECORDS);
  });

  const recordStaffEdit = (entry: Omit<StaffEditRecord, 'id' | 'timestamp' | 'staffUsername' | 'staffName' | 'staffRole'>) => {
    const staff = currentUser || {
      username: 'Staff',
      name: 'Staff Member',
      title: 'Engineer'
    };

    const newRecord: StaffEditRecord = {
      id: `EDT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      staffUsername: staff.username,
      staffName: staff.name,
      staffRole: staff.title,
      ...entry
    };

    setEditHistory(prev => {
      // Automatically keep the most recent 500 records, older records are deleted
      const next = [newRecord, ...prev].slice(0, MAX_EDIT_HISTORY_RECORDS);
      try {
        localStorage.setItem(EDIT_HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch (e) {}
      saveEditHistoryToSupabase(next).catch(err => console.warn('Supabase edit history sync error:', err));
      return next;
    });
  };

  const clearEditHistory = async () => {
    setEditHistory([]);
    try {
      localStorage.setItem(EDIT_HISTORY_STORAGE_KEY, JSON.stringify([]));
    } catch (e) {}
    await saveEditHistoryToSupabase([]);
    showToast('Edit history cleared', 'info');
  };

  const updateStaffCredentials = async (
    staffId: string,
    newUsername: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> => {
    // Strict Admin check: ONLY Admin has permission to modify credentials
    if (currentUser?.role !== 'admin') {
      return {
        success: false,
        message: 'Permission Denied: Only the System Administrator can change usernames and passwords.'
      };
    }

    const uClean = String(newUsername || '').trim();
    const pClean = String(newPassword || '').trim();

    if (!uClean) {
      return { success: false, message: 'Username cannot be empty.' };
    }
    if (pClean.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters long.' };
    }

    // Check duplicate username with other accounts
    const duplicate = staffAccounts.find(
      acc => acc.id !== staffId && acc.username.toLowerCase() === uClean.toLowerCase()
    );
    if (duplicate) {
      return {
        success: false,
        message: `Username "${uClean}" is already in use by ${duplicate.name}. Please choose a unique username.`
      };
    }

    const targetAccount = staffAccounts.find(acc => acc.id === staffId);
    if (!targetAccount) {
      return { success: false, message: 'Staff profile not found.' };
    }

    const oldUsername = targetAccount.username;
    const updatedAccounts = staffAccounts.map(acc => {
      if (acc.id === staffId) {
        return {
          ...acc,
          username: uClean,
          password: pClean,
          lastUpdated: new Date().toISOString()
        };
      }
      return acc;
    });

    setStaffAccounts(updatedAccounts);
    saveStoredStaffAccounts(updatedAccounts);
    saveStaffAccountsToSupabase(updatedAccounts).catch(err =>
      console.warn('Supabase staff accounts sync error:', err)
    );

    // If Admin updated their own account, keep active currentUser in sync
    if (targetAccount.id === 'arman' || (currentUser.username && currentUser.username.toLowerCase() === oldUsername.toLowerCase())) {
      const updatedSelf: AppUser = {
        ...currentUser,
        username: uClean
      };
      setCurrentUser(updatedSelf);
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedSelf));
      } catch (e) {}
    }

    // Audit record in edit history
    recordStaffEdit({
      targetType: 'General',
      targetIdentifier: targetAccount.name,
      action: 'Updated Staff Credentials',
      fieldChanged: 'Username/Password',
      oldValue: `User: ${oldUsername}`,
      newValue: `User: ${uClean}`,
      notes: `Administrator modified credentials for ${targetAccount.name}`
    });

    showToast(`Credentials updated for ${targetAccount.name}!`, 'success');
    return {
      success: true,
      message: `Credentials for ${targetAccount.name} successfully updated!`
    };
  };

  const addStaffAccount = async (input: {
    name: string;
    title: string;
    role: UserRole;
    username: string;
    password: string;
  }): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return {
        success: false,
        message: 'Permission Denied: Only the System Administrator can add new staff accounts.'
      };
    }

    const nameClean = String(input.name || '').trim();
    const titleClean = String(input.title || '').trim();
    const uClean = String(input.username || '').trim();
    const pClean = String(input.password || '').trim();

    if (!nameClean) {
      return { success: false, message: 'Staff full name cannot be empty.' };
    }
    if (!titleClean) {
      return { success: false, message: 'Staff role / title cannot be empty.' };
    }
    if (!uClean) {
      return { success: false, message: 'Username cannot be empty.' };
    }
    if (pClean.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters long.' };
    }

    const duplicate = staffAccounts.find(
      acc =>
        acc.username.toLowerCase() === uClean.toLowerCase() ||
        (Array.isArray(acc.aliases) && acc.aliases.some(a => a.toLowerCase() === uClean.toLowerCase()))
    );
    if (duplicate) {
      return {
        success: false,
        message: `Username "${uClean}" is already in use by ${duplicate.name}. Please choose a unique username.`
      };
    }

    const baseSlug = uClean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'staff';
    const newId = staffAccounts.some(a => a.id === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const newAccount: StaffAccountItem = {
      id: newId,
      name: nameClean,
      title: titleClean,
      role: input.role || 'engineer',
      username: uClean,
      password: pClean,
      lastUpdated: new Date().toISOString()
    };

    const updatedAccounts = [...staffAccounts, newAccount];
    setStaffAccounts(updatedAccounts);
    saveStoredStaffAccounts(updatedAccounts);
    saveStaffAccountsToSupabase(updatedAccounts).catch(err =>
      console.warn('Supabase staff accounts sync error:', err)
    );

    recordStaffEdit({
      targetType: 'General',
      targetIdentifier: newAccount.name,
      action: 'Added Staff Account',
      fieldChanged: 'Staff Roster',
      newValue: `${newAccount.name} (${newAccount.title}) • @${newAccount.username}`,
      notes: `Administrator added staff member ${newAccount.name} with role ${newAccount.title}`
    });

    showToast(`Added staff member ${newAccount.name} (${newAccount.title})!`, 'success');
    return {
      success: true,
      message: `Added ${newAccount.name} (@${newAccount.username}).`
    };
  };

  const removeStaffAccount = async (staffId: string): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return {
        success: false,
        message: 'Permission Denied: Only the System Administrator can remove staff accounts.'
      };
    }

    const targetAccount = staffAccounts.find(acc => acc.id === staffId);
    if (!targetAccount) {
      return { success: false, message: 'Staff profile not found.' };
    }

    const isSelf =
      targetAccount.id === 'arman' ||
      (currentUser.username && currentUser.username.toLowerCase() === targetAccount.username.toLowerCase());
    if (isSelf) {
      return {
        success: false,
        message: 'You cannot remove your own active Administrator account.'
      };
    }

    const updatedAccounts = staffAccounts.filter(acc => acc.id !== staffId);
    setStaffAccounts(updatedAccounts);
    saveStoredStaffAccounts(updatedAccounts);
    saveStaffAccountsToSupabase(updatedAccounts).catch(err =>
      console.warn('Supabase staff accounts sync error:', err)
    );

    recordStaffEdit({
      targetType: 'General',
      targetIdentifier: targetAccount.name,
      action: 'Removed Staff Account',
      fieldChanged: 'Staff Roster',
      oldValue: `${targetAccount.name} (${targetAccount.title}) • @${targetAccount.username}`,
      notes: `Administrator removed staff member ${targetAccount.name}`
    });

    showToast(`Removed staff member ${targetAccount.name}.`, 'info');
    return {
      success: true,
      message: `Removed ${targetAccount.name}.`
    };
  };

  const resetStaffCredentialsToDefault = async () => {
    if (currentUser?.role !== 'admin') {
      showToast('Permission Denied: Only Admin can reset credentials.', 'warning');
      return;
    }
    setStaffAccounts(DEFAULT_STAFF_ACCOUNTS);
    saveStoredStaffAccounts(DEFAULT_STAFF_ACCOUNTS);
    await saveStaffAccountsToSupabase(DEFAULT_STAFF_ACCOUNTS);

    recordStaffEdit({
      targetType: 'General',
      targetIdentifier: 'All Staff Accounts',
      action: 'Reset Credentials to Default',
      fieldChanged: 'Staff Passwords',
      notes: 'Administrator reset all staff usernames and passwords to system defaults'
    });

    showToast('All staff credentials reset to factory defaults.', 'info');
  };

  const login = (user: AppUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {}
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {}
  };

  const canEdit = canEditSchedule(currentUser);
  const isStaff = isStaffProfile(currentUser);
  const canApproveLevel = (level: 1 | 2 | 3) => canSignApproval(currentUser, level);

  const openAssignWorkModal = (cable?: CableEntry | null) => {
    if (!isStaff) {
      showToast('Assign Work option is only accessible to Staff profiles. Please log in.', 'error');
      setIsLoginModalOpen(true);
      return;
    }
    setPreselectedCableForAssignment(cable || null);
    setIsAssignModalOpen(true);
  };

  const [dbStatus, setDbStatus] = useState<'connected' | 'connecting' | 'standby'>('connecting');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [scheduleTypeFilter, setScheduleTypeFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [fromLocationFilter, setFromLocationFilter] = useState('All');
  const [toLocationFilter, setToLocationFilter] = useState('All');
  const [cableSizeFilter, setCableSizeFilter] = useState('All');
  const [cableTypeFilter, setCableTypeFilter] = useState('All');

  // Exact Stages & Approval Filters
  const [cableLayingFilter, setCableLayingFilter] = useState('All');
  const [cableTerminationFilter, setCableTerminationFilter] = useState('All');
  const [preCommissioningFilter, setPreCommissioningFilter] = useState('All');
  const [commissioningFilter, setCommissioningFilter] = useState('All');
  const [approverFilter, setApproverFilter] = useState('All');

  const [isSyncing] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cables));
    } catch (e) {
      console.warn('Failed to save cables to localStorage:', e);
    }
  }, [cables]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {}
  }, [settings]);

  const showToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const mergeRemoteCablesWithDirtyLocal = async (dbCables: CableEntry[]): Promise<CableEntry[]> => {
    const dirtyIds = dirtyCableIdsRef.current;
    if (dirtyIds.size === 0) {
      return sortCablesInOrder(dbCables);
    }
    const localMap = new Map<string, CableEntry>();
    for (const c of cablesRef.current) {
      if (dirtyIds.has(c.id)) localMap.set(c.id, c);
    }
    const mergedMap = new Map<string, CableEntry>();
    for (const dbItem of dbCables) {
      const localDirty = localMap.get(dbItem.id);
      if (localDirty && parseTimestampMs(localDirty.updatedAt) >= parseTimestampMs(dbItem.updatedAt)) {
        mergedMap.set(dbItem.id, localDirty);
      } else {
        mergedMap.set(dbItem.id, dbItem);
        if (localDirty) dirtyIds.delete(dbItem.id);
      }
    }
    for (const [id, localDirty] of localMap.entries()) {
      if (!mergedMap.has(id)) {
        mergedMap.set(id, localDirty);
      }
    }
    // Attempt to flush any remaining dirty cables to Supabase
    for (const id of Array.from(dirtyIds)) {
      const item = mergedMap.get(id);
      if (item) {
        const res = await updateCableInSupabase(item);
        if (res.success) dirtyIds.delete(id);
      } else {
        dirtyIds.delete(id);
      }
    }
    persistDirtyCableIds();
    return sortCablesInOrder(Array.from(mergedMap.values()));
  };

  const reloadFromSupabase = async () => {
    setDbStatus('connecting');
    const dbCables = await fetchAllCablesFromSupabase();
    if (dbCables && dbCables.length > 0) {
      const sorted = await mergeRemoteCablesWithDirtyLocal(dbCables);
      persistLocalCables(sorted);
      setDbStatus('connected');
      showToast(`Reloaded and synchronized ${sorted.length} cables from Supabase Database!`, 'success');
    } else {
      setDbStatus('standby');
      showToast('Could not fetch cables from Supabase. Working with cached project schedule.', 'info');
    }
  };

  // Supabase Real-Time WebSocket & Auto-Sync Hook
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setDbStatus('standby');
      return;
    }

    // 1. Initial fetch from Supabase if table has records
    fetchAllCablesFromSupabase().then(async dbCables => {
      if (dbCables && dbCables.length > 0) {
        const sorted = await mergeRemoteCablesWithDirtyLocal(dbCables);
        persistLocalCables(sorted);
        setDbStatus('connected');
        console.log(`[Supabase DB] Loaded and synchronized ${sorted.length} cables from Supabase`);
      } else {
        setDbStatus('connected');
      }
    }).catch((err) => {
      console.warn('[Supabase Initial Fetch Warning]:', err);
      setDbStatus('standby');
    });

    // 1b. Fetch Work Assignments from Supabase
    fetchWorkAssignmentsFromSupabase().then(async dbAssignments => {
      if (dbAssignments !== null && Array.isArray(dbAssignments)) {
        let isDirty = false;
        try {
          isDirty = localStorage.getItem(ASSIGNMENTS_DIRTY_KEY) === '1';
        } catch (e) {}
        if (isDirty || hasLocalAssignmentsMutationRef.current || assignmentsInFlightRef.current > 0) {
          const merged = mergeWorkAssignmentsList(workAssignmentsRef.current, dbAssignments);
          persistLocalAssignments(merged, true);
          if (assignmentsInFlightRef.current === 0) {
            const synced = await saveWorkAssignmentsToSupabase(merged);
            if (synced) persistLocalAssignments(merged, false);
          }
        } else {
          persistLocalAssignments(dbAssignments, false);
        }
        console.log(`[Supabase DB] Loaded ${dbAssignments.length} work assignments`);
      }
    }).catch(err => console.warn('[Supabase Work Assignments Load Warning]:', err));

    // 1c. Fetch Staff Edit History from Supabase
    fetchEditHistoryFromSupabase().then(dbHistory => {
      if (dbHistory !== null && Array.isArray(dbHistory)) {
        setEditHistory(prev => {
          const merged = mergeEditHistoryList(prev, dbHistory, MAX_EDIT_HISTORY_RECORDS);
          try {
            localStorage.setItem(EDIT_HISTORY_STORAGE_KEY, JSON.stringify(merged));
          } catch (e) {}
          return merged;
        });
        console.log(`[Supabase DB] Loaded ${dbHistory.length} edit history records (capped at ${MAX_EDIT_HISTORY_RECORDS})`);
      }
    }).catch(err => console.warn('[Supabase Edit History Load Warning]:', err));

    // 1d. Fetch Staff Accounts Credentials from Supabase
    fetchStaffAccountsFromSupabase().then(dbAccounts => {
      if (dbAccounts && Array.isArray(dbAccounts) && dbAccounts.length > 0) {
        const merged = mergeStaffAccountsWithDefaults(dbAccounts);
        setStaffAccounts(merged);
        saveStoredStaffAccounts(merged);
        console.log(`[Supabase DB] Loaded ${merged.length} staff credentials accounts`);
      }
    }).catch(err => console.warn('[Supabase Staff Accounts Load Warning]:', err));

    // 1e. Fetch Custom Status Options from Supabase
    fetchCustomStatusesFromSupabase().then(dbStatuses => {
      if (dbStatuses !== null && Array.isArray(dbStatuses)) {
        setCustomStatusOptions(dbStatuses);
        try {
          localStorage.setItem(CUSTOM_STATUSES_STORAGE_KEY, JSON.stringify(dbStatuses));
        } catch (e) {}
        console.log(`[Supabase DB] Loaded ${dbStatuses.length} custom status options`);
      }
    }).catch(err => console.warn('[Supabase Custom Statuses Load Warning]:', err));

    // 1f. Fetch Cable Stock from Supabase
    fetchCableStockFromSupabase().then(async dbStock => {
      if (dbStock !== null && Array.isArray(dbStock)) {
        let isDirty = false;
        try {
          isDirty = localStorage.getItem(CABLE_STOCK_DIRTY_KEY) === '1';
        } catch (e) {}

        if (isDirty || hasLocalStockMutationRef.current || stockWriteInFlightRef.current > 0) {
          const merged = mergeCableStockByTimestamp(cableStockRef.current, dbStock);
          persistLocalCableStock(merged, true);
          if (stockWriteInFlightRef.current === 0) {
            const synced = await saveCableStockToSupabase(merged);
            if (synced) {
              persistLocalCableStock(merged, false);
            }
          }
          console.log(`[Supabase DB] Merged ${merged.length} cable stock entries with pending local edits`);
        } else {
          persistLocalCableStock(dbStock, false);
          console.log(`[Supabase DB] Loaded ${dbStock.length} cable stock entries`);
        }
      }
    }).catch(err => console.warn('[Supabase Cable Stock Load Warning]:', err));

    // 1g. Fetch Handover Checklist & Punch List overrides from Supabase
    fetchHandoverDataFromSupabase().then(async dbHandover => {
      if (dbHandover) {
        let isDirty = false;
        try {
          isDirty = localStorage.getItem(HANDOVER_DIRTY_KEY) === '1';
        } catch (e) {}
        if (isDirty || hasLocalHandoverMutationRef.current || handoverInFlightRef.current > 0) {
          const merged = mergeHandoverOverridesData(handoverOverridesRef.current, dbHandover);
          persistLocalHandover(merged, true);
          if (handoverInFlightRef.current === 0) {
            const synced = await saveHandoverDataToSupabase(merged);
            if (synced) persistLocalHandover(merged, false);
          }
        } else {
          persistLocalHandover(dbHandover, false);
        }
        console.log('[Supabase DB] Loaded Handover Checklist & Punch List overrides');
      }
    }).catch(err => console.warn('[Supabase Handover Load Warning]:', err));

    // 1i. Fetch Other Materials Stock from Supabase
    fetchOtherMaterialsStockFromSupabase().then(async dbOther => {
      if (dbOther !== null && Array.isArray(dbOther)) {
        let isDirty = false;
        try {
          isDirty = localStorage.getItem(OTHER_MATERIALS_STOCK_DIRTY_KEY) === '1';
        } catch (e) {}
        if (isDirty || hasLocalOtherStockMutationRef.current || otherStockInFlightRef.current > 0) {
          const map = new Map<string, OtherMaterialStockItem>();
          for (const item of [...dbOther, ...otherMaterialsStockRef.current]) {
            if (!item?.id) continue;
            const existing = map.get(item.id);
            if (!existing || (item.updatedAt || '') >= (existing.updatedAt || '')) {
              map.set(item.id, item);
            }
          }
          const merged = Array.from(map.values());
          persistLocalOtherMaterialsStock(merged, true);
          if (otherStockInFlightRef.current === 0) {
            const synced = await saveOtherMaterialsStockToSupabase(merged);
            if (synced) persistLocalOtherMaterialsStock(merged, false);
          }
        } else {
          persistLocalOtherMaterialsStock(dbOther, false);
        }
      }
    }).catch(err => console.warn('[Supabase Other Stock Load Warning]:', err));

    // 1j. Fetch Access Config (Entry Login Code + Turnstile Site Key) from Supabase
    fetchAccessConfigFromSupabase().then(dbConfig => {
      if (dbConfig && dbConfig.entryLoginCode) {
        const siteKey = dbConfig.turnstileSiteKey && dbConfig.turnstileSiteKey !== LEGACY_TEST_TURNSTILE_SITE_KEY
          ? dbConfig.turnstileSiteKey
          : DEFAULT_TURNSTILE_SITE_KEY;
        persistLocalAccessConfig({
          entryLoginCode: String(dbConfig.entryLoginCode),
          turnstileSiteKey: siteKey,
          updatedAt: dbConfig.updatedAt,
          updatedBy: dbConfig.updatedBy
        });
      }
    }).catch(err => console.warn('[Supabase Access Config Load Warning]:', err));

    // 1h. Fetch Cable Termination Spec overrides from Supabase
    fetchTerminationSpecsFromSupabase().then(async dbSpecs => {
      if (dbSpecs) {
        let isDirty = false;
        try {
          isDirty = localStorage.getItem(TERMINATION_SPECS_DIRTY_KEY) === '1';
        } catch (e) {}
        if (isDirty || hasLocalTerminationSpecsMutationRef.current || terminationSpecsInFlightRef.current > 0) {
          const merged = mergeTerminationSpecsData(terminationSpecsRef.current, dbSpecs);
          persistLocalTerminationSpecs(merged, true);
          if (terminationSpecsInFlightRef.current === 0) {
            const synced = await saveTerminationSpecsToSupabase(merged);
            if (synced) persistLocalTerminationSpecs(merged, false);
          }
        } else {
          persistLocalTerminationSpecs(dbSpecs, false);
        }
        console.log('[Supabase DB] Loaded Cable Termination Spec overrides');
      }
    }).catch(err => console.warn('[Supabase Termination Specs Load Warning]:', err));

    // 1i. Fetch Report, Manual and Design documents metadata from Supabase
    fetchDocumentsMetaFromSupabase().then(async dbDocs => {
      if (dbDocs !== null && Array.isArray(dbDocs)) {
        let finalDocs = dbDocs;
        // Auto-sync any locally cached docs that previously failed cloud sync
        const updatedDocs = await Promise.all(
          dbDocs.map(async doc => {
            if (doc.storageType !== 'local') return doc;
            try {
              const localDataUrl = localStorage.getItem(`${DOC_PAYLOAD_PREFIX}${doc.id}`);
              if (!localDataUrl) return doc;
              const blobRes = await fetch(localDataUrl);
              const blob = await blobRes.blob();
              const file = new File([blob], doc.fileName, { type: doc.fileType || 'application/pdf' });
              const uploaded = await uploadDocumentPayloadToSupabase(doc.id, file, localDataUrl);
              if (uploaded.storageType !== 'local') {
                return {
                  ...doc,
                  storageType: uploaded.storageType,
                  storagePath: uploaded.storagePath
                };
              }
            } catch (e) {}
            return doc;
          })
        );
        if (updatedDocs.some((d, idx) => d.storageType !== dbDocs[idx].storageType)) {
          finalDocs = updatedDocs;
          await saveDocumentsMetaToSupabase(finalDocs);
        }
        setProjectDocuments(finalDocs);
        try {
          localStorage.setItem(DOCUMENTS_META_STORAGE_KEY, JSON.stringify(finalDocs));
        } catch (e) {}
        console.log(`[Supabase DB] Loaded ${finalDocs.length} Report/Manual/Design documents`);
      }
    }).catch(err => console.warn('[Supabase Documents Load Warning]:', err));

    // 2. Real-Time WebSocket Channel for instant sync across all users
    try {
      const channel = client
        .channel('cables-realtime-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cables' }, (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            // Check if it's work assignments record
            if (payload.new && payload.new.id === WORK_ASSIGNMENTS_RECORD_ID && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed)) {
                  let isDirty = false;
                  try {
                    isDirty = localStorage.getItem(ASSIGNMENTS_DIRTY_KEY) === '1';
                  } catch (e) {}
                  if (assignmentsInFlightRef.current > 0 || isDirty) {
                    persistLocalAssignments(mergeWorkAssignmentsList(workAssignmentsRef.current, parsed));
                  } else {
                    persistLocalAssignments(parsed, false);
                  }
                }
              } catch (e) {}
              return;
            }

            // Check if it's edit history record
            if (payload.new && payload.new.id === EDIT_HISTORY_RECORD_ID && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed)) {
                  setEditHistory(prev => {
                    const merged = mergeEditHistoryList(prev, parsed, MAX_EDIT_HISTORY_RECORDS);
                    try {
                      localStorage.setItem(EDIT_HISTORY_STORAGE_KEY, JSON.stringify(merged));
                    } catch (e) {}
                    return merged;
                  });
                }
              } catch (e) {}
              return;
            }

            // Check if it's staff accounts record
            if (payload.new && (payload.new.id === STAFF_ACCOUNTS_RECORD_ID || payload.new.cable_tag === '__STAFF_ACCOUNTS__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  const merged = mergeStaffAccountsWithDefaults(parsed);
                  setStaffAccounts(merged);
                  saveStoredStaffAccounts(merged);
                }
              } catch (e) {}
              return;
            }

            // Check if it's custom statuses record
            if (payload.new && (payload.new.id === CUSTOM_STATUSES_RECORD_ID || payload.new.cable_tag === '__CUSTOM_STATUSES__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed)) {
                  setCustomStatusOptions(parsed);
                  localStorage.setItem(CUSTOM_STATUSES_STORAGE_KEY, JSON.stringify(parsed));
                }
              } catch (e) {}
              return;
            }

            // Check if it's cable stock record
            if (payload.new && (payload.new.id === CABLE_STOCK_RECORD_ID || payload.new.cable_tag === '__CABLE_STOCK__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed)) {
                  let isDirty = false;
                  try {
                    isDirty = localStorage.getItem(CABLE_STOCK_DIRTY_KEY) === '1';
                  } catch (e) {}
                  if (stockWriteInFlightRef.current > 0 || isDirty) {
                    const merged = mergeCableStockByTimestamp(cableStockRef.current, parsed);
                    persistLocalCableStock(merged);
                  } else {
                    persistLocalCableStock(parsed, false);
                  }
                }
              } catch (e) {}
              return;
            }

            // Check if it's handover checklist / punch list record
            if (payload.new && (payload.new.id === HANDOVER_DATA_RECORD_ID || payload.new.cable_tag === '__HANDOVER_DATA__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (parsed && typeof parsed === 'object') {
                  const next = { checklist: parsed.checklist || {}, punchList: parsed.punchList || {} };
                  let isDirty = false;
                  try {
                    isDirty = localStorage.getItem(HANDOVER_DIRTY_KEY) === '1';
                  } catch (e) {}
                  if (handoverInFlightRef.current > 0 || isDirty) {
                    persistLocalHandover(mergeHandoverOverridesData(handoverOverridesRef.current, next));
                  } else {
                    persistLocalHandover(next, false);
                  }
                }
              } catch (e) {}
              return;
            }

            // Check if it's other materials stock record
            if (payload.new && (payload.new.id === OTHER_MATERIALS_STOCK_RECORD_ID || payload.new.cable_tag === '__OTHER_MATERIALS_STOCK__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed)) {
                  let isDirty = false;
                  try {
                    isDirty = localStorage.getItem(OTHER_MATERIALS_STOCK_DIRTY_KEY) === '1';
                  } catch (e) {}
                  if (otherStockInFlightRef.current === 0 && !isDirty) {
                    persistLocalOtherMaterialsStock(parsed, false);
                  }
                }
              } catch (e) {}
              return;
            }

            // Check if it's access config record
            if (payload.new && (payload.new.id === ACCESS_CONFIG_RECORD_ID || payload.new.cable_tag === '__ACCESS_CONFIG__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (parsed && parsed.entryLoginCode) {
                  persistLocalAccessConfig({
                    entryLoginCode: String(parsed.entryLoginCode),
                    turnstileSiteKey: parsed.turnstileSiteKey || DEFAULT_TURNSTILE_SITE_KEY,
                    updatedAt: parsed.updatedAt,
                    updatedBy: parsed.updatedBy
                  });
                }
              } catch (e) {}
              return;
            }

            // Check if it's cable termination specs record
            if (payload.new && (payload.new.id === TERMINATION_SPECS_RECORD_ID || payload.new.cable_tag === '__TERMINATION_SPECS__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (parsed && typeof parsed === 'object') {
                  let isDirty = false;
                  try {
                    isDirty = localStorage.getItem(TERMINATION_SPECS_DIRTY_KEY) === '1';
                  } catch (e) {}
                  if (terminationSpecsInFlightRef.current > 0 || isDirty) {
                    persistLocalTerminationSpecs(mergeTerminationSpecsData(terminationSpecsRef.current, parsed));
                  } else {
                    persistLocalTerminationSpecs(parsed, false);
                  }
                }
              } catch (e) {}
              return;
            }

            // Check if it's document library metadata or payload row
            if (payload.new && (payload.new.id === DOCUMENTS_META_RECORD_ID || payload.new.cable_tag === '__DOCUMENTS_META__') && payload.new.description) {
              try {
                const parsed = JSON.parse(payload.new.description);
                if (Array.isArray(parsed)) {
                  setProjectDocuments(parsed);
                  localStorage.setItem(DOCUMENTS_META_STORAGE_KEY, JSON.stringify(parsed));
                }
              } catch (e) {}
              return;
            }
            if (
              payload.new &&
              (String(payload.new.id || '').startsWith('__DOC_') ||
                String(payload.new.cable_tag || '').startsWith('__DOC_') ||
                payload.new.cable_tag === '__PROJECT_DOC__')
            ) {
              return;
            }

            const updated = mapDbRowToCableEntry(payload.new);
            if (dirtyCableIdsRef.current.has(updated.id)) {
              const localCable = cablesRef.current.find(c => c.id === updated.id);
              if (localCable && parseTimestampMs(localCable.updatedAt) > parseTimestampMs(updated.updatedAt)) {
                return;
              }
              dirtyCableIdsRef.current.delete(updated.id);
              persistDirtyCableIds();
            }

            setCables(prev => {
              const existsById = prev.some(c => c.id === updated.id);
              const nextList = existsById
                ? prev.map(c => (c.id === updated.id ? { ...c, ...updated } : c))
                : [...prev, updated];
              const sorted = sortCablesInOrder(nextList);
              cablesRef.current = sorted;
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
              } catch (e) {}
              return sorted;
            });
            setSelectedCable(prev => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
          }
        })
        .subscribe();

      return () => {
        client.removeChannel(channel);
      };
    } catch (e) {
      console.warn('[Supabase Realtime Channel Notice]:', e);
    }
  }, []);

  const [lastExcelSaveTime, setLastExcelSaveTime] = useState<string | null>(null);

  // Auto-save on edit: writes timestamp
  useEffect(() => {
    setLastExcelSaveTime(new Date().toLocaleTimeString());
  }, [cables]);

  // Client-side instant Excel export (Works 100% on GitHub Pages, mobile, and desktop)
  const downloadExcelFile = () => {
    try {
      const rows = cables.map((c: any) => ({
        'Sr. No.': c.srNo || '',
        'Cable Designation': c.cableTag || '',
        'Schedule Type': c.scheduleType || '',
        'Section': c.section || '',
        'From Location': c.fromLocation || '',
        'From Equipment / Panel': c.fromEquipment || '',
        'To Location': c.toLocation || '',
        'To Equipment / Panel': c.toEquipment || '',
        'No. of Runs': c.runs || 1,
        'Cable Size': c.cableSize || '',
        'Cable Type': c.cableType || '',
        'Description / Scope': c.description || '',
        'Voltage': c.voltage || '',
        'Cable Laying Status': c.cableLayingStatus || 'Pending',
        'Pre-Commissioning Status': c.preCommissioningStatus || 'Pending',
        'Commissioning Status': c.commissioningStatus || 'Pending',
        'Approve: Nayem Siddik (Sr. Engr)': c.approvedBy1 || '',
        'Nayem Siddik Note (L1)': c.approvalNote1 || '',
        'Approve: Mossadek Hossain (Sr. Engr)': c.approvedBy2 || '',
        'Mossadek Hossain Note (L2)': c.approvalNote2 || '',
        'Approve: Md Fahad (Manager PP)': c.approvedBy3 || '',
        'Md Fahad Note (L3)': c.approvalNote3 || '',
        'General Notes': c.notes || '',
        'Last Updated': c.updatedAt || new Date().toISOString()
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, 'Master Cable Schedule');
      XLSX.writeFile(wb, 'Bergen_Engines_Cable_Schedule_Live.xlsx');
      showToast('Downloaded live Bergen Engines Cable Schedule Excel (.xlsx)!', 'success');
    } catch (err: any) {
      showToast(`Excel export failed: ${err.message}`, 'error');
    }
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setScheduleTypeFilter('All');
    setSectionFilter('All');
    setFromLocationFilter('All');
    setToLocationFilter('All');
    setCableSizeFilter('All');
    setCableTypeFilter('All');
    setCableLayingFilter('All');
    setCableTerminationFilter('All');
    setPreCommissioningFilter('All');
    setCommissioningFilter('All');
    setApproverFilter('All');
    showToast('All filters cleared', 'info');
  };

  // Shared helper for updating a single cable in state, localStorage, dirty-ID tracker, and Supabase
  const applyCableUpdateAndSync = async (
    id: string,
    buildUpdated: (existing: CableEntry) => CableEntry,
    successToast: string,
    editEntry: (existing: CableEntry, updated: CableEntry) => Omit<StaffEditRecord, 'id' | 'timestamp' | 'staffUsername' | 'staffName' | 'staffRole'>
  ) => {
    const existing = cablesRef.current.find(c => c.id === id);
    if (!existing) return;

    const updated = buildUpdated(existing);

    // 1. Immediately update React state, ref, and localStorage
    dirtyCableIdsRef.current.add(id);
    persistDirtyCableIds();
    const nextList = cablesRef.current.map(c => (c.id === id ? updated : c));
    persistLocalCables(nextList);
    setSelectedCable(prev => (prev && prev.id === id ? updated : prev));

    // 2. Immediately persist to Supabase Database
    const res = await updateCableInSupabase(updated);
    if (res.success) {
      dirtyCableIdsRef.current.delete(id);
      persistDirtyCableIds();
      showToast(successToast, 'success');
    } else {
      console.warn('[Supabase Sync Warning]:', res.error);
      showToast(`Saved locally. Supabase DB notice: ${res.error || 'Sync queued'}`, 'warning');
    }

    recordStaffEdit(editEntry(existing, updated));
  };

  // Actions for Stages & Approvals with direct Supabase Database Persistence
  const updateCableLayingStatus = async (id: string, status: CableLayingStatus, remarks?: string) => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Senior Engineer or Admin to edit Cable Laying.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    await applyCableUpdateAndSync(
      id,
      existing => ({
        ...existing,
        cableLayingStatus: status,
        cableLayingRemarks: remarks !== undefined ? remarks : existing.cableLayingRemarks,
        updatedAt: new Date().toISOString()
      }),
      `Cable Laying status set to "${status}" (Saved to Supabase DB)`,
      existing => ({
        targetType: 'Cable',
        targetIdentifier: existing.cableTag,
        action: 'Updated Cable Laying Status',
        fieldChanged: 'Cable Laying',
        oldValue: existing.cableLayingStatus,
        newValue: status,
        notes: remarks || undefined
      })
    );
  };

  const updateCableTerminationStatus = async (id: string, status: CableTerminationStatus, remarks?: string) => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Senior Engineer or Admin to edit Cable Termination.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    await applyCableUpdateAndSync(
      id,
      existing => ({
        ...existing,
        cableTerminationStatus: status,
        cableTerminationRemarks: remarks !== undefined ? remarks : existing.cableTerminationRemarks,
        updatedAt: new Date().toISOString()
      }),
      `Cable Termination status set to "${status}" (Saved to Supabase DB)`,
      existing => ({
        targetType: 'Cable',
        targetIdentifier: existing.cableTag,
        action: 'Updated Cable Termination Status',
        fieldChanged: 'Cable Termination',
        oldValue: existing.cableTerminationStatus,
        newValue: status,
        notes: remarks || undefined
      })
    );
  };

  const updatePreCommissioningStatus = async (id: string, status: CommissioningStatus, remarks?: string) => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Senior Engineer or Admin to edit Pre-Commissioning.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    await applyCableUpdateAndSync(
      id,
      existing => ({
        ...existing,
        preCommissioningStatus: status,
        preCommissioningRemarks: remarks !== undefined ? remarks : existing.preCommissioningRemarks,
        updatedAt: new Date().toISOString()
      }),
      `Pre-Commissioning status set to "${status}" (Saved to Supabase DB)`,
      existing => ({
        targetType: 'Cable',
        targetIdentifier: existing.cableTag,
        action: 'Updated Pre-Commissioning Status',
        fieldChanged: 'Pre-Commissioning',
        oldValue: existing.preCommissioningStatus,
        newValue: status,
        notes: remarks || undefined
      })
    );
  };

  const updateCommissioningStatus = async (id: string, status: CommissioningStatus, remarks?: string) => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Senior Engineer or Admin to edit Commissioning.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    await applyCableUpdateAndSync(
      id,
      existing => ({
        ...existing,
        commissioningStatus: status,
        commissioningRemarks: remarks !== undefined ? remarks : existing.commissioningRemarks,
        updatedAt: new Date().toISOString()
      }),
      `Commissioning status set to "${status}" (Saved to Supabase DB)`,
      existing => ({
        targetType: 'Cable',
        targetIdentifier: existing.cableTag,
        action: 'Updated Commissioning Status',
        fieldChanged: 'Commissioning',
        oldValue: existing.commissioningStatus,
        newValue: status,
        notes: remarks || undefined
      })
    );
  };

  const updateApprovers = async (id: string, level: 1 | 2 | 3, name: string, note?: string) => {
    if (!canApproveLevel(level)) {
      const allowedNames = { 1: 'Nayem Siddik (Senior Engineer)', 2: 'Mossadek Hossain (Senior Engineer)', 3: 'Md Fahad (Manager PP)' };
      showToast(`Access Restricted: Level ${level} sign-off can only be approved by ${allowedNames[level]} or Admin.`, 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    await applyCableUpdateAndSync(
      id,
      existing => ({
        ...existing,
        approvedBy1: level === 1 ? name : existing.approvedBy1,
        approvalNote1: level === 1 && note !== undefined ? note : existing.approvalNote1,
        approvedBy2: level === 2 ? name : existing.approvedBy2,
        approvalNote2: level === 2 && note !== undefined ? note : existing.approvalNote2,
        approvedBy3: level === 3 ? name : existing.approvedBy3,
        approvalNote3: level === 3 && note !== undefined ? note : existing.approvalNote3,
        updatedAt: new Date().toISOString()
      }),
      `Sign-off updated for Level ${level} (Saved to Supabase DB)`,
      existing => ({
        targetType: 'Approval',
        targetIdentifier: existing.cableTag,
        action: `Approved Level ${level} Engineering Sign-Off`,
        fieldChanged: `approvedBy${level}`,
        oldValue: (level === 1 ? existing.approvedBy1 : level === 2 ? existing.approvedBy2 : existing.approvedBy3) || 'Pending Sign-Off',
        newValue: name,
        notes: note || undefined
      })
    );
  };

  const updateCable = async (id: string, updates: Partial<CableEntry>) => {
    if (!canEdit) {
      showToast('Authentication required: Please log in to edit cable data.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    const existing = cablesRef.current.find(c => c.id === id);
    if (!existing) return;
    const changedFields = Object.keys(updates).join(', ');
    await applyCableUpdateAndSync(
      id,
      curr => ({
        ...curr,
        ...updates,
        updatedAt: new Date().toISOString()
      }),
      `Cable ${existing.cableTag} updated (Saved to Supabase DB)`,
      curr => ({
        targetType: 'Cable',
        targetIdentifier: curr.cableTag,
        action: 'Modified Cable Specifications',
        fieldChanged: changedFields,
        notes: `Updated fields: ${changedFields}`
      })
    );
  };

  const addSingleCable = async (cable: CableEntry, saveToSupabase = true): Promise<boolean> => {
    if (!canEdit) {
      showToast('Authentication required: Please log in as Admin or Senior Engineer to add cables.', 'warning');
      setIsLoginModalOpen(true);
      return false;
    }

    const withTimestamp: CableEntry = {
      ...cable,
      updatedAt: cable.updatedAt || new Date().toISOString()
    };

    dirtyCableIdsRef.current.add(withTimestamp.id);
    persistDirtyCableIds();
    persistLocalCables([withTimestamp, ...cablesRef.current]);

    if (saveToSupabase) {
      const res = await updateCableInSupabase(withTimestamp);
      if (res.success) {
        dirtyCableIdsRef.current.delete(withTimestamp.id);
        persistDirtyCableIds();
        showToast(`Cable "${cable.cableTag}" created & saved to Supabase!`, 'success');
      } else {
        showToast(`Cable "${cable.cableTag}" saved locally; Cloud Sync pending (${res.error || 'offline'}).`, 'warning');
      }
    } else {
      showToast(`Cable "${cable.cableTag}" added to schedule.`, 'success');
    }

    return true;
  };

  const bulkImportCables = async (newCables: CableEntry[], mode: 'append' | 'replace' = 'append', saveToSupabase = true): Promise<number> => {
    if (!canEdit) {
      showToast('Authentication required: Please log in to import cables.', 'warning');
      setIsLoginModalOpen(true);
      return 0;
    }

    if (!newCables || newCables.length === 0) {
      showToast('No cables found to import.', 'warning');
      return 0;
    }

    if (mode === 'replace') {
      persistLocalCables(newCables);
    } else {
      const merged = [...cablesRef.current];
      for (const incoming of newCables) {
        const existingIdx = merged.findIndex(c => c.id === incoming.id || (incoming.cableTag && c.cableTag === incoming.cableTag));
        if (existingIdx >= 0) {
          merged[existingIdx] = { ...merged[existingIdx], ...incoming };
        } else {
          merged.push(incoming);
        }
      }
      persistLocalCables(merged);
    }

    if (saveToSupabase) {
      showToast(`Saving ${newCables.length} imported cables to Supabase database...`, 'info');
      try {
        const res = await bulkSeedCablesToSupabase(newCables);
        if (res.success) {
          for (const c of newCables) dirtyCableIdsRef.current.delete(c.id);
          persistDirtyCableIds();
          showToast(`Successfully imported & saved ${res.count} cables into Supabase!`, 'success');
        } else {
          for (const c of newCables) dirtyCableIdsRef.current.add(c.id);
          persistDirtyCableIds();
          showToast(`Saved to workspace. Supabase notice: ${res.error}`, 'warning');
        }
      } catch (e: any) {
        for (const c of newCables) dirtyCableIdsRef.current.add(c.id);
        persistDirtyCableIds();
        showToast(`Saved to workspace. Supabase error: ${e.message}`, 'warning');
      }
    } else {
      showToast(`Successfully imported ${newCables.length} cables into local schedule!`, 'success');
    }

    return newCables.length;
  };

  const importSpreadsheetData = (newCables: CableEntry[]) => {
    persistLocalCables(newCables);
    showToast(`Loaded ${newCables.length} cables from spreadsheet!`, 'success');
  };

  const resetToOriginalSpreadsheet = () => {
    dirtyCableIdsRef.current.clear();
    persistDirtyCableIds();
    cablesRef.current = initialCables;
    setCables(initialCables);
    localStorage.removeItem(STORAGE_KEY);
    showToast(`Restored all ${initialCables.length} cables from original project schedule!`, 'info');
  };

  const updateSettings = (newSettings: Partial<ProjectSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    showToast('Settings updated', 'success');
  };

  const enqueueAssignmentsSync = (mutate: (base: WorkAssignment[]) => WorkAssignment[]): Promise<boolean> => {
    hasLocalAssignmentsMutationRef.current = true;
    persistLocalAssignments(mutate(workAssignmentsRef.current), true);

    return new Promise(resolve => {
      assignmentsWriteQueueRef.current = assignmentsWriteQueueRef.current.then(async () => {
        assignmentsInFlightRef.current += 1;
        let synced = false;
        try {
          const remote = await fetchWorkAssignmentsFromSupabase();
          const base =
            remote !== null && Array.isArray(remote)
              ? mergeWorkAssignmentsList(workAssignmentsRef.current, remote)
              : workAssignmentsRef.current;
          const finalList = mutate(base);
          synced = await saveWorkAssignmentsToSupabase(finalList);
          persistLocalAssignments(finalList, !synced);
        } catch (err) {
          console.warn('Failed to sync assignments to Supabase:', err);
          synced = false;
        } finally {
          assignmentsInFlightRef.current = Math.max(0, assignmentsInFlightRef.current - 1);
          resolve(synced);
        }
      });
    });
  };

  const createWorkAssignment = async (data: Omit<WorkAssignment, 'id' | 'createdAt'>): Promise<WorkAssignment> => {
    if (!isStaff) {
      showToast('Staff profile required to assign work.', 'error');
      setIsLoginModalOpen(true);
      throw new Error('Staff profile required to assign work.');
    }

    const id = `WRK-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const newAssignment: WorkAssignment = {
      ...data,
      id,
      createdAt: new Date().toISOString()
    };

    // Link with cable in schedule if specified
    if (data.cableId || data.cableTag) {
      const nextCables = cablesRef.current.map(c => {
        if ((data.cableId && c.id === data.cableId) || (data.cableTag && c.cableTag === data.cableTag)) {
          return { ...c, assignedTo: data.assignedToName, assignedWorkId: id };
        }
        return c;
      });
      persistLocalCables(nextCables);
    }

    const synced = await enqueueAssignmentsSync(base => [newAssignment, ...base.filter(a => a.id !== id)]);

    recordStaffEdit({
      targetType: 'Work Assignment',
      targetIdentifier: data.cableTag || newAssignment.id,
      action: 'Assigned Work to Staff',
      fieldChanged: 'Work Assignment',
      newValue: `${data.title} -> ${data.assignedToName}`,
      notes: `Assigned to ${data.assignedToName} (${data.priority} priority, Task: ${data.taskType})`
    });

    showToast(
      synced
        ? `Work "${data.title}" assigned to ${data.assignedToName} successfully!`
        : `Work "${data.title}" saved locally (Cloud Sync pending).`,
      synced ? 'success' : 'warning'
    );
    return newAssignment;
  };

  const updateWorkAssignment = async (id: string, updates: Partial<WorkAssignment>): Promise<boolean> => {
    if (!isStaff) {
      showToast('Staff profile required to update work assignments.', 'error');
      setIsLoginModalOpen(true);
      return false;
    }

    const existingAssignment = workAssignmentsRef.current.find(a => a.id === id);

    // If reassigning, update cable's assignedTo
    if (updates.assignedToName && (existingAssignment?.cableTag || existingAssignment?.cableId)) {
      const nextCables = cablesRef.current.map(c => {
        if (
          (existingAssignment.cableId && c.id === existingAssignment.cableId) ||
          (existingAssignment.cableTag && c.cableTag === existingAssignment.cableTag)
        ) {
          return { ...c, assignedTo: updates.assignedToName };
        }
        return c;
      });
      persistLocalCables(nextCables);
    }

    const synced = await enqueueAssignmentsSync(base => base.map(a => (a.id === id ? { ...a, ...updates } : a)));

    recordStaffEdit({
      targetType: 'Work Assignment',
      targetIdentifier: existingAssignment?.cableTag || existingAssignment?.title || id,
      action: updates.status ? `Work Status Changed to ${updates.status}` : 'Updated Work Assignment',
      fieldChanged: Object.keys(updates).join(', '),
      oldValue: existingAssignment?.status,
      newValue: updates.status || updates.assignedToName,
      notes: updates.completionRemarks ? `Remarks: ${updates.completionRemarks}` : undefined
    });

    showToast(
      synced ? 'Work assignment updated successfully!' : 'Work assignment saved locally (Cloud Sync pending).',
      synced ? 'success' : 'warning'
    );
    return true;
  };

  const deleteWorkAssignment = async (id: string): Promise<boolean> => {
    if (!isStaff) {
      showToast('Staff profile required to delete work assignments.', 'error');
      setIsLoginModalOpen(true);
      return false;
    }

    const assignment = workAssignmentsRef.current.find(a => a.id === id);

    if (assignment?.cableTag || assignment?.cableId) {
      const nextCables = cablesRef.current.map(c => {
        if ((assignment.cableId && c.id === assignment.cableId) || (assignment.cableTag && c.cableTag === assignment.cableTag)) {
          return { ...c, assignedTo: undefined, assignedWorkId: undefined };
        }
        return c;
      });
      persistLocalCables(nextCables);
    }

    const synced = await enqueueAssignmentsSync(base => base.filter(a => a.id !== id));

    recordStaffEdit({
      targetType: 'Work Assignment',
      targetIdentifier: assignment?.cableTag || assignment?.title || id,
      action: 'Deleted Work Assignment',
      fieldChanged: 'Work Assignment',
      oldValue: assignment?.title,
      newValue: 'Removed'
    });

    showToast(synced ? 'Work assignment removed' : 'Work assignment removed locally (Cloud Sync pending)', synced ? 'info' : 'warning');
    return true;
  };

  return (
    <AppContext.Provider value={{
      cables,
      boq,
      settings,
      activeView,
      setActiveView,
      selectedCable,
      setSelectedCable,
      workAssignments,
      isAssignModalOpen,
      setIsAssignModalOpen,
      preselectedCableForAssignment,
      setPreselectedCableForAssignment,
      openAssignWorkModal,
      createWorkAssignment,
      updateWorkAssignment,
      deleteWorkAssignment,
      currentUser,
      isLoginModalOpen,
      setIsLoginModalOpen,
      profileModalTab,
      setProfileModalTab,
      isImportModalOpen,
      setIsImportModalOpen,
      login,
      logout,
      canEdit,
      isStaff,
      canApproveLevel,
      staffAccounts,
      updateStaffCredentials,
      addStaffAccount,
      removeStaffAccount,
      resetStaffCredentialsToDefault,
      customStatusOptions,
      allStatusOptions,
      addCustomStatusOption,
      removeCustomStatusOption,
      cableStock,
      upsertCableStockItem,
      deleteCableStockItem,
      restoreHiddenCableStock,
      bulkImportCableStock,
      otherMaterialsStock,
      upsertOtherMaterialItem,
      deleteOtherMaterialItem,
      accessConfig,
      updateAccessConfig,
      handoverChecklist,
      handoverPunchList,
      updateHandoverChecklistItem,
      updatePunchListItem,
      terminationSpecs,
      updateTerminationSpec,
      addTerminationSpec,
      projectDocuments,
      uploadProjectDocument,
      getProjectDocumentDataUrl,
      deleteProjectDocument,
      editHistory,
      recordStaffEdit,
      clearEditHistory,
      dbStatus,
      reloadFromSupabase,
      searchQuery,
      setSearchQuery,
      scheduleTypeFilter,
      setScheduleTypeFilter,
      sectionFilter,
      setSectionFilter,
      fromLocationFilter,
      setFromLocationFilter,
      toLocationFilter,
      setToLocationFilter,
      cableSizeFilter,
      setCableSizeFilter,
      cableTypeFilter,
      setCableTypeFilter,
      cableLayingFilter,
      setCableLayingFilter,
      cableTerminationFilter,
      setCableTerminationFilter,
      preCommissioningFilter,
      setPreCommissioningFilter,
      commissioningFilter,
      setCommissioningFilter,
      approverFilter,
      setApproverFilter,
      resetAllFilters,
      updateCableLayingStatus,
      updateCableTerminationStatus,
      updatePreCommissioningStatus,
      updateCommissioningStatus,
      updateApprovers,
      updateCable,
      addSingleCable,
      bulkImportCables,
      importSpreadsheetData,
      resetToOriginalSpreadsheet,
      updateSettings,
      isSyncing,
      downloadExcelFile,
      lastExcelSaveTime,
      toasts,
      showToast,
      dismissToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
