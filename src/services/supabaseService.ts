import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CableEntry, WorkAssignment, StaffEditRecord, StaffAccountItem, CableStockItem, OtherMaterialStockItem, AccessConfig, ProjectDocument } from '../types';

export const SUPABASE_URL_KEY = 'volttrack_supabase_url';
export const SUPABASE_ANON_KEY = 'volttrack_supabase_anon_key';

export const DEFAULT_SUPABASE_URL = 'https://pdgymjghsxkebdipuzwf.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_meUYwZlVSzp27MWFA2O1AA_GC0Lu4RQ';

let cachedClient: SupabaseClient | null = null;
let cachedUrl = '';
let cachedKey = '';

export function cleanSupabaseUrl(raw: string): string {
  if (!raw) return '';
  let url = raw.trim();
  // Remove /rest/v1 or trailing slashes if user pasted full REST endpoint
  url = url.replace(/\/rest\/v1\/?$/, '');
  url = url.replace(/\/+$/, '');
  return url;
}

export function getStoredSupabaseCredentials(): { url: string; anonKey: string } {
  try {
    const rawUrl = localStorage.getItem(SUPABASE_URL_KEY) || (import.meta as any).env?.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
    const rawKey = localStorage.getItem(SUPABASE_ANON_KEY) || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;
    return { url: cleanSupabaseUrl(rawUrl), anonKey: rawKey.trim() };
  } catch {
    return { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_ANON_KEY };
  }
}

export function saveStoredSupabaseCredentials(url: string, anonKey: string) {
  try {
    const cleanUrl = cleanSupabaseUrl(url);
    if (cleanUrl) localStorage.setItem(SUPABASE_URL_KEY, cleanUrl);
    else localStorage.removeItem(SUPABASE_URL_KEY);

    if (anonKey) localStorage.setItem(SUPABASE_ANON_KEY, anonKey.trim());
    else localStorage.removeItem(SUPABASE_ANON_KEY);

    cachedClient = null;
    cachedUrl = '';
    cachedKey = '';
  } catch (e) {
    console.error('Failed to save Supabase credentials to localStorage', e);
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getStoredSupabaseCredentials();
  if (!url || !anonKey) return null;

  if (cachedClient && cachedUrl === url && cachedKey === anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    });
    cachedUrl = url;
    cachedKey = anonKey;
    return cachedClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

export function mapDbRowToCableEntry(row: any): CableEntry {
  let parsedNotes = row.notes || '';
  let termStatus: any = row.cable_termination_status || 'Pending';
  let termRemarks = row.cable_termination_remarks || '';
  let actualNotes = parsedNotes;

  if (typeof parsedNotes === 'string' && parsedNotes.startsWith('{') && parsedNotes.endsWith('}')) {
    try {
      const obj = JSON.parse(parsedNotes);
      if (obj.termStatus !== undefined) termStatus = obj.termStatus;
      if (obj.termRemarks !== undefined) termRemarks = obj.termRemarks;
      if (obj.note !== undefined) actualNotes = obj.note;
    } catch {
      // not json, leave as plain text
    }
  }

  return {
    id: row.id || `CBL-${row.cable_tag || row.sr_no}`,
    scheduleType: row.schedule_type || 'Control Cable Schedule',
    section: row.section || 'General',
    srNo: String(row.sr_no || ''),
    cableTag: String(row.cable_tag || ''),
    fromLocation: row.from_location || '',
    fromEquipment: row.from_equipment || '',
    toLocation: row.to_location || '',
    toEquipment: row.to_equipment || '',
    runs: Number(row.runs) || 1,
    cableSize: row.cable_size || '',
    cableType: row.cable_type || '',
    description: row.description || '',
    voltage: row.voltage || 'Control / 110V',
    cableLayingStatus: row.cable_laying_status || 'Pending',
    cableLayingRemarks: row.cable_laying_remarks || '',
    cableTerminationStatus: termStatus,
    cableTerminationRemarks: termRemarks,
    preCommissioningStatus: row.pre_commissioning_status || 'Pending',
    preCommissioningRemarks: row.pre_commissioning_remarks || '',
    commissioningStatus: row.commissioning_status || 'Pending',
    commissioningRemarks: row.commissioning_remarks || '',
    approvedBy1: row.approved_by1 || undefined,
    approvalNote1: row.cable_laying_remarks || '',
    approvedBy2: row.approved_by2 || undefined,
    approvalNote2: row.pre_commissioning_remarks || '',
    approvedBy3: row.approved_by3 || undefined,
    approvalNote3: row.commissioning_remarks || '',
    notes: actualNotes,
    drawingUrl: row.drawing_url || '',
    status: row.commissioning_status || 'Pending',
    updatedAt: row.updated_at || new Date().toISOString()
  };
}

export function mapCableEntryToDbRow(cable: CableEntry): any {
  let notesPayload = cable.notes || '';
  if (cable.cableTerminationStatus || cable.cableTerminationRemarks) {
    notesPayload = JSON.stringify({
      termStatus: cable.cableTerminationStatus || 'Pending',
      termRemarks: cable.cableTerminationRemarks || '',
      note: cable.notes || ''
    });
  }

  return {
    id: cable.id,
    schedule_type: cable.scheduleType,
    section: cable.section,
    sr_no: cable.srNo,
    cable_tag: cable.cableTag,
    from_location: cable.fromLocation,
    from_equipment: cable.fromEquipment,
    to_location: cable.toLocation,
    to_equipment: cable.toEquipment,
    runs: cable.runs || 1,
    cable_size: cable.cableSize,
    cable_type: cable.cableType,
    description: cable.description,
    voltage: cable.voltage,
    cable_laying_status: cable.cableLayingStatus,
    cable_laying_remarks: cable.approvalNote1 || cable.cableLayingRemarks || '',
    pre_commissioning_status: cable.preCommissioningStatus,
    pre_commissioning_remarks: cable.approvalNote2 || cable.preCommissioningRemarks || '',
    commissioning_status: cable.commissioningStatus,
    commissioning_remarks: cable.approvalNote3 || cable.commissioningRemarks || '',
    approved_by1: cable.approvedBy1 || null,
    approved_by2: cable.approvedBy2 || null,
    approved_by3: cable.approvedBy3 || null,
    notes: notesPayload,
    drawing_url: cable.drawingUrl || '',
    updated_at: new Date().toISOString()
  };
}

export async function testSupabaseConnection(url?: string, anonKey?: string): Promise<{ success: boolean; message: string; count?: number }> {
  let client: SupabaseClient | null = null;
  if (url && anonKey) {
    try {
      client = createClient(url.trim(), anonKey.trim());
    } catch (e: any) {
      return { success: false, message: `Invalid Supabase configuration: ${e.message}` };
    }
  } else {
    client = getSupabaseClient();
  }

  if (!client) {
    return { success: false, message: 'Supabase URL or Anon Key is missing.' };
  }

  try {
    const { data, count, error } = await client
      .from('cables')
      .select('cable_tag', { count: 'exact', head: false })
      .limit(1);

    if (error) {
      if (error.code === '42P01') {
        return { success: false, message: `Table "cables" not found. Please run the SQL schema in Supabase SQL Editor.` };
      }
      if (error.code === '42501') {
        return { success: false, message: `Permission Denied. Please run: GRANT ALL ON TABLE public.cables TO anon, authenticated; in Supabase SQL Editor.` };
      }
      return { success: false, message: error.message };
    }

    return {
      success: true,
      message: `Connected successfully! Found ${count ?? data?.length ?? 0} cables in database.`,
      count: count ?? data?.length ?? 0
    };
  } catch (err: any) {
    return { success: false, message: `Connection error: ${err.message}` };
  }
}

export function sortCablesInOrder(list: CableEntry[]): CableEntry[] {
  return [...list].sort((a, b) => {
    const aIsLV = a.id.startsWith('LV');
    const bIsLV = b.id.startsWith('LV');
    if (aIsLV && !bIsLV) return -1;
    if (!aIsLV && bIsLV) return 1;
    const aNum = parseInt(a.id.replace(/\D/g, ''), 10) || 0;
    const bNum = parseInt(b.id.replace(/\D/g, ''), 10) || 0;
    if (aNum !== bNum) return aNum - bNum;
    return a.id.localeCompare(b.id);
  });
}

export async function fetchAllCablesFromSupabase(): Promise<CableEntry[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('cables')
      .select('*')
      .limit(2000);

    if (error) {
      console.warn('[Supabase Fetch Error]:', error.message);
      return null;
    }

    if (!data || data.length === 0) return [];
    const validRows = data.filter(r => 
      !String(r.id || '').startsWith('__SYSTEM_') && 
      !String(r.id || '').startsWith('SYS-') && 
      !String(r.id || '').startsWith('__DOC_') &&
      !String(r.cable_tag || '').startsWith('__DOC_') &&
      r.cable_tag !== '__STAFF_ACCOUNTS__' && 
      r.cable_tag !== '__WORK_ASSIGNMENTS__' && 
      r.cable_tag !== '__EDIT_HISTORY__' && 
      r.cable_tag !== '__CUSTOM_STATUSES__' &&
      r.cable_tag !== '__CABLE_STOCK__' &&
      r.cable_tag !== '__HANDOVER_DATA__' &&
      r.cable_tag !== '__TERMINATION_SPECS__' &&
      r.cable_tag !== '__DOCUMENTS_META__' &&
      r.cable_tag !== '__PROJECT_DOC__'
    );
    const mapped = validRows.map(mapDbRowToCableEntry);
    return sortCablesInOrder(mapped);
  } catch (e) {
    console.warn('[Supabase Fetch Exception]:', e);
    return null;
  }
}

export async function updateCableInSupabase(cable: CableEntry): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    console.warn('[Supabase Update] Client not initialized');
    return { success: false, error: 'Supabase client not connected' };
  }

  try {
    const row = mapCableEntryToDbRow(cable);
    // 1. Direct update by primary key ID
    const { error: updateError } = await client
      .from('cables')
      .update(row)
      .eq('id', cable.id);

    if (updateError) {
      console.warn('[Supabase Update by ID warning, attempting upsert]:', updateError.message);
      const { error: upsertError } = await client
        .from('cables')
        .upsert(row, { onConflict: 'id' });

      if (upsertError) {
        console.error('[Supabase Upsert Error]:', upsertError.message);
        return { success: false, error: upsertError.message };
      }
    }
    return { success: true };
  } catch (e: any) {
    console.error('[Supabase Upsert Exception]:', e);
    return { success: false, error: e?.message || 'Network exception' };
  }
}

export async function bulkSeedCablesToSupabase(cables: CableEntry[], onProgress?: (done: number, total: number) => void): Promise<{ success: boolean; count: number; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { success: false, count: 0, error: 'Supabase client not configured' };

  try {
    const rows = cables.map(mapCableEntryToDbRow);
    const chunkSize = 50;
    let inserted = 0;

    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const { error } = await client
        .from('cables')
        .upsert(chunk, { onConflict: 'id' });

      if (error) {
        throw new Error(error.message);
      }
      inserted += chunk.length;
      if (onProgress) onProgress(inserted, rows.length);
    }

    return { success: true, count: inserted };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message };
  }
}

export const WORK_ASSIGNMENTS_RECORD_ID = '__SYSTEM_WORK_ASSIGNMENTS__';

export async function fetchWorkAssignmentsFromSupabase(): Promise<WorkAssignment[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', WORK_ASSIGNMENTS_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as WorkAssignment[];
  } catch (e) {
    console.warn('[Supabase Work Assignments Fetch Error]:', e);
    return null;
  }
}

export async function saveWorkAssignmentsToSupabase(assignments: WorkAssignment[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: WORK_ASSIGNMENTS_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Work Management',
      sr_no: '0',
      cable_tag: '__WORK_ASSIGNMENTS__',
      description: JSON.stringify(assignments),
      notes: 'Real-time staff work assignments and task distribution store',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Work Assignments Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Work Assignments Save Exception]:', e?.message || e);
    return false;
  }
}

export const EDIT_HISTORY_RECORD_ID = '__SYSTEM_EDIT_HISTORY__';

export async function fetchEditHistoryFromSupabase(): Promise<StaffEditRecord[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', EDIT_HISTORY_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as StaffEditRecord[];
  } catch (e) {
    console.warn('[Supabase Edit History Fetch Error]:', e);
    return null;
  }
}

export async function saveEditHistoryToSupabase(history: StaffEditRecord[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: EDIT_HISTORY_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Audit Logs',
      sr_no: '0',
      cable_tag: '__EDIT_HISTORY__',
      description: JSON.stringify(history.slice(0, 500)),
      notes: 'Real-time staff edit history and audit log store (recent 500 records)',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Edit History Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Edit History Save Exception]:', e?.message || e);
    return false;
  }
}

export const STAFF_ACCOUNTS_RECORD_ID = 'SYS-STAFF-ACCOUNTS-SYNC';

export async function fetchStaffAccountsFromSupabase(): Promise<StaffAccountItem[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', STAFF_ACCOUNTS_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as StaffAccountItem[];
  } catch (e) {
    console.warn('[Supabase Staff Accounts Fetch Error]:', e);
    return null;
  }
}

export async function saveStaffAccountsToSupabase(accounts: StaffAccountItem[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: STAFF_ACCOUNTS_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Security & Auth',
      sr_no: '0',
      cable_tag: '__STAFF_ACCOUNTS__',
      description: JSON.stringify(accounts),
      notes: 'Real-time staff credentials store (Admin managed)',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Staff Accounts Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Staff Accounts Save Exception]:', e?.message || e);
    return false;
  }
}

export const CUSTOM_STATUSES_RECORD_ID = '__SYSTEM_CUSTOM_STATUSES__';

export async function fetchCustomStatusesFromSupabase(): Promise<string[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', CUSTOM_STATUSES_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as string[];
  } catch (e) {
    console.warn('[Supabase Custom Statuses Fetch Error]:', e);
    return null;
  }
}

export async function saveCustomStatusesToSupabase(statuses: string[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: CUSTOM_STATUSES_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Work Management',
      sr_no: '0',
      cable_tag: '__CUSTOM_STATUSES__',
      description: JSON.stringify(statuses),
      notes: 'Custom dynamic status options for cable stages',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Custom Statuses Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Custom Statuses Save Exception]:', e?.message || e);
    return false;
  }
}

export const CABLE_STOCK_RECORD_ID = '__SYSTEM_CABLE_STOCK__';

export async function fetchCableStockFromSupabase(): Promise<CableStockItem[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', CABLE_STOCK_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as CableStockItem[];
  } catch (e) {
    console.warn('[Supabase Cable Stock Fetch Error]:', e);
    return null;
  }
}

export async function saveCableStockToSupabase(stockItems: CableStockItem[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: CABLE_STOCK_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Inventory Management',
      sr_no: '0',
      cable_tag: '__CABLE_STOCK__',
      description: JSON.stringify(stockItems),
      notes: 'Remaining cable stock inventory amounts',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Cable Stock Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Cable Stock Save Exception]:', e?.message || e);
    return false;
  }
}

export const HANDOVER_DATA_RECORD_ID = '__SYSTEM_HANDOVER_DATA__';

export async function fetchHandoverDataFromSupabase(): Promise<import('../data/handoverChecklist').HandoverOverrides | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', HANDOVER_DATA_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    const parsed = JSON.parse(data.description);
    return {
      checklist: parsed?.checklist || {},
      punchList: parsed?.punchList || {}
    };
  } catch (e) {
    console.warn('[Supabase Handover Data Fetch Error]:', e);
    return null;
  }
}

export async function saveHandoverDataToSupabase(
  overrides: import('../data/handoverChecklist').HandoverOverrides
): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: HANDOVER_DATA_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Handover Management',
      sr_no: '0',
      cable_tag: '__HANDOVER_DATA__',
      description: JSON.stringify(overrides),
      notes: 'VEL Handover Checklist & Punch List overrides and signatures',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Handover Data Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Handover Data Save Exception]:', e?.message || e);
    return false;
  }
}

export const TERMINATION_SPECS_RECORD_ID = '__SYSTEM_TERMINATION_SPECS__';

export async function fetchTerminationSpecsFromSupabase(): Promise<Record<string, Partial<import('../data/cableTerminationSpecs').CableTerminationSpec>> | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', TERMINATION_SPECS_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    const parsed = JSON.parse(data.description);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (e) {
    console.warn('[Supabase Termination Specs Fetch Error]:', e);
    return null;
  }
}

export async function saveTerminationSpecsToSupabase(
  overrides: Record<string, Partial<import('../data/cableTerminationSpecs').CableTerminationSpec>>
): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: TERMINATION_SPECS_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Termination Specs',
      sr_no: '0',
      cable_tag: '__TERMINATION_SPECS__',
      description: JSON.stringify(overrides),
      notes: 'Cable Termination Spec edits by staff',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Termination Specs Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Termination Specs Save Exception]:', e?.message || e);
    return false;
  }
}

export const DOCUMENTS_META_RECORD_ID = '__SYSTEM_DOCUMENTS_META__';
export const DOCUMENT_BUCKET = 'project-documents';

export async function fetchDocumentsMetaFromSupabase(): Promise<ProjectDocument[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', DOCUMENTS_META_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    const parsed = JSON.parse(data.description);
    return Array.isArray(parsed) ? (parsed as ProjectDocument[]) : null;
  } catch (e) {
    console.warn('[Supabase Documents Meta Fetch Error]:', e);
    return null;
  }
}

export async function saveDocumentsMetaToSupabase(docs: ProjectDocument[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: DOCUMENTS_META_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Document Library',
      sr_no: '0',
      cable_tag: '__DOCUMENTS_META__',
      description: JSON.stringify(docs),
      notes: 'Report, Manual and Design document metadata list',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Documents Meta Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Documents Meta Save Exception]:', e?.message || e);
    return false;
  }
}

const DOC_CHUNK_SIZE = 350_000;
const DOC_CHUNK_PREFIX = '__CHUNKED__:';

export async function uploadDocumentPayloadToSupabase(
  docId: string,
  file: File,
  dataUrl: string
): Promise<{ storageType: 'supabase_storage' | 'supabase_row' | 'local'; storagePath?: string }> {
  const client = getSupabaseClient();
  if (!client) return { storageType: 'local' };

  // 1. Try Supabase Storage bucket first if available
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${docId}_${safeName}`;
    const { error: uploadError } = await client.storage
      .from(DOCUMENT_BUCKET)
      .upload(storagePath, file, { upsert: true, contentType: file.type || 'application/octet-stream' });

    if (!uploadError) {
      return { storageType: 'supabase_storage', storagePath };
    }
  } catch (e) {
    // Fallback to row storage below
  }

  // 2. Fallback: store file dataUrl in cables table (chunked if > 350 KB to avoid payload limits)
  try {
    const rowId = `__DOC_FILE_${docId}`;
    const nowIso = new Date().toISOString();

    if (dataUrl.length <= DOC_CHUNK_SIZE) {
      const row = {
        id: rowId,
        schedule_type: 'System Doc',
        section: 'Document Library',
        sr_no: '0',
        cable_tag: rowId,
        description: dataUrl,
        notes: file.name,
        updated_at: nowIso
      };
      const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
      if (!error) {
        return { storageType: 'supabase_row', storagePath: rowId };
      }
      console.warn('[Supabase Doc Single-Row Upload Error]:', error.message);
    } else {
      const totalChunks = Math.ceil(dataUrl.length / DOC_CHUNK_SIZE);
      for (let i = 0; i < totalChunks; i++) {
        const chunkData = dataUrl.slice(i * DOC_CHUNK_SIZE, (i + 1) * DOC_CHUNK_SIZE);
        const chunkId = `__DOC_CHUNK_${docId}_${i}`;
        const chunkRow = {
          id: chunkId,
          schedule_type: 'System Doc',
          section: 'Document Library',
          sr_no: String(i),
          cable_tag: chunkId,
          description: chunkData,
          notes: `${file.name} (${i + 1}/${totalChunks})`,
          updated_at: nowIso
        };
        const { error: chunkErr } = await client.from('cables').upsert(chunkRow, { onConflict: 'id' });
        if (chunkErr) {
          console.warn(`[Supabase Doc Chunk ${i} Upload Error]:`, chunkErr.message);
          return { storageType: 'local' };
        }
      }
      const manifestRow = {
        id: rowId,
        schedule_type: 'System Doc',
        section: 'Document Library',
        sr_no: '0',
        cable_tag: rowId,
        description: `${DOC_CHUNK_PREFIX}${totalChunks}`,
        notes: file.name,
        updated_at: nowIso
      };
      const { error: manifestErr } = await client.from('cables').upsert(manifestRow, { onConflict: 'id' });
      if (!manifestErr) {
        return { storageType: 'supabase_row', storagePath: rowId };
      }
      console.warn('[Supabase Doc Manifest Upload Error]:', manifestErr.message);
    }
  } catch (e) {
    console.warn('[Supabase Doc Row Upload Error]:', e);
  }

  return { storageType: 'local' };
}

export async function fetchDocumentDataUrlFromSupabase(doc: ProjectDocument): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  if (doc.storageType === 'supabase_storage' && doc.storagePath) {
    try {
      const { data, error } = await client.storage.from(DOCUMENT_BUCKET).download(doc.storagePath);
      if (!error && data) {
        return await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = reject;
          reader.readAsDataURL(data);
        });
      }
    } catch (e) {
      console.warn('[Supabase Storage Download Error]:', e);
    }
  }

  const rowIdsToTry = [doc.storagePath, `__DOC_FILE_${doc.id}`].filter(
    (v, i, arr): v is string => Boolean(v) && v.startsWith('__DOC_') && arr.indexOf(v) === i
  );
  for (const rowId of rowIdsToTry) {
    try {
      const { data, error } = await client
        .from('cables')
        .select('description')
        .eq('id', rowId)
        .maybeSingle();
      if (!error && data?.description) {
        if (data.description.startsWith(DOC_CHUNK_PREFIX)) {
          const totalChunks = parseInt(data.description.slice(DOC_CHUNK_PREFIX.length), 10);
          if (!isNaN(totalChunks) && totalChunks > 0) {
            const chunkIds = Array.from({ length: totalChunks }, (_, i) => `__DOC_CHUNK_${doc.id}_${i}`);
            const chunkResults = await Promise.all(
              chunkIds.map(cid =>
                client.from('cables').select('description').eq('id', cid).maybeSingle()
              )
            );
            const parts: string[] = [];
            for (const res of chunkResults) {
              if (res.error || !res.data?.description) {
                return null;
              }
              parts.push(res.data.description);
            }
            return parts.join('');
          }
        }
        return data.description;
      }
    } catch (e) {
      console.warn('[Supabase Doc Row Download Error]:', e);
    }
  }

  return null;
}

export async function deleteDocumentPayloadFromSupabase(doc: ProjectDocument): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  if (doc.storageType === 'supabase_storage' && doc.storagePath) {
    try {
      await client.storage.from(DOCUMENT_BUCKET).remove([doc.storagePath]);
    } catch (e) {}
  }

  const fileRowId = doc.storagePath && doc.storagePath.startsWith('__DOC_') ? doc.storagePath : `__DOC_FILE_${doc.id}`;
  try {
    const { data } = await client.from('cables').select('description').eq('id', fileRowId).maybeSingle();
    if (data?.description?.startsWith(DOC_CHUNK_PREFIX)) {
      const totalChunks = parseInt(data.description.slice(DOC_CHUNK_PREFIX.length), 10);
      if (!isNaN(totalChunks) && totalChunks > 0) {
        const chunkIds = Array.from({ length: totalChunks }, (_, i) => `__DOC_CHUNK_${doc.id}_${i}`);
        await client.from('cables').delete().in('id', chunkIds);
      }
    }
    await client.from('cables').delete().eq('id', fileRowId);
  } catch (e) {}
}

export const OTHER_MATERIALS_STOCK_RECORD_ID = '__SYSTEM_OTHER_MATERIALS_STOCK__';

export async function fetchOtherMaterialsStockFromSupabase(): Promise<OtherMaterialStockItem[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', OTHER_MATERIALS_STOCK_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as OtherMaterialStockItem[];
  } catch (e) {
    console.warn('[Supabase Other Materials Stock Fetch Error]:', e);
    return null;
  }
}

export async function saveOtherMaterialsStockToSupabase(items: OtherMaterialStockItem[]): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: OTHER_MATERIALS_STOCK_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Inventory Management',
      sr_no: '0',
      cable_tag: '__OTHER_MATERIALS_STOCK__',
      description: JSON.stringify(items),
      notes: 'Other materials stock inventory amounts',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Other Materials Stock Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Other Materials Stock Save Exception]:', e?.message || e);
    return false;
  }
}

export const ACCESS_CONFIG_RECORD_ID = '__SYSTEM_ACCESS_CONFIG__';

export async function fetchAccessConfigFromSupabase(): Promise<AccessConfig | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cables')
      .select('description')
      .eq('id', ACCESS_CONFIG_RECORD_ID)
      .maybeSingle();

    if (error || !data || !data.description) return null;
    return JSON.parse(data.description) as AccessConfig;
  } catch (e) {
    console.warn('[Supabase Access Config Fetch Error]:', e);
    return null;
  }
}

export async function saveAccessConfigToSupabase(config: AccessConfig): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const row = {
      id: ACCESS_CONFIG_RECORD_ID,
      schedule_type: 'System Meta',
      section: 'Security Access',
      sr_no: '0',
      cable_tag: '__ACCESS_CONFIG__',
      description: JSON.stringify(config),
      notes: 'Dashboard entry login code and Cloudflare Turnstile configuration',
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('cables').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error('[Supabase Access Config Save Error]:', error.message);
      return false;
    }
    return true;
  } catch (e: any) {
    console.error('[Supabase Access Config Save Exception]:', e?.message || e);
    return false;
  }
}
