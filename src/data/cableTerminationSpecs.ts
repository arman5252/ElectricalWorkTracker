export type TerminationCabinet = 'GCC' | 'EMCC' | 'CMCC' | 'BCC' | 'UCC';

export interface TerminationCore {
  core: string;
  fromLocation: string;
  fromTerminal: string;
  toTerminal: string;
  toLocation: string;
  functionText: string;
  status?: string;
  remarks?: string;
}

export interface CableTerminationSpec {
  id: string;
  cabinet: TerminationCabinet;
  page: number;
  cableTag: string;
  conductors: string;
  crossSection: string;
  cableType: string;
  functionText: string;
  cores: TerminationCore[];
}

export const TERMINATION_DOC_META = {
  drawingNo: '1170-41-018',
  engineNoType: '17377-79; B35:40V20AG2',
  projectNo: '1170 / 112048886',
  projectDescription: '27MW NATURAL GAS BASED POWER PLANT, MAGNUM STEEL LTD., BANGLADESH',
  revision: 'Rev. 2 (22.11.24) - As Built (FAT)',
  tagRules: [
    "CABLE No. -B*W112A SHALL BE READ AS '-B1W112A' FOR GCC1 & '-B2W112A' FOR GCC2.",
    "CABLE No. -G*W01 SHALL BE READ AS '-G1W01' FOR GCC1 & '-G2W01' FOR GCC2.",
    "CABLE No. -EMPC*W01 SHALL BE READ AS '-EMPC1W01' FOR EMCC 1 & '-EMPC2W01' FOR EMCC 2.",
    "CABLE No. -CMPC*W01 SHALL BE READ AS '-CMPC1W01' FOR CMCC 1.",
    "CABLE No. -U*W01 SHALL BE READ AS '-U1W01' FOR UCC1."
  ]
};

export const GCC_TERMINATION_SPECS: CableTerminationSpec[] = [
  {
    id: 'GCC-4', cabinet: 'GCC', page: 4, cableTag: '-B*W112A-1', conductors: '6C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'MCB CLOSE, RAMP UP & DOWN TO ECC ( DROOP )',
    cores: [
      { core: '1', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X39:14B', toTerminal: '-XD8:61', toLocation: '=G1+GCC1', functionText: 'GRID CB CLOSE STATUS TO ECC' },
      { core: '2', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X39:14A', toTerminal: '-XD8:62', toLocation: '=G1+GCC1', functionText: 'GRID CB CLOSE STATUS TO ECC' },
      { core: '3', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X39:15B', toTerminal: '-XD8:63', toLocation: '=G1+GCC1', functionText: 'RAMP UP ( DROOP ) TO ECC' },
      { core: '4', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X39:15A', toTerminal: '-XD8:64', toLocation: '=G1+GCC1', functionText: 'RAMP UP ( DROOP ) TO ECC' },
      { core: '5', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X39:16B', toTerminal: '-XD8:65', toLocation: '=G1+GCC1', functionText: 'RAMP DOWN ( DROOP ) TO ECC' },
      { core: '6', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X39:16A', toTerminal: '-XD8:66', toLocation: '=G1+GCC1', functionText: 'RAMP DOWN ( DROOP ) TO ECC' }
    ]
  },
  {
    id: 'GCC-5', cabinet: 'GCC', page: 5, cableTag: '-B*W112A-2', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'RPM METER, 0 - 1000 RPM, 4 - 20mA SIGNAL FROM ECC',
    cores: [
      { core: '1', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X37:5A', toTerminal: '-XD8:67', toLocation: '=G1+GCC1', functionText: 'RPM SIGNAL FROM ECC' },
      { core: '2', fromLocation: '=G1+ECC', fromTerminal: '+ECC-X37:5B', toTerminal: '-XD8:68', toLocation: '=G1+GCC1', functionText: 'RPM SIGNAL FROM ECC' },
      { core: 'SH', fromLocation: '=G1+ECC', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+GCC1', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-6', cabinet: 'GCC', page: 6, cableTag: '-B*W112B', conductors: '2P x 2C x', crossSection: '0.75 mm²', cableType: 'TW-SH',
    functionText: 'LOAD SIGNAL, 0 - 115%, 4 - 20mA SIGNAL TO IPC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:41', toTerminal: '+ECC-X37:4A', toLocation: '=G1+ECC', functionText: 'KW LOAD SIGNAL 4-20 MA , 0-115% ( +Ve )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:42', toTerminal: '+ECC-X37:4B', toLocation: '=G1+ECC', functionText: 'KW LOAD SIGNAL 4-20 MA , 0-115% ( -Ve )' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+ECC', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-7', cabinet: 'GCC', page: 7, cableTag: '-B*W112C-1', conductors: '12C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'GEN CB CLOSE STATUS TO ECC & START EXCITATION, NORMAL STOP CB OUT FROM ECC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:69', toTerminal: '+ECC-X39:12B', toLocation: '=G1+ECC', functionText: 'GEN CB CLOSE STATUS' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:70', toTerminal: '+ECC-X39:12A', toLocation: '=G1+ECC', functionText: 'GEN CB CLOSE STATUS' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:31', toTerminal: '+ECC-ER60H.K1:14', toLocation: '=G1+ECC', functionText: 'START EXCITATION TO EASYGEN RELAY' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:32', toTerminal: '+ECC-ER60H.K1:11', toLocation: '=G1+ECC', functionText: 'START EXCITATION TO EASYGEN RELAY' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:35', toTerminal: '+ECC-K158:14', toLocation: '=G1+ECC', functionText: 'NORMAL STOP GCB OUT TO REG615 RELAY' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:36', toTerminal: '+ECC-K158:11', toLocation: '=G1+ECC', functionText: 'NORMAL STOP GCB OUT TO REG615 RELAY' }
    ]
  },
  {
    id: 'GCC-8', cabinet: 'GCC', page: 8, cableTag: '-B*W112C-2', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'FORWARD SYNC. FREQUENCY RAISE / LOWER ( -5 TO 5 V )',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:3', toTerminal: '+ECC-X38:5B', toLocation: '=G1+ECC', functionText: 'FWD SYNC. FREQ. RAISE/LOWER (-5 TO 5V) (+Ve)' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:4', toTerminal: '+ECC-X38:5A', toLocation: '=G1+ECC', functionText: 'FWD SYNC. FREQ. RAISE/LOWER (-5 TO 5V) (-Ve)' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:5', toTerminal: '+ECC-X38:6B', toLocation: '=G1+ECC', functionText: 'REV. SYNC. FREQ. RAISE/LOWER (-5 TO 5V) (+Ve)' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:6', toTerminal: '+ECC-X38:6A', toLocation: '=G1+ECC', functionText: 'REV. SYNC. FREQ. RAISE/LOWER (-5 TO 5V) (-Ve)' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+ECC', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-9', cabinet: 'GCC', page: 9, cableTag: '-B*W113A-1', conductors: '12C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'UNLOAD, ENGINE START & STOP, START INTERLOCK, SHUTDOWN TO ECC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:45', toTerminal: '+ECC-X39:3B', toLocation: '=G1+ECC', functionText: 'UNLOAD (CLOSED FOR UNLOAD & OPEN FOR RAMP UP SIGNAL)' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:46', toTerminal: '+ECC-X39:3A', toLocation: '=G1+ECC', functionText: 'UNLOAD (CLOSED FOR UNLOAD & OPEN FOR RAMP UP SIGNAL)' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:47', toTerminal: '+ECC-X39:4B', toLocation: '=G1+ECC', functionText: 'ENGINE START 2 SEC. PULSE' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:48', toTerminal: '+ECC-X39:4A', toLocation: '=G1+ECC', functionText: 'ENGINE START 2 SEC. PULSE' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:49', toTerminal: '+ECC-X39:5B', toLocation: '=G1+ECC', functionText: 'ENGINE STOP 2 SEC. PULSE' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:50', toTerminal: '+ECC-X39:5A', toLocation: '=G1+ECC', functionText: 'ENGINE STOP 2 SEC. PULSE' },
      { core: '7', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:51', toTerminal: '+ECC-X39:6B', toLocation: '=G1+ECC', functionText: 'START INTERLOCK' },
      { core: '8', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:52', toTerminal: '+ECC-X39:6A', toLocation: '=G1+ECC', functionText: 'START INTERLOCK' },
      { core: '9', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:53', toTerminal: '+ECC-X39:7B', toLocation: '=G1+ECC', functionText: 'SHUTDOWN ENGINE COMMAND' },
      { core: '10', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:54', toTerminal: '+ECC-X39:7A', toLocation: '=G1+ECC', functionText: 'SHUTDOWN ENGINE COMMAND' }
    ]
  },
  {
    id: 'GCC-10', cabinet: 'GCC', page: 10, cableTag: '-B*W113A-2', conductors: '12C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'EMERGENCY STOP, FAULT RESET & ISO DROOP SELECTION, LOAD TRIP TO ECC & GAS ENGINE FAULT FROM ECC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:55', toTerminal: '+ECC-X35:9B', toLocation: '=G1+ECC', functionText: 'EMERGENCY STOP' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:56', toTerminal: '+ECC-X35:9A', toLocation: '=G1+ECC', functionText: 'EMERGENCY STOP' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:57', toTerminal: '+ECC-X105:4B', toLocation: '=G1+ECC', functionText: 'FAULT / RESET SIGNAL' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:58', toTerminal: '+ECC-X105:4A', toLocation: '=G1+ECC', functionText: 'FAULT / RESET SIGNAL' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:59', toTerminal: '+ECC-X39:2B', toLocation: '=G1+ECC', functionText: 'ISO / DROOP SELECTION' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:60', toTerminal: '+ECC-X39:2A', toLocation: '=G1+ECC', functionText: 'ISO / DROOP SELECTION' },
      { core: '7', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:33', toTerminal: '+ECC-K156:14', toLocation: '=G1+ECC', functionText: 'GAS ENGINE FAULT FROM ECC' },
      { core: '8', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:34', toTerminal: '+ECC-K156:11', toLocation: '=G1+ECC', functionText: 'GAS ENGINE FAULT FROM ECC' },
      { core: '9', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:71', toTerminal: '+ECC-X39:8B', toLocation: '=G1+ECC', functionText: 'LOAD TRIP SIGNAL' },
      { core: '10', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:72', toTerminal: '+ECC-X39:8A', toLocation: '=G1+ECC', functionText: 'LOAD TRIP SIGNAL' }
    ]
  },
  {
    id: 'GCC-11', cabinet: 'GCC', page: 11, cableTag: '-B*W113A-3', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'NOX CONTROL REQUEST TO ECC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:165', toTerminal: '+ECC-X39:11A', toLocation: '=G1+ECC', functionText: 'NOX CONFIGURATION SWITCH' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:166', toTerminal: '+ECC-X39:11B', toLocation: '=G1+ECC', functionText: 'NOX CONFIGURATION SWITCH' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+ECC', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-12', cabinet: 'GCC', page: 12, cableTag: '-B*W113B', conductors: '2P x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'ACTIVE KW SETTING TO IPC 4-20mA ( 0-115% )',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:1', toTerminal: '+ECC-X37:1A', toLocation: '=G1+ECC', functionText: 'ACTIVE KW SETTING TO IPC 4-20mA (0-100%), +VE' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:2', toTerminal: '+ECC-X37:1B', toLocation: '=G1+ECC', functionText: 'ACTIVE KW SETTING TO IPC 4-20mA (0-100%), -VE' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+ECC', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-13', cabinet: 'GCC', page: 13, cableTag: '-B*W113D-1', conductors: '12C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'NORMAL STOP, DERATING 30% , 15%, & START BLOCK, SHUTDWON & LOAD TRIP FROM ECC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:21', toTerminal: '+ECC-K118:14', toLocation: '=G1+ECC', functionText: 'NORMAL STOP SIGNAL TO PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:22', toTerminal: '+ECC-K118:11', toLocation: '=G1+ECC', functionText: 'NORMAL STOP SIGNAL TO PLC' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:23', toTerminal: '+ECC-K119:14', toLocation: '=G1+ECC', functionText: 'ENGINE 30% DERATING SIGNAL TO PLC' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:24', toTerminal: '+ECC-K119:11', toLocation: '=G1+ECC', functionText: 'ENGINE 30% DERATING SIGNAL TO PLC' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:25', toTerminal: '+ECC-K120:14', toLocation: '=G1+ECC', functionText: 'ENGINE 15% DERATING SIGNAL TO PLC' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:26', toTerminal: '+ECC-K120:11', toLocation: '=G1+ECC', functionText: 'ENGINE 15% DERATING SIGNAL TO PLC' },
      { core: '7', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:27', toTerminal: '+ECC-K121:14', toLocation: '=G1+ECC', functionText: 'START BLOCK / INTERLOCK SIGNAL TO PLC' },
      { core: '8', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:28', toTerminal: '+ECC-K121:11', toLocation: '=G1+ECC', functionText: 'START BLOCK / INTERLOCK SIGNAL TO PLC' },
      { core: '9', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:37', toTerminal: '+ECC-K116:14', toLocation: '=G1+ECC', functionText: 'SHUTDOWN SIGNAL TO REG615 RELAY' },
      { core: '10', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:38', toTerminal: '+ECC-K116:11', toLocation: '=G1+ECC', functionText: 'SHUTDOWN SIGNAL TO REG615 RELAY' },
      { core: '11', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:39', toTerminal: '+ECC-K117:14', toLocation: '=G1+ECC', functionText: 'LOAD TRIP SIGNAL TO REG615 RELAY' },
      { core: '12', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:40', toTerminal: '+ECC-K117:11', toLocation: '=G1+ECC', functionText: 'LOAD TRIP SIGNAL TO REG615 RELAY' }
    ]
  },
  {
    id: 'GCC-14', cabinet: 'GCC', page: 14, cableTag: '-B*W113D-2', conductors: '12C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'LOCAL / REMOTE, ENGINE RUNNING, FROM ECC',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:15', toTerminal: '+ECC-K122:14', toLocation: '=G1+ECC', functionText: 'ENGINE CONTROL STATUS LOC./REM. TO PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:16', toTerminal: '+ECC-K122:11', toLocation: '=G1+ECC', functionText: 'ENGINE CONTROL STATUS LOC./REM. TO PLC' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:17', toTerminal: '+ECC-K123:14', toLocation: '=G1+ECC', functionText: 'ENGINE RUNNING INDICATION SIGNAL TO PLC' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:18', toTerminal: '+ECC-K123:11', toLocation: '=G1+ECC', functionText: 'ENGINE RUNNING INDICATION SIGNAL TO PLC' }
    ]
  },
  {
    id: 'GCC-15', cabinet: 'GCC', page: 15, cableTag: '-G*W01', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GENERATOR CURRENT MEASURING, 750/1A, CORE 1, 20VA CL0.5 FROM GEN JUNCTION BOX',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:55', toTerminal: '+GENJB-CT1:20', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 MEASURING CT FROM GEN JB L1' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:56', toTerminal: '+GENJB-CT2:26', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 MEASURING CT FROM GEN JB L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:57', toTerminal: '+GENJB-CT3:32', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 MEASURING CT FROM GEN JB L3' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:58', toTerminal: '+GENJB-CT3:33', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 MEASURING CT FROM GEN JB N' }
    ]
  },
  {
    id: 'GCC-16', cabinet: 'GCC', page: 16, cableTag: '-G*W02', conductors: '2P x 2C x', crossSection: '2.5 mm²', cableType: 'TW-SH',
    functionText: 'INPUT POWER TO AVR FROM GEN. JUNCTION BOX',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:48', toTerminal: '+GENJB-P:3', toLocation: '=G1+GENJB', functionText: 'INPUT POWER TO AVR L3' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:49', toTerminal: '+GENJB-P:2', toLocation: '=G1+GENJB', functionText: 'INPUT POWER TO AVR L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:50', toTerminal: '+GENJB-P:1', toLocation: '=G1+GENJB', functionText: 'INPUT POWER TO AVR L1' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+GENJB', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-17', cabinet: 'GCC', page: 17, cableTag: '-G*W03', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GENERATOR DROOP, CT750/1A, 5 VA, CL 0.5 FROM GEN. JUNCTION BOX',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:41', toTerminal: '+GENJB-TA:C-', toLocation: '=G1+GENJB', functionText: 'DROOP CT TO AVR S2' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:42', toTerminal: '+GENJB-TA:C+', toLocation: '=G1+GENJB', functionText: 'DROOP CT TO AVR S1' }
    ]
  },
  {
    id: 'GCC-18', cabinet: 'GCC', page: 18, cableTag: '-G*W04', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'AVR EXCITATION CURRENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:54', toTerminal: '+GENJB-IE:-', toLocation: '=G1+GENJB', functionText: 'EXCITATION CURRENT ( -Ve )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:56', toTerminal: '+GENJB-IE:+', toLocation: '=G1+GENJB', functionText: 'EXCITATION CURRENT ( +Ve )' }
    ]
  },
  {
    id: 'GCC-19', cabinet: 'GCC', page: 19, cableTag: '-G*W05', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GENERATOR JUNCTION BOX PT MCB TRIP STATUS',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:77', toTerminal: '+GENJB-T1:11', toLocation: '=G1+GENJB', functionText: 'GENERATOR JUNCTION BOX PT MCB TRIP STATUS' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:78', toTerminal: '+GENJB-T1:12', toLocation: '=G1+GENJB', functionText: 'GENERATOR JUNCTION BOX PT MCB TRIP STATUS' }
    ]
  },
  {
    id: 'GCC-20', cabinet: 'GCC', page: 20, cableTag: '-G*W06', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'PROTECTION CT FOR DIFFERENTIAL RELAY FROM GENERATOR JUNCTION BOX, 750/1A CL. 5P10 20VA, CORE 2, PROTECTION',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:19', toTerminal: '+GENJB-CT:22', toLocation: '=G1+GENJB', functionText: "FOR GEN. PROTECTION RELAY 'L1'" },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:20', toTerminal: '+GENJB-CT:28', toLocation: '=G1+GENJB', functionText: "FOR GEN. PROTECTION RELAY 'L2'" },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:21', toTerminal: '+GENJB-CT:34', toLocation: '=G1+GENJB', functionText: "FOR GEN. PROTECTION RELAY 'L3'" },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:22', toTerminal: '+GENJB-CT:35', toLocation: '=G1+GENJB', functionText: "FOR GEN. PROTECTION RELAY 'N'" }
    ]
  },
  {
    id: 'GCC-21', cabinet: 'GCC', page: 21, cableTag: '-G*W07', conductors: '2P x 2C x', crossSection: '2.5 mm²', cableType: 'TW-SH',
    functionText: 'VOLTAGE FEEDBACK TO AVR FROM GEN. JUNCTION BOX',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:45', toTerminal: '+GENJB-ML:3', toLocation: '=G1+GENJB', functionText: 'VOLTAGE FEEDBACK SIGNAL TO AVR L3' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:46', toTerminal: '+GENJB-ML:2', toLocation: '=G1+GENJB', functionText: 'VOLTAGE FEEDBACK SIGNAL TO AVR L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:47', toTerminal: '+GENJB-ML:1', toLocation: '=G1+GENJB', functionText: 'VOLTAGE FEEDBACK SIGNAL TO AVR L1' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+GENJB', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-22', cabinet: 'GCC', page: 22, cableTag: '-G*W08', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GENERATOR PROTECTION CT TO AUTO SYNCHRONIZER, 750/1A CL. 5P10 20VA, CORE 3',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:1', toTerminal: '+GENJB-CT:24', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 PROTECTION CT FROM GEN JB L1' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:2', toTerminal: '+GENJB-CT:30', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 PROTECTION CT FROM GEN JB L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:3', toTerminal: '+GENJB-CT:36', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 PROTECTION CT FROM GEN JB L3' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:4', toTerminal: '+GENJB-CT:37', toLocation: '=G1+GENJB', functionText: '750/1A, CORE 1 PROTECTION CT FROM GEN JB N' }
    ]
  },
  {
    id: 'GCC-23', cabinet: 'GCC', page: 23, cableTag: '-G*W09', conductors: '2P X 2C X', crossSection: '2.5 mm²', cableType: 'TW-SH',
    functionText: 'BUS PT SUPPLY FROM BUS PT PANEL',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:7', toTerminal: '+BPT11KV-T1:1', toLocation: '=G1+BPT11KV', functionText: 'BUS PT 11KV/110V L1' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:8', toTerminal: '+BPT11KV-T1:2', toLocation: '=G1+BPT11KV', functionText: 'BUS PT 11KV/110V L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:9', toTerminal: '+BPT11KV-T1:3', toLocation: '=G1+BPT11KV', functionText: 'BUS PT 11KV/110V L3' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:10', toTerminal: '+BPT11KV-T1:4', toLocation: '=G1+BPT11KV', functionText: 'BUS PT 11KV/110V N' }
    ]
  },
  {
    id: 'GCC-24', cabinet: 'GCC', page: 24, cableTag: '-G*W10', conductors: '2C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'EXPLOSION RELIEF VALVE OPERATED SIGNAL FROM EXHAUST DUCT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:79', toTerminal: '+ENGINE-T1:1', toLocation: '=G1+ENGINE', functionText: 'TRIP FROM EXPLOSION RELIEF VALVE' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:80', toTerminal: '+ENGINE-T1:2', toLocation: '=G1+ENGINE', functionText: 'TRIP FROM EXPLOSION RELIEF VALVE' }
    ]
  },
  {
    id: 'GCC-25', cabinet: 'GCC', page: 25, cableTag: '-G*W11', conductors: '6C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GEN CB OPEN & CLOSE COMMAND, & NO VOLT COIL TRIP COMMAND TO GEN. I/C PANEL',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:13', toTerminal: '+GENCB-T1:20', toLocation: '=G1+GENCB', functionText: 'GRID CB CLOSING SIGNAL ( POTENTIAL FREE )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:14', toTerminal: '+GENCB-T1:21', toLocation: '=G1+GENCB', functionText: 'GRID CB CLOSING SIGNAL ( POTENTIAL FREE )' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:15', toTerminal: '+GENCB-T1:22', toLocation: '=G1+GENCB', functionText: 'GRID CB OPEN SIGNAL ( POTENTIAL FREE )' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:16', toTerminal: '+GENCB-T1:23', toLocation: '=G1+GENCB', functionText: 'GRID CB OPEN SIGNAL ( POTENTIAL FREE )' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:17', toTerminal: '+GENCB-T1:24', toLocation: '=G1+GENCB', functionText: 'GRID CB NO VOLT SIGNAL ( POTENTIAL FREE )' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:18', toTerminal: '+GENCB-T1:25', toLocation: '=G1+GENCB', functionText: 'GRID CB NO VOLT SIGNAL ( POTENTIAL FREE )' }
    ]
  },
  {
    id: 'GCC-26', cabinet: 'GCC', page: 26, cableTag: '-G*W12', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'PROTECTION CT FOR DIFFERENTIAL RELAY FROM GEN I/C PANEL',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:41', toTerminal: '+GENCB-T1:9', toLocation: '=G1+GENCB', functionText: 'PROT. CT DIFF. RELAY ( GEN I/C PANEL L1 750/1A )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:42', toTerminal: '+GENCB-T1:10', toLocation: '=G1+GENCB', functionText: 'PROT. CT DIFF. RELAY ( GEN I/C PANEL L2 750/1A )' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:43', toTerminal: '+GENCB-T1:11', toLocation: '=G1+GENCB', functionText: 'PROT. CT DIFF. RELAY ( GEN I/C PANEL L3 750/1A )' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:44', toTerminal: '+GENCB-T1:12', toLocation: '=G1+GENCB', functionText: 'PROT. CT DIFF. RELAY ( GEN I/C PANEL N 750/1A )' }
    ]
  },
  {
    id: 'GCC-27', cabinet: 'GCC', page: 27, cableTag: '-G*W13', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GEN CB OPEN & CLOSE STATUS FROM GEN. I/C PANEL',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:9', toTerminal: '+GENCB-T1:13', toLocation: '=G1+GENCB', functionText: 'GEN. CB STATUS ( COMMON )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:10', toTerminal: '+GENCB-T1:14', toLocation: '=G1+GENCB', functionText: 'GEN. CB OPEN STATUS' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:11', toTerminal: '+GENCB-T1:15', toLocation: '=G1+GENCB', functionText: 'GEN CB STATUS ( COMMON )' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:12', toTerminal: '+GENCB-T1:16', toLocation: '=G1+GENCB', functionText: 'GEN CB CLOSE STATUS' }
    ]
  },
  {
    id: 'GCC-28', cabinet: 'GCC', page: 28, cableTag: '-G*W14', conductors: '2P X 2C X', crossSection: '2.5 mm²', cableType: 'TW-SH',
    functionText: '11kV LINE PT SUPPLY FROM GEN. CB',
    cores: [
      { core: '1', fromLocation: '=G1+GENCB', fromTerminal: '+GENCB-T1:13', toTerminal: '-XD7:3', toLocation: '=G1+GCC1', functionText: "FROM MV SWITCHGEAR GEN. LINE PT 11KV/110V 'L1'" },
      { core: '2', fromLocation: '=G1+GENCB', fromTerminal: '+GENCB-T1:14', toTerminal: '-XD7:4', toLocation: '=G1+GCC1', functionText: "FROM MV SWITCHGEAR GEN. LINE PT 11KV/110V 'L2'" },
      { core: '3', fromLocation: '=G1+GENCB', fromTerminal: '+GENCB-T1:15', toTerminal: '-XD7:5', toLocation: '=G1+GCC1', functionText: "FROM MV SWITCHGEAR GEN. LINE PT 11KV/110V 'L3'" },
      { core: '4', fromLocation: '=G1+GENCB', fromTerminal: '+GENCB-T1:16', toTerminal: '-XD7:6', toLocation: '=G1+GCC1', functionText: "FROM MV SWITCHGEAR GEN. LINE PT 11KV/110V 'N'" }
    ]
  },
  {
    id: 'GCC-29', cabinet: 'GCC', page: 29, cableTag: '-G*W15', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'GEN CB SERVICE POSITION, PT MCB TRIP, EARTH SWITCH OPERATED, MASTER TRIP RELAY STATUS FORM GEN. I/C PANEL',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:1', toTerminal: '+GENCB-T1:1', toLocation: '=G1+GENCB', functionText: 'GEN CB SERVICE POSITION' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:2', toTerminal: '+GENCB-T1:2', toLocation: '=G1+GENCB', functionText: 'GEN CB SERVICE POSITION' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:3', toTerminal: '+GENCB-T1:3', toLocation: '=G1+GENCB', functionText: 'PT MCB TRIP' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:4', toTerminal: '+GENCB-T1:4', toLocation: '=G1+GENCB', functionText: 'PT MCB TRIP' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:5', toTerminal: '+GENCB-T1:5', toLocation: '=G1+GENCB', functionText: 'GEN CB EARTH SWITCH OPERATED' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:6', toTerminal: '+GENCB-T1:6', toLocation: '=G1+GENCB', functionText: 'GEN CB EARTH SWITCH OPERATED' },
      { core: '7', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:7', toTerminal: '+GENCB-T1:7', toLocation: '=G1+GENCB', functionText: 'MASTER TRIP RELAY FROM GENCB' },
      { core: '8', fromLocation: '=G1+GCC1', fromTerminal: '-XD9:8', toTerminal: '+GENCB-T1:8', toLocation: '=G1+GENCB', functionText: 'MASTER TRIP RELAY FROM GENCB' }
    ]
  },
  {
    id: 'GCC-30', cabinet: 'GCC', page: 30, cableTag: '-G*W16', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'GRID CB FAILURE TRIP GEN CB FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:9', toTerminal: '+CLIENT-T1:9', toLocation: '=G1+CLIENT', functionText: 'GRID CB FAILURE TRIP ALL GCB FEEDBACK TO PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:10', toTerminal: '+CLIENT-T1:10', toLocation: '=G1+CLIENT', functionText: 'GRID CB FAILURE TRIP ALL GCB FEEDBACK TO PLC' }
    ]
  },
  {
    id: 'GCC-31', cabinet: 'GCC', page: 31, cableTag: '-G*W17', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'ENGINE START, STOP, UNLOAD & START AUX. SYSTEM FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:13', toTerminal: '+CLIENT-T1:13', toLocation: '=G1+CLIENT', functionText: 'ENGINE START SIGNAL TO PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:14', toTerminal: '+CLIENT-T1:14', toLocation: '=G1+CLIENT', functionText: 'ENGINE START SIGNAL TO PLC' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:15', toTerminal: '+CLIENT-T1:15', toLocation: '=G1+CLIENT', functionText: 'ENGINE STOP SIGNAL TO PLC' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:16', toTerminal: '+CLIENT-T1:16', toLocation: '=G1+CLIENT', functionText: 'ENGINE STOP SIGNAL TO PLC' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:17', toTerminal: '+CLIENT-T1:17', toLocation: '=G1+CLIENT', functionText: 'ENGINE UNLOAD SIGNAL TO PLC' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:18', toTerminal: '+CLIENT-T1:18', toLocation: '=G1+CLIENT', functionText: 'ENGINE UNLOAD SIGNAL TO PLC' },
      { core: '7', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:19', toTerminal: '+CLIENT-T1:19', toLocation: '=G1+CLIENT', functionText: 'START AUX. SYSTEM SIGNAL TO PLC' },
      { core: '8', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:20', toTerminal: '+CLIENT-T1:20', toLocation: '=G1+CLIENT', functionText: 'START AUX. SYSTEM SIGNAL TO PLC' }
    ]
  },
  {
    id: 'GCC-32', cabinet: 'GCC', page: 32, cableTag: '-G*W18', conductors: '6C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'EMERGENCY STOP & START INTERLOCK FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:21', toTerminal: '+CLIENT-T1:21', toLocation: '=G1+CLIENT', functionText: 'EMERGENCY STOP SIGNAL TO PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:22', toTerminal: '+CLIENT-T1:22', toLocation: '=G1+CLIENT', functionText: 'EMERGENCY STOP SIGNAL TO PLC' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:23', toTerminal: '+CLIENT-T1:23', toLocation: '=G1+CLIENT', functionText: 'START INTERLOCK SIGNAL TO PLC' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:24', toTerminal: '+CLIENT-T1:24', toLocation: '=G1+CLIENT', functionText: 'START INTERLOCK SIGNAL TO PLC' }
    ]
  },
  {
    id: 'GCC-33', cabinet: 'GCC', page: 33, cableTag: '-G*W19', conductors: '6C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'LOAD TRIP, SHUTDOWN FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:25', toTerminal: '+CLIENT-T1:25', toLocation: '=G1+CLIENT', functionText: 'LOAD TRIP SIGNAL TO PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:26', toTerminal: '+CLIENT-T1:26', toLocation: '=G1+CLIENT', functionText: 'LOAD TRIP SIGNAL TO PLC' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:27', toTerminal: '+CLIENT-T1:27', toLocation: '=G1+CLIENT', functionText: 'SHUTDOWN SIGNAL TO PLC' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:28', toTerminal: '+CLIENT-T1:28', toLocation: '=G1+CLIENT', functionText: 'SHUTDOWN SIGNAL TO PLC' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:29', toTerminal: '+CLIENT-T1:29', toLocation: '=G1+CLIENT', functionText: 'SPARE' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:30', toTerminal: '+CLIENT-T1:30', toLocation: '=G1+CLIENT', functionText: 'SPARE' }
    ]
  },
  {
    id: 'GCC-34', cabinet: 'GCC', page: 34, cableTag: '-G*W20', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'GEN CB CLOSE & ENGINE RUNNING TO CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:91', toTerminal: '+CLIENT-T1:33', toLocation: '=G1+CLIENT', functionText: 'GEN CB CLOSE STATUS' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:92', toTerminal: '+CLIENT-T1:34', toLocation: '=G1+CLIENT', functionText: 'GEN CB CLOSE STATUS' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:93', toTerminal: '+CLIENT-T1:35', toLocation: '=G1+CLIENT', functionText: 'ENGINE RUNNING INDICATION' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:94', toTerminal: '+CLIENT-T1:36', toLocation: '=G1+CLIENT', functionText: 'ENGINE RUNNING INDICATION' }
    ]
  },
  {
    id: 'GCC-35', cabinet: 'GCC', page: 35, cableTag: '-G*W21', conductors: '12C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'TRIP GRID CB (GCB FAIL TO TRIP), 100%, 50% LOAD, NO LOAD & TRIP GEN CB TO CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:95', toTerminal: '+CLIENT-T1:37', toLocation: '=G1+CLIENT', functionText: 'TRIP GRID CB IF GCB FAIL TO TRIP' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:96', toTerminal: '+CLIENT-T1:38', toLocation: '=G1+CLIENT', functionText: 'TRIP GRID CB GCB FAIL TO TRIP' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:97', toTerminal: '+CLIENT-T1:39', toLocation: '=G1+CLIENT', functionText: '100% LOAD SIGNAL' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:98', toTerminal: '+CLIENT-T1:40', toLocation: '=G1+CLIENT', functionText: '100% LOAD SIGNAL' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:99', toTerminal: '+CLIENT-T1:41', toLocation: '=G1+CLIENT', functionText: '50% LOAD SIGNAL' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:100', toTerminal: '+CLIENT-T1:42', toLocation: '=G1+CLIENT', functionText: '50% LOAD SIGNAL' },
      { core: '7', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:101', toTerminal: '+CLIENT-T1:43', toLocation: '=G1+CLIENT', functionText: 'NO LOAD SIGNAL' },
      { core: '8', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:102', toTerminal: '+CLIENT-T1:44', toLocation: '=G1+CLIENT', functionText: 'NO LOAD SIGNAL' },
      { core: '9', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:103', toTerminal: '+CLIENT-T1:45', toLocation: '=G1+CLIENT', functionText: 'TRIP CMD TO GEN CB(IF GRID CB FAIL TO TRIP)' },
      { core: '10', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:104', toTerminal: '+CLIENT-T1:46', toLocation: '=G1+CLIENT', functionText: 'TRIP CMD TO GEN CB(IF GRID CB FAIL TO TRIP)' }
    ]
  },
  {
    id: 'GCC-36', cabinet: 'GCC', page: 36, cableTag: '-G*W22', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'FAULT RESET SIGNAL FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:105', toTerminal: '+CLIENT-T1:47', toLocation: '=G1+CLIENT', functionText: 'FAULT RESET' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:106', toTerminal: '+CLIENT-T1:48', toLocation: '=G1+CLIENT', functionText: 'FAULT RESET' }
    ]
  },
  {
    id: 'GCC-37', cabinet: 'GCC', page: 37, cableTag: '-G*W23', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'ACTIVE KW SETTING FROM CLIENT 4-20mA ( 0-115% )',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:1', toTerminal: '+CLIENT-T1:1', toLocation: '=G1+CLIENT', functionText: 'ACTIVE KW SETTING TO PLC 4-20mA (0-115%),+VE' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:2', toTerminal: '+CLIENT-T1:2', toLocation: '=G1+CLIENT', functionText: 'ACTIVE KW SETTING TO PLC 4-20mA (0-115%),-VE' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:3', toTerminal: '+CLIENT-T1:3', toLocation: '=G1+CLIENT', functionText: 'SPARE' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:4', toTerminal: '+CLIENT-T1:4', toLocation: '=G1+CLIENT', functionText: 'SPARE' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+CLIENT', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-38', cabinet: 'GCC', page: 38, cableTag: '-G*W24', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'PF SET POINT FROM CLIENT ( 0-10V )',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:5', toTerminal: '+CLIENT-T1:5', toLocation: '=G1+CLIENT', functionText: 'PF SET POINT TO PLC ( 0-10V ), +VE' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:6', toTerminal: '+CLIENT-T1:6', toLocation: '=G1+CLIENT', functionText: 'PF SET POINT TO PLC ( 0-10V ), -VE' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:7', toTerminal: '+CLIENT-T1:7', toLocation: '=G1+CLIENT', functionText: 'SPARE' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:8', toTerminal: '+CLIENT-T1:8', toLocation: '=G1+CLIENT', functionText: 'SPARE' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+CLIENT', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-39', cabinet: 'GCC', page: 39, cableTag: '-G*W25', conductors: '2P X 2C', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'GAS TEMPRATURE',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:135', toTerminal: '+GPL-RP1:1', toLocation: '=G1+GPL', functionText: 'RTD POWER SUPPLY ( + )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:137', toTerminal: '+GPL-RS1:1', toLocation: '=G1+GPL', functionText: 'SENSOR 1 RTD ( - )' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:138', toTerminal: '+GPL-RP1:2', toLocation: '=G1+GPL', functionText: 'RTD POWER SUPPLY ( - )' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+GPL', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-40', cabinet: 'GCC', page: 40, cableTag: '-G*W26', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'GAS PRESSURE TRAMSMITTER',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:139', toTerminal: '+GPL-PS1:1', toLocation: '=G1+GPL', functionText: 'FUEL GAS PRESSURE SIGNAL 4-20mA (+Ve)' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:140', toTerminal: '+GPL-PS1:2', toLocation: '=G1+GPL', functionText: 'FUEL GAS PRESSURE SIGNAL 4-20mA (-Ve)' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+GPL', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-41', cabinet: 'GCC', page: 41, cableTag: '-G*W27', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'GAS FLOW TRANSMITTER',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:141', toTerminal: '+GPL-FS1:1', toLocation: '=G1+GPL', functionText: 'FUEL GAS FLOW SIGNAL 4 - 20mA ( +Ve )' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:142', toTerminal: '+GPL-FS1:2', toLocation: '=G1+GPL', functionText: 'FUEL GAS FLOW SIGNAL 4 - 20mA ( -Ve )' },
      { core: 'SH', fromLocation: '=G1+GCC1', fromTerminal: 'SH', toTerminal: 'SH', toLocation: '=G1+GPL', functionText: 'SHIELD' }
    ]
  },
  {
    id: 'GCC-42', cabinet: 'GCC', page: 42, cableTag: '-G*W28', conductors: '8C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'NGR OPEN, CLOSE STATUS & LOCAL / REMOTE STATUS',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:81', toTerminal: '+NGR-T1:1', toLocation: '=G1+NGR', functionText: 'NGR OPEN STATUS' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:82', toTerminal: '+NGR-T1:2', toLocation: '=G1+NGR', functionText: 'NGR OPEN STATUS' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:83', toTerminal: '+NGR-T1:3', toLocation: '=G1+NGR', functionText: 'NGR CLOSE STATUS' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:84', toTerminal: '+NGR-T1:4', toLocation: '=G1+NGR', functionText: 'NGR CLOSE STATUS' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:85', toTerminal: '+NGR-T1:5', toLocation: '=G1+NGR', functionText: 'NGR REMOTE STATUS' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:86', toTerminal: '+NGR-T1:6', toLocation: '=G1+NGR', functionText: 'NGR REMOTE STATUS' }
    ]
  },
  {
    id: 'GCC-43', cabinet: 'GCC', page: 43, cableTag: '-G*W29', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'NGR OPEN & CLOSE COMMAND TO NGR PANEL',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:87', toTerminal: '+NGR-T1:7', toLocation: '=G1+NGR', functionText: 'NGR OPEN COMMAND FROM PLC' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:88', toTerminal: '+NGR-T1:8', toLocation: '=G1+NGR', functionText: 'NGR OPEN COMMAND FROM PLC' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:89', toTerminal: '+NGR-T1:9', toLocation: '=G1+NGR', functionText: 'NGR CLOSE COMMAND FROM PLC' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:90', toTerminal: '+NGR-T1:10', toLocation: '=G1+NGR', functionText: 'NGR CLOSE COMMAND FROM PLC' }
    ]
  },
  {
    id: 'GCC-44', cabinet: 'GCC', page: 44, cableTag: '-G*W30', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'FAST RAMP UP/DOWN & PRIMARY REGULATION "ON" TO ECC (NOT APPLICABLE )',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:73', toTerminal: '+ECC-T1:1', toLocation: '=G1+ECC', functionText: 'FAST RAMP UP/DOWN SIGNAL' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:74', toTerminal: '+ECC-T1:2', toLocation: '=G1+ECC', functionText: 'FAST RAMP UP/DOWN SIGNAL' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:75', toTerminal: '+ECC-T1:3', toLocation: '=G1+ECC', functionText: 'PRIMARY REGULATION "ON" SIGNAL' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD8:76', toTerminal: '+ECC-T1:4', toLocation: '=G1+ECC', functionText: 'PRIMARY REGULATION "ON" SIGNAL' }
    ]
  },
  {
    id: 'GCC-45', cabinet: 'GCC', page: 45, cableTag: '-G*W31', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'ENGINE RUNNING, STOP & TRIP STATUS TO TOWER LIGHT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:131', toTerminal: '-EA4:1', toLocation: '=G1+GCC1', functionText: 'ENGINE SHUTDOWN SIGNAL' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:132', toTerminal: '-EA4:2', toLocation: '=G1+GCC1', functionText: 'ENGINE TRIP SIGNAL' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:134', toTerminal: '-EA4:3', toLocation: '=G1+GCC1', functionText: 'ENGINE RUNNING SIGNAL' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:133', toTerminal: '-EA4:0', toLocation: '=G1+GCC1', functionText: '24 VDC (-Ve)' }
    ]
  },
  {
    id: 'GCC-46', cabinet: 'GCC', page: 46, cableTag: '-G*W32', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'SOFT CHARGING "ON" SELECTION TO CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:183', toTerminal: '+CLIENT-T1:49', toLocation: '=G1+CLIENT', functionText: 'SOFT CHARGING SELECTION ON SIGNAL' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:184', toTerminal: '+CLIENT-T1:50', toLocation: '=G1+CLIENT', functionText: 'SOFT CHARGING SELECTION ON SIGNAL' }
    ]
  },
  {
    id: 'GCC-47', cabinet: 'GCC', page: 47, cableTag: '-G*W33', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'PROTECTION CT 20/1A, 5P10',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:33', toTerminal: '+NGR-T1', toLocation: '=G1+NGR', functionText: 'NEUTRAL CT INPUT TO GEN. PROT. RELAY' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:34', toTerminal: '+NGR-T1', toLocation: '=G1+NGR', functionText: 'NEUTRAL CT INPUT TO GEN. PROT. RELAY' }
    ]
  },
  {
    id: 'GCC-48', cabinet: 'GCC', page: 48, cableTag: '-G*W34', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: '33KV GEN CB-1 CLOSE, OPEN AND MASTER TRIP HEALTHY STATUS',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:115', toTerminal: '+33KVCB-T1:9', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 CLOSE STATUS' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:116', toTerminal: '+33KVCB-T1:10', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 CLOSE STATUS' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:117', toTerminal: '+33KVCB-T1:11', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 OPEN STATUS' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:118', toTerminal: '+33KVCB-T1:12', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 OPEN STATUS' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:119', toTerminal: '+33KVCB-T1:13', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 MASTER TRIP HEALTHY STATUS' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:120', toTerminal: '+33KVCB-T1:14', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 MASTER TRIP HEALTHY STATUS' }
    ]
  },
  {
    id: 'GCC-49', cabinet: 'GCC', page: 49, cableTag: '-G*W35', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: '33KV GEN CB-1 LINE PT MCB HEALTHY STATUS, SERVICE POSITION STATUS AND EARTH SWITCH OPERATED STATUS',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:121', toTerminal: '+33KVCB-T1:15', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 LINE PT MCB HEALTHY STATUS' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:122', toTerminal: '+33KVCB-T1:16', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 LINE PT MCB HEALTHY STATUS' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:123', toTerminal: '+33KVCB-T1:17', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 SERVICE POSITION STATUS' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:124', toTerminal: '+33KVCB-T1:18', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 SERVICE POSITION STATUS' },
      { core: '5', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:125', toTerminal: '+33KVCB-T1:19', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 EARTH SWITCH OPERATED STATUS' },
      { core: '6', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:126', toTerminal: '+33KVCB-T1:20', toLocation: '=G1+33KVCB', functionText: '33KV GEN CB-1 EARTH SWITCH OPERATED STATUS' }
    ]
  },
  {
    id: 'GCC-50', cabinet: 'GCC', page: 50, cableTag: '-G*W36', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GENSET SYNC COMMAND FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:11', toTerminal: '+CLIENT-T1:11', toLocation: '=G1+CLIENT', functionText: 'GENSET SYNC COMMAND FROM CLIENT' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD3:12', toTerminal: '+CLIENT-T1:12', toLocation: '=G1+CLIENT', functionText: 'GENSET SYNC COMMAND FROM CLIENT' }
    ]
  },
  {
    id: 'GCC-51', cabinet: 'GCC', page: 51, cableTag: '-G*W41', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '33KV O/G BREAKER CURRENT MEASURING CT',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:73', toTerminal: '+33KVCB-T1:5', toLocation: '=G1+33KVCB', functionText: 'XXX/1A, CORE 1 MEASURING CT L1' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:74', toTerminal: '+33KVCB-T1:6', toLocation: '=G1+33KVCB', functionText: 'XXX/1A, CORE 1 MEASURING CT L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:75', toTerminal: '+33KVCB-T1:7', toLocation: '=G1+33KVCB', functionText: 'XXX/1A, CORE 1 MEASURING CT L3' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD6:76', toTerminal: '+33KVCB-T1:8', toLocation: '=G1+33KVCB', functionText: 'XXX/1A, CORE 1 MEASURING CT N' }
    ]
  },
  {
    id: 'GCC-52', cabinet: 'GCC', page: 52, cableTag: '-G*W42', conductors: '2 x 2C x', crossSection: '2.5 mm²', cableType: 'TW-SH',
    functionText: '33kV LINE PT SUPPLY',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:19', toTerminal: '+33KVCB-T1:1', toLocation: '=G1+33KVCB', functionText: '33KV SWITCHGEAR LINE PT 33KV/110V L1' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:20', toTerminal: '+33KVCB-T1:2', toLocation: '=G1+33KVCB', functionText: '33KV SWITCHGEAR LINE PT 33KV/110V L2' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:21', toTerminal: '+33KVCB-T1:3', toLocation: '=G1+33KVCB', functionText: '33KV SWITCHGEAR LINE PT 33KV/110V L3' },
      { core: '4', fromLocation: '=G1+GCC1', fromTerminal: '-XD7:22', toTerminal: '+33KVCB-T1:4', toLocation: '=G1+33KVCB', functionText: '33KV SWITCHGEAR LINE PT 33KV/110V N' }
    ]
  },
  {
    id: 'GCC-53', cabinet: 'GCC', page: 53, cableTag: '-GCCW01', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'CAN BUS COMMUNICATION BETWEEN GCC - 1 & GCC - 2',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD14:8', toTerminal: '+GCC2-XD14:8', toLocation: '=G1+GCC2', functionText: 'CAN LOW' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD14:10', toTerminal: '+GCC2-XD14:10', toLocation: '=G1+GCC2', functionText: 'CAN HIGH' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD14:12', toTerminal: '+GCC2-XD14:12', toLocation: '=G1+GCC2', functionText: 'CAN SCHIELD' }
    ]
  },
  {
    id: 'GCC-54', cabinet: 'GCC', page: 54, cableTag: '-GCCW02', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'CAN BUS COMMUNICATION BETWEEN GCC - 2 & GCC - 3',
    cores: [
      { core: '1', fromLocation: '=G1+GCC2', fromTerminal: '+GCC2-XD14:8', toTerminal: '+GCC3-XD14:8', toLocation: '=G1+GCC3', functionText: 'CAN LOW' },
      { core: '2', fromLocation: '=G1+GCC2', fromTerminal: '+GCC2-XD14:10', toTerminal: '+GCC3-XD14:10', toLocation: '=G1+GCC3', functionText: 'CAN HIGH' },
      { core: '3', fromLocation: '=G1+GCC2', fromTerminal: '+GCC2-XD14:12', toTerminal: '+GCC3-XD14:12', toLocation: '=G1+GCC3', functionText: 'CAN SCHIELD' }
    ]
  },
  {
    id: 'GCC-55', cabinet: 'GCC', page: 55, cableTag: '-GCCW03', conductors: '2 x 2C x', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'CAN BUS COMMUNICATION BETWEEN GCC - 3 & UCC-1',
    cores: [
      { core: '1', fromLocation: '=G1+GCC3', fromTerminal: '+GCC3-XD14:8', toTerminal: '+UCC1-XD14:1', toLocation: '=G1+UCC1', functionText: 'CAN LOW' },
      { core: '2', fromLocation: '=G1+GCC3', fromTerminal: '+GCC3-XD14:10', toTerminal: '+UCC1-XD14:2', toLocation: '=G1+UCC1', functionText: 'CAN HIGH' }
    ]
  },
  {
    id: 'GCC-56', cabinet: 'GCC', page: 56, cableTag: '-GCCW04', conductors: '2 x 2C x', crossSection: '3 mm²', cableType: 'TW-SH',
    functionText: 'RS485 COMMUNICATION BETWEEN GCC - 1 & GCC - 2 FOR VDC MODE',
    cores: [
      { core: '1', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:33', toTerminal: '+GCC2-XD10:33', toLocation: '=G1+GCC2', functionText: 'RS 485 + FOR VDC MODE' },
      { core: '2', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:35', toTerminal: '+GCC2-XD10:35', toLocation: '=G1+GCC2', functionText: 'GND' },
      { core: '3', fromLocation: '=G1+GCC1', fromTerminal: '-XD10:37', toTerminal: '+GCC2-XD10:37', toLocation: '=G1+GCC2', functionText: 'RS 485 - FOR VDC MODE' }
    ]
  },
  {
    id: 'GCC-57', cabinet: 'GCC', page: 57, cableTag: '-GCCW05', conductors: '2 x 2C x', crossSection: '3 mm²', cableType: 'TW-SH',
    functionText: 'RS485 COMMUNICATION BETWEEN GCC - 2 & GCC - 3 FOR VDC MODE',
    cores: [
      { core: '1', fromLocation: '=G1+GCC2', fromTerminal: '+GCC2-XD10:33', toTerminal: '+GCC3-XD10:33', toLocation: '=G1+GCC3', functionText: 'RS 485 + FOR VDC MODE' },
      { core: '2', fromLocation: '=G1+GCC2', fromTerminal: '+GCC2-XD10:35', toTerminal: '+GCC3-XD10:35', toLocation: '=G1+GCC3', functionText: 'GND' },
      { core: '3', fromLocation: '=G1+GCC2', fromTerminal: '+GCC2-XD10:37', toTerminal: '+GCC3-XD10:37', toLocation: '=G1+GCC3', functionText: 'RS 485 - FOR VDC MODE' }
    ]
  }
];

export const EMCC_TERMINATION_SPECS: CableTerminationSpec[] = [
  {
    id: 'EMCC-4', cabinet: 'EMCC', page: 4, cableTag: '-B*W119A-1', conductors: '2C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'LUBE OIL PRIMING PUMP ON COMMAND FROM ECC',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:27', toTerminal: '+ECC-K124:11', toLocation: '=MCC+ECC', functionText: 'LUBE OIL PRIMING PUMP ON COMMAND TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:28', toTerminal: '+ECC-K124:14', toLocation: '=MCC+ECC', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-5', cabinet: 'EMCC', page: 5, cableTag: '-B*W119A-2', conductors: '2C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'AFTER COOLING PUMP ON COMMAND FROM ECC',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:29', toTerminal: '+ECC-K128:11', toLocation: '=MCC+ECC', functionText: 'AFTER COOLING PUMP ON COMMAND TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:30', toTerminal: '+ECC-K128:14', toLocation: '=MCC+ECC', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-6', cabinet: 'EMCC', page: 6, cableTag: '-EMCC*W01', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'REMOTE START & REMOTE STOP FROM PUSH BUTTON STATION FOR LT COOLING WATER MOTOR-1',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.1:1', toTerminal: '+EXT1-SF1:11', toLocation: '=MCC+EXT1', functionText: 'REMOTE STOP FROM PUSH BUTTON' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.1:2', toTerminal: '+EXT1-SF1:12', toLocation: '=MCC+EXT1', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.1:3', toTerminal: '+EXT1-SF2:13', toLocation: '=MCC+EXT1', functionText: 'REMOTE START FROM PUSH BUTTON' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.1:4', toTerminal: '+EXT1-SF2:14', toLocation: '=MCC+EXT1', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-7', cabinet: 'EMCC', page: 7, cableTag: '-EMCC*W02', conductors: '4C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'REMOTE START & REMOTE STOP FROM PUSH BUTTON STATION FOR LT COOLING WATER MOTOR-2',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.1:1', toTerminal: '+EXT2-SF1:11', toLocation: '=MCC+EXT2', functionText: 'REMOTE STOP FROM PUSH BUTTON' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.1:2', toTerminal: '+EXT2-SF1:12', toLocation: '=MCC+EXT2', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.1:3', toTerminal: '+EXT2-SF2:13', toLocation: '=MCC+EXT2', functionText: 'REMOTE START FROM PUSH BUTTON' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.1:4', toTerminal: '+EXT2-SF2:14', toLocation: '=MCC+EXT2', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-8', cabinet: 'EMCC', page: 8, cableTag: '-EMCC*W04', conductors: '8C', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'CHARGE AIR FILTER RUNNING, ALARM AND DIFF. PRESSURE FEEDBACK',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:17', toTerminal: '+CAF-X2:7', toLocation: '=MCC+CAF', functionText: 'CHARGE AIR FILTER RUNNING STATUS TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:18', toTerminal: '+CAF-X2:8', toLocation: '=MCC+CAF', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:19', toTerminal: '+CAF-X2:9', toLocation: '=MCC+CAF', functionText: 'CHARGE AIR FILTER ALARM STATUS TO PLC' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:20', toTerminal: '+CAF-X2:10', toLocation: '=MCC+CAF', functionText: '=' },
      { core: '5', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:21', toTerminal: '+CAF-X2:5', toLocation: '=MCC+CAF', functionText: 'CHARGE AIR FILTER DIFF. PR. STATUS TO PLC' },
      { core: '6', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:22', toTerminal: '+CAF-X2:6', toLocation: '=MCC+CAF', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-9', cabinet: 'EMCC', page: 9, cableTag: '-EMCC*W05', conductors: '2C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'LT EXPANSION TANK LEVEL LOW SIGNAL',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:23', toTerminal: '+EXT-ETS1:P', toLocation: '=MCC+EXT', functionText: 'LT EXPANSION TANK LEVEL LOW TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:24', toTerminal: '+EXT-ETS1:NO', toLocation: '=MCC+EXT', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-10', cabinet: 'EMCC', page: 10, cableTag: '-EMCC*W06', conductors: '2C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'HT EXPANSION TANK LEVEL LOW SIGNAL',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:26', toTerminal: '+EXT-ETS2:NO', toLocation: '=MCC+EXT', functionText: 'HT EXPANTION TANK LEVEL LOW TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:25', toTerminal: '+EXT-ETS2:P', toLocation: '=MCC+EXT', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-11', cabinet: 'EMCC', page: 11, cableTag: '-EMCC*W07', conductors: '4C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'RADIATOR-1 MAIN SWITCH ON/OFF AND ALARM STATUS',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:5', toTerminal: '+RADJB1-T1', toLocation: '=MCC+RADJB1', functionText: 'RADIATOR-1 MAIN SWITCH ON/OFF STATUS TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:6', toTerminal: '+RADJB1-T1', toLocation: '=MCC+RADJB1', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:7', toTerminal: '+RADJB1-T1', toLocation: '=MCC+RADJB1', functionText: 'RADIATOR-1 ALARM FEEDBACK TO PLC' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:8', toTerminal: '+RADJB1-T1', toLocation: '=MCC+RADJB1', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-12', cabinet: 'EMCC', page: 12, cableTag: '-EMCC*W07.1', conductors: '4C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'RADIATOR-2 MAIN SWITCH ON/OFF AND ALARM STATUS',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:9', toTerminal: '+RADJB2-T1', toLocation: '=MCC+RADJB2', functionText: 'RADIATOR-2 MAIN SWITCH ON/OFF STATUS TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:10', toTerminal: '+RADJB2-T1', toLocation: '=MCC+RADJB2', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:11', toTerminal: '+RADJB2-T1', toLocation: '=MCC+RADJB2', functionText: 'RADIATOR-2 ALARM FEEDBACK TO PLC' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:12', toTerminal: '+RADJB2-T1', toLocation: '=MCC+RADJB2', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-13', cabinet: 'EMCC', page: 13, cableTag: '-EMCC*W07.2', conductors: '4C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'RADIATOR-3 MAIN SWITCH ON/OFF AND ALARM STATUS',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:13', toTerminal: '+RADJB3-T1', toLocation: '=MCC+RADJB3', functionText: 'RADIATOR-3 MAIN SWITCH ON/OFF STATUS TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:14', toTerminal: '+RADJB3-T1', toLocation: '=MCC+RADJB3', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:15', toTerminal: '+RADJB3-T1', toLocation: '=MCC+RADJB3', functionText: 'RADIATOR-3 ALARM FEEDBACK TO PLC' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:16', toTerminal: '+RADJB3-T1', toLocation: '=MCC+RADJB3', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-14', cabinet: 'EMCC', page: 14, cableTag: '-EMCC*W09', conductors: '8C', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'WHRB RUNNING, COMMON ALARM, DIVER DAMPER FEEDBACK SIGNAL FROM WHRB',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:33', toTerminal: '+WHRB-T1:1', toLocation: '=MCC+WHRB', functionText: 'WHRB RUNNING' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:34', toTerminal: '+WHRB-T1:2', toLocation: '=MCC+WHRB', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:35', toTerminal: '+WHRB-T1:3', toLocation: '=MCC+WHRB', functionText: 'WHRB COMMON ALARM' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:36', toTerminal: '+WHRB-T1:4', toLocation: '=MCC+WHRB', functionText: '=' },
      { core: '5', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:37', toTerminal: '+WHRB-T1:5', toLocation: '=MCC+WHRB', functionText: 'DIVERTOR DAMPER FEEDBACK' },
      { core: '6', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:38', toTerminal: '+WHRB-T1:6', toLocation: '=MCC+WHRB', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-15', cabinet: 'EMCC', page: 15, cableTag: '-EMCC*W10', conductors: '8C', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'RADIATOR-1 REMOTE ON/OFF COMMAND AND SECOND SET POINT',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:47', toTerminal: '+RAD1JB1-XAP+:1', toLocation: '=MCC+RAD1JB1', functionText: 'RADIATOR-1 REMOTE ON/OFF COMMAND' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:48', toTerminal: '+RAD1JB1-XA3:1', toLocation: '=MCC+RAD1JB1', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:49', toTerminal: '+RAD1JB1-XAP+:2', toLocation: '=MCC+RAD1JB1', functionText: 'RADIATOR-1 SECOND SET POINT' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:50', toTerminal: '+RAD1JB1-XA3:2', toLocation: '=MCC+RAD1JB1', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-16', cabinet: 'EMCC', page: 16, cableTag: '-EMCC*W10.1', conductors: '8C', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'RADIATOR-1 REMOTE ON/OFF COMMAND AND SECOND SET POINT',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:51', toTerminal: '+RAD1JB2-XAP+:1', toLocation: '=MCC+RAD1JB2', functionText: 'RADIATOR-1 REMOTE ON/OFF COMMAND' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:52', toTerminal: '+RAD1JB2-XA3:1', toLocation: '=MCC+RAD1JB2', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:53', toTerminal: '+RAD1JB2-XAP+:2', toLocation: '=MCC+RAD1JB2', functionText: 'RADIATOR-1 SECOND SET POINT' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:54', toTerminal: '+RAD1JB2-XA3:2', toLocation: '=MCC+RAD1JB2', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-17', cabinet: 'EMCC', page: 17, cableTag: '-EMCC*W10.2', conductors: '8C', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'RADIATOR-1 REMOTE ON/OFF COMMAND AND SECOND SET POINT',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:55', toTerminal: '+RAD1JB3-XAP+:1', toLocation: '=MCC+RAD1JB3', functionText: 'RADIATOR-3 REMOTE ON/OFF COMMAND' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:56', toTerminal: '+RAD1JB1-XA3:1', toLocation: '=MCC+RAD1JB1', functionText: '=' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:57', toTerminal: '+RAD1JB3-XAP+:2', toLocation: '=MCC+RAD1JB3', functionText: 'RADIATOR-3 SECOND SET POINT' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:58', toTerminal: '+RAD1JB1-XA3:2', toLocation: '=MCC+RAD1JB1', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-18', cabinet: 'EMCC', page: 18, cableTag: '-EMCC*W13', conductors: '1P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'EXHAUST TEMP. SIGNAL AFTER ENGINE',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:61', toTerminal: '+EXT-BG1:+', toLocation: '=MCC+EXT', functionText: 'EXHAUST TEMP. SIGNAL AFTER ENGINE (+VE)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:62', toTerminal: '+EXT-BG1:-', toLocation: '=MCC+EXT', functionText: 'EXHAUST TEMP. SIGNAL AFTER ENGINE (-VE)' }
    ]
  },
  {
    id: 'EMCC-19', cabinet: 'EMCC', page: 19, cableTag: '-EMCC*W14', conductors: '1P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'EXHAUST BACK PRESSURE SIGNAL',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:63', toTerminal: '+EXT-BG2:+', toLocation: '=MCC+EXT', functionText: 'EXHAUST BACK PRESSURE SIGNAL (+VE)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:64', toTerminal: '+EXT-BG2:-', toLocation: '=MCC+EXT', functionText: 'EXHAUST BACK PRESSURE SIGNAL (-VE)' }
    ]
  },
  {
    id: 'EMCC-20', cabinet: 'EMCC', page: 20, cableTag: '-EMCC*W16', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'MODBUS COMMUNICATION WITH GAS FLOW METER',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:76', toTerminal: '+GFM-T1:1', toLocation: '=MCC+GFM', functionText: 'MODBUS COMM. GAS FLOW METER TO PLC' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:78', toTerminal: '+GFM-T1:1', toLocation: '=MCC+GFM', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-21', cabinet: 'EMCC', page: 21, cableTag: '-EMCC*W17', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'MODBUS COMMUNICATION WITH 11KV MFM METERS',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:82', toTerminal: '+SWG11-T1', toLocation: '=MCC+SWG11', functionText: 'MODBUS COMMUNICATION WITH 11KV MFM METERS' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:84', toTerminal: '+SWG11-T1', toLocation: '=MCC+SWG11', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-22', cabinet: 'EMCC', page: 22, cableTag: '-EMCC*W18', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'MODBUS COMMUNICATION WITH 33KV MFM METERS',
    cores: [
      { core: '1', fromLocation: '=MCC+SWG11', fromTerminal: '+SWG11-T1', toTerminal: '+SWG33-T1', toLocation: '=MCC+SWG33', functionText: 'MODBUS COMM. WITH 11KV MFM METERS' },
      { core: '2', fromLocation: '=MCC+SWG11', fromTerminal: '+SWG11-T1', toTerminal: '+SWG33-T1', toLocation: '=MCC+SWG33', functionText: '=' }
    ]
  },
  {
    id: 'EMCC-23', cabinet: 'EMCC', page: 23, cableTag: '-EMCC*W19', conductors: '1P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'PRESSURE TRANSMITTER (PT 2008) SIGNAL FROM GAS ANALYSER',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:65', toTerminal: '+GC-BG1:+', toLocation: '=MCC+GC', functionText: 'PRESSURE TRANSMITTER PT 2008, +VE' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:66', toTerminal: '+GC-BG1:-', toLocation: '=MCC+GC', functionText: 'PRESSURE TRANSMITTER PT 2008, -VE' }
    ]
  },
  {
    id: 'EMCC-24', cabinet: 'EMCC', page: 24, cableTag: '-EMCC*W20', conductors: '1P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'PRESSURE TRANSMITTER (PT 2014) SIGNAL FROM GAS ANALYSER',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:67', toTerminal: '+GC-BG2:+', toLocation: '=MCC+GC', functionText: 'PRESSURE TRANSMITTER PT 2014, +VE' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD0.3:68', toTerminal: '+GC-BG2:-', toLocation: '=MCC+GC', functionText: 'PRESSURE TRANSMITTER PT 2014, -VE' }
    ]
  },
  {
    id: 'EMCC-25', cabinet: 'EMCC', page: 25, cableTag: '-EMCC*W21', conductors: '—', crossSection: '—', cableType: 'PREFAB',
    functionText: 'LT WATER TEMP TO RADIATOR JB 1 FROM RADIATOR LT OUT',
    cores: [
      { core: '1', fromLocation: '=MCC+RAD1JB1', fromTerminal: '+RAD1JB1-XA5:5OUT', toTerminal: '+RAD1-LTOUT:+', toLocation: '=MCC+RAD1', functionText: 'LT WATER TEMPRATURE +VE' },
      { core: '2', fromLocation: '=MCC+RAD1JB1', fromTerminal: '+RAD1JB1-XA6:6OUT', toTerminal: '+RAD1-LTOUT:-', toLocation: '=MCC+RAD1', functionText: 'LT WATER TEMPERATURE -VE' }
    ]
  },
  {
    id: 'EMCC-26', cabinet: 'EMCC', page: 26, cableTag: '-EMCC*W22', conductors: '—', crossSection: '—', cableType: 'PREFAB',
    functionText: 'LT WATER TEMP TO RADIATOR JB 2 FROM RADIATOR LT OUT',
    cores: [
      { core: '1', fromLocation: '=MCC+RAD1JB2', fromTerminal: '+RAD1JB2-XA5:5OUT', toTerminal: '+RAD2-LTOUT:+', toLocation: '=MCC+RAD2', functionText: 'LT WATER TEMPRATURE +VE' },
      { core: '2', fromLocation: '=MCC+RAD1JB2', fromTerminal: '+RAD1JB2-XA6:6OUT', toTerminal: '+RAD2-LTOUT:-', toLocation: '=MCC+RAD2', functionText: 'LT WATER TEMPRATURE -VE' }
    ]
  },
  {
    id: 'EMCC-27', cabinet: 'EMCC', page: 27, cableTag: '-EMCC*W23', conductors: '—', crossSection: '—', cableType: 'PREFAB',
    functionText: 'LT WATER TEMP TO RADIATOR JB 3 FROM RADIATOR LT OUT',
    cores: [
      { core: '1', fromLocation: '=MCC+RAD1JB1', fromTerminal: '+RAD1JB1-XA5:5OUT', toTerminal: '+RAD3-LTOUT:+', toLocation: '=MCC+RAD3', functionText: 'LT WATER TEMPRATURE +VE' },
      { core: '2', fromLocation: '=MCC+RAD1JB1', fromTerminal: '+RAD1JB1-XA6:6OUT', toTerminal: '+RAD3-LTOUT:-', toLocation: '=MCC+RAD3', functionText: 'LT WATER TEMPRATURE -VE' }
    ]
  },
  {
    id: 'EMCC-28', cabinet: 'EMCC', page: 28, cableTag: '-EMPC*W01', conductors: '3C', crossSection: '16 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO LT COOLING WATER PUMP - 1',
    cores: [
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.0:2', toTerminal: '+PM-1EM1:V1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (V1)' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.0:3', toTerminal: '+PM-1EM1:W1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (W1)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.0:1', toTerminal: '+PM-1EM1:U1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (U1)' }
    ]
  },
  {
    id: 'EMCC-29', cabinet: 'EMCC', page: 29, cableTag: '-EMPC*W02', conductors: '3C', crossSection: '16 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO LT COOLING WATER PUMP - 1',
    cores: [
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.0:5', toTerminal: '+PM-1EM1:V2', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (V2)' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.0:6', toTerminal: '+PM-1EM1:W2', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (W2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.0:4', toTerminal: '+PM-1EM1:U2', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (U2)' }
    ]
  },
  {
    id: 'EMCC-30', cabinet: 'EMCC', page: 30, cableTag: '-EMPC*W03', conductors: '3C', crossSection: '16 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO LT COOLING WATER PUMP - 2',
    cores: [
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.0:2', toTerminal: '+PM-1EM2:V1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (V1)' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.0:3', toTerminal: '+PM-1EM2:W1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (W1)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.0:1', toTerminal: '+PM-1EM2:U1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (U1)' }
    ]
  },
  {
    id: 'EMCC-31', cabinet: 'EMCC', page: 31, cableTag: '-EMPC*W04', conductors: '3C', crossSection: '16 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO LT COOLING WATER PUMP - 2',
    cores: [
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.0:5', toTerminal: '+PM-1EM2:V2', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (V2)' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.0:6', toTerminal: '+PM-1EM2:W2', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (W2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.0:4', toTerminal: '+PM-1EM2:U2', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY (U2)' }
    ]
  },
  {
    id: 'EMCC-32', cabinet: 'EMCC', page: 32, cableTag: '-EMPC*W05', conductors: '3C', crossSection: '6 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP',
    cores: [
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD3.0:2', toTerminal: '+ENG-3EM1:V1', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP (V1)' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD3.0:3', toTerminal: '+ENG-3EM1:W1', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP (W1)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD3.0:1', toTerminal: '+ENG-3EM1:U1', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP(U1)' }
    ]
  },
  {
    id: 'EMCC-33', cabinet: 'EMCC', page: 33, cableTag: '-EMPC*W06', conductors: '3C', crossSection: '6 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP',
    cores: [
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD3.0:5', toTerminal: '+ENG-3EM1:V2', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP (V2)' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD3.0:6', toTerminal: '+ENG-3EM1:W2', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP (W2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD3.0:4', toTerminal: '+ENG-3EM1:U2', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO LUBE OIL PRIMING PUMP (U2)' }
    ]
  },
  {
    id: 'EMCC-34', cabinet: 'EMCC', page: 34, cableTag: '-EMPC*W07', conductors: '3C X', crossSection: '10 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO AFTER COOLING PUMP',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD4.0:1', toTerminal: '+PM-ACP:U1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY TO AFTER COOLING PUMP MOTOR (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD4.0:2', toTerminal: '+PM-ACP:V1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY TO AFTER COOLING PUMP MOTOR (L2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD4.0:3', toTerminal: '+PM-ACP:W1', toLocation: '=MCC+PM', functionText: '415V AC SUPPLY TO AFTER COOLING PUMP MOTOR (L3)' }
    ]
  },
  {
    id: 'EMCC-35', cabinet: 'EMCC', page: 35, cableTag: '-EMPC*W08', conductors: '4C X', crossSection: '4.0 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO EXHAUST PURGING',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD5.0:1', toTerminal: '+EP-EP:U1', toLocation: '=MCC+EP', functionText: '415V AC SUPPLY TO EXHAUST PURGING (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD5.0:2', toTerminal: '+EP-EP:V1', toLocation: '=MCC+EP', functionText: '415V AC SUPPLY TO EXHAUST PURGING (L2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD5.0:3', toTerminal: '+EP-EP:W1', toLocation: '=MCC+EP', functionText: '415V AC SUPPLY TO EXHAUST PURGING (L3)' }
    ]
  },
  {
    id: 'EMCC-36', cabinet: 'EMCC', page: 36, cableTag: '-EMPC*W09', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO CRANCK CASE VENTILATION PANEL',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD6.0:1', toTerminal: '+CVP-Q1:1', toLocation: '=MCC+CVP', functionText: '415V AC SUPPLY TO CRANKCASE VENTILATION L1' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD6.0:2', toTerminal: '+CVP-Q1:3', toLocation: '=MCC+CVP', functionText: '415V AC SUPPLY TO CRANKCASE VENTILATION L2' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD6.0:3', toTerminal: '+CVP-Q1:5', toLocation: '=MCC+CVP', functionText: '415V AC SUPPLY TO CRANKCASE VENTILATION L3' }
    ]
  },
  {
    id: 'EMCC-37', cabinet: 'EMCC', page: 37, cableTag: '-EMPC*W10', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO CHARGE AIR FILTER PANEL',
    cores: [
      { core: 'BK', fromLocation: '=MCC+EMCC', fromTerminal: '-XD7.0:1', toTerminal: '+CAF-DM01:1', toLocation: '=MCC+CAF', functionText: '415V AC SUPPLY TO CHARGE AIR FILTER PANEL L1' },
      { core: 'BN', fromLocation: '=MCC+EMCC', fromTerminal: '-XD7.0:2', toTerminal: '+CAF-DM01:3', toLocation: '=MCC+CAF', functionText: '415V AC SUPPLY TO CHARGE AIR FILTER PANEL L2' },
      { core: 'GY', fromLocation: '=MCC+EMCC', fromTerminal: '-XD7.0:3', toTerminal: '+CAF-DM01:5', toLocation: '=MCC+CAF', functionText: '415V AC SUPPLY TO CHARGE AIR FILTER PANEL L3' }
    ]
  },
  {
    id: 'EMCC-38', cabinet: 'EMCC', page: 38, cableTag: '-EMPC*W11', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO ENGINE TURNING GEAR MOTOR',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD8.0:1', toTerminal: '+ENG-JB:L1', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO ENGINE TURNING GEAR MOTOR L1' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD8.0:2', toTerminal: '+ENG-JB:L2', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO ENGINE TURNING GEAR MOTOR L2' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD8.0:3', toTerminal: '+ENG-JB:L3', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO ENGINE TURNING GEAR MOTOR L3' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD8.0:4', toTerminal: '+ENG-JB:N', toLocation: '=MCC+ENG', functionText: '415V AC SUPPLY TO ENGINE TURNING GEAR MOTOR N' }
    ]
  },
  {
    id: 'EMCC-39', cabinet: 'EMCC', page: 39, cableTag: '-EMPC*W12', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO 24V DC BATTERY CABINET',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD9.0:1', toTerminal: '+BCC1-XD1.0:1', toLocation: '=MCC+BCC1', functionText: '415V AC SUPPLY TO 24V DC BATTERY CABINET L1' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD9.0:2', toTerminal: '+BCC1-XD1.0:2', toLocation: '=MCC+BCC1', functionText: '415V AC SUPPLY TO 24V DC BATTERY CABINET L2' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD9.0:3', toTerminal: '+BCC1-XD1.0:3', toLocation: '=MCC+BCC1', functionText: '415V AC SUPPLY TO 24V DC BATTERY CABINET L3' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD9.0:4', toTerminal: '+BCC1-XD1.0:4', toLocation: '=MCC+BCC1', functionText: '415V AC SUPPLY TO 24V DC BATTERY CABINET N' }
    ]
  },
  {
    id: 'EMCC-40', cabinet: 'EMCC', page: 40, cableTag: '-EMPC*W13', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO ALTERNATOR SPACE HEATER',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD10.0:1', toTerminal: '+AJB-X1a:1HE1', toLocation: '=MCC+AJB', functionText: '230V AC SUPPLY TO ALTERNATOR SPACE HEATER-1 (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD10.0:2', toTerminal: '+AJB-X1a:2HE2', toLocation: '=MCC+AJB', functionText: '230V AC SUPPLY TO ALTERNATOR SPACE HEATER-1 (N)' }
    ]
  },
  {
    id: 'EMCC-41', cabinet: 'EMCC', page: 41, cableTag: '-EMPC*W16', conductors: '3C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO GCC-1',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD13.0:1', toTerminal: '+GCC-XD1:1', toLocation: '=MCC+GCC', functionText: '230V AC SUPPLY TO GCC-1 (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD13.0:2', toTerminal: '+GCC-XD1:2', toLocation: '=MCC+GCC', functionText: '230V AC SUPPLY TO GCC-1 (N)' }
    ]
  },
  {
    id: 'EMCC-42', cabinet: 'EMCC', page: 42, cableTag: '-EMPC*W17', conductors: '4C X', crossSection: '25 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO RADIATOR JB-1',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD14.0:1', toTerminal: '+RADJB1-T1:1', toLocation: '=MCC+RADJB1', functionText: '415V AC SUPPLY TO RADIATOR JB-1 (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD14.0:2', toTerminal: '+RADJB1-T1:2', toLocation: '=MCC+RADJB1', functionText: '415V AC SUPPLY TO RADIATOR JB-1 (L2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD14.0:3', toTerminal: '+RADJB1-T1:3', toLocation: '=MCC+RADJB1', functionText: '415V AC SUPPLY TO RADIATOR JB-1 (L3)' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD14.0:4', toTerminal: '+RADJB1-T1:4', toLocation: '=MCC+RADJB1', functionText: '415V AC SUPPLY TO RADIATOR JB-1 (N)' }
    ]
  },
  {
    id: 'EMCC-43', cabinet: 'EMCC', page: 43, cableTag: '-EMPC*W18', conductors: '4C X', crossSection: '25 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO RADIATOR JB-2',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD15.0:1', toTerminal: '+RADJB2-T1:1', toLocation: '=MCC+RADJB2', functionText: '415V AC SUPPLY TO RADIATOR JB-2 (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD15.0:2', toTerminal: '+RADJB2-T1:2', toLocation: '=MCC+RADJB2', functionText: '415V AC SUPPLY TO RADIATOR JB-2 (L2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD15.0:3', toTerminal: '+RADJB2-T1:3', toLocation: '=MCC+RADJB2', functionText: '415V AC SUPPLY TO RADIATOR JB-2 (L3)' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD15.0:4', toTerminal: '+RADJB2-T1:4', toLocation: '=MCC+RADJB2', functionText: '415V AC SUPPLY TO RADIATOR JB-2 (N)' }
    ]
  },
  {
    id: 'EMCC-44', cabinet: 'EMCC', page: 44, cableTag: '-EMPC*W19', conductors: '4C X', crossSection: '25 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO RADIATOR JB-3',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD16.0:1', toTerminal: '+RADJB3-T1:1', toLocation: '=MCC+RADJB3', functionText: '415V AC SUPPLY TO RADIATOR JB-3 (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD16.0:2', toTerminal: '+RADJB3-T1:2', toLocation: '=MCC+RADJB3', functionText: '415V AC SUPPLY TO RADIATOR JB-3 (L2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD16.0:3', toTerminal: '+RADJB3-T1:3', toLocation: '=MCC+RADJB3', functionText: '415V AC SUPPLY TO RADIATOR JB-3 (L3)' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-XD16.0:4', toTerminal: '+RADJB3-T1:4', toLocation: '=MCC+RADJB3', functionText: '415V AC SUPPLY TO RADIATOR JB-3 (N)' }
    ]
  },
  {
    id: 'EMCC-45', cabinet: 'EMCC', page: 45, cableTag: '-EMPC*W20', conductors: '4C X', crossSection: '25 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO JACKET WATER PRE-HEATER',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD17.0:1', toTerminal: '+JW-MAINS:L1', toLocation: '=MCC+JW', functionText: '415V AC SUPPLY JACKET WATER PRE-HEATER (L1)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD17.0:2', toTerminal: '+JW-MAINS:L2', toLocation: '=MCC+JW', functionText: '415V AC SUPPLY JACKET WATER PRE-HEATER (L2)' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-XD17.0:3', toTerminal: '+JW-MAINS:L3', toLocation: '=MCC+JW', functionText: '415V AC SUPPLY JACKET WATER PRE-HEATER (L3)' }
    ]
  },
  {
    id: 'EMCC-46', cabinet: 'EMCC', page: 46, cableTag: '-EMPC*W21', conductors: '3C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY MOTOR SPACE HEATER FOR LT WATER PUMP MOTOR-1',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.2:1', toTerminal: '+MOT-T1:1', toLocation: '=MCC+MOT', functionText: '230V AC SUPPLY TO LT COOLING WTAER PUMP-1 MOTOR (L)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD1.2:2', toTerminal: '+MOT-T1:2', toLocation: '=MCC+MOT', functionText: '230V AC SUPPLY TO LT COOLING WTAER PUMP-1 MOTOR (N)' }
    ]
  },
  {
    id: 'EMCC-47', cabinet: 'EMCC', page: 47, cableTag: '-EMPC*W22', conductors: '3C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY MOTOR SPACE HEATER FOR LT WATER PUMP MOTOR-2',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.2:1', toTerminal: '+MOT-T1:1', toLocation: '=MCC+MOT', functionText: '230V AC SUPPLY TO LT COOLING WTAER PUMP-2 MOTOR (L)' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-XD2.2:2', toTerminal: '+MOT-T1:2', toLocation: '=MCC+MOT', functionText: '230V AC SUPPLY TO LT COOLING WTAER PUMP-2 MOTOR (N)' }
    ]
  },
  {
    id: 'EMCC-48', cabinet: 'EMCC', page: 48, cableTag: '-PCC1W01', conductors: '3.5C X', crossSection: '240 mm²', cableType: 'YWY',
    functionText: '415V AC SUPPLY FROM PCC PANEL (CLIENT)',
    cores: [
      { core: '1', fromLocation: '=MCC+EMCC', fromTerminal: '-T1:L1', toTerminal: '+PCC-T1:L1', toLocation: '=MCC+PCC', functionText: '415V AC SUPPLY FROM PCC PANEL (CLIENT), L1' },
      { core: '2', fromLocation: '=MCC+EMCC', fromTerminal: '-T1:L2', toTerminal: '+PCC-T1:L2', toLocation: '=MCC+PCC', functionText: '415V AC SUPPLY FROM PCC PANEL (CLIENT), L2' },
      { core: '3', fromLocation: '=MCC+EMCC', fromTerminal: '-T1:L3', toTerminal: '+PCC-T1:L3', toLocation: '=MCC+PCC', functionText: '415V AC SUPPLY FROM PCC PANEL (CLIENT), L3' },
      { core: '4', fromLocation: '=MCC+EMCC', fromTerminal: '-T1:N', toTerminal: '+PCC-T1:N', toLocation: '=MCC+PCC', functionText: '415V AC SUPPLY FROM PCC PANEL (CLIENT), N' }
    ]
  }
];

export const CMCC_TERMINATION_SPECS: CableTerminationSpec[] = [
  {
    id: 'CMCC-4', cabinet: 'CMCC', page: 4, cableTag: '-BC4W03', conductors: '2C X', crossSection: '6 mm²', cableType: 'YWY',
    functionText: '24V SC SUPPLY FROM BATTERY CONTROL CABINET -2, CHARGER CIRCUIT - 2',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.2:1', toTerminal: '=B2+BCC2-XD2.3:11', toLocation: '=B2+BCC2', functionText: '24V DC ( +Ve ) POWER SUPPLY FROM BCC' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.2:2', toTerminal: '=B2+BCC2-XD2.3:12', toLocation: '=B2+BCC2', functionText: '24V DC ( -Ve ) POWER SUPPLY FROM BCC' }
    ]
  },
  {
    id: 'CMCC-5', cabinet: 'CMCC', page: 5, cableTag: '-CMCCW01', conductors: '3C X', crossSection: '2.5 mm²', cableType: 'YWY',
    functionText: 'PLANT EMERGENCY STOP FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:1', toTerminal: '+CLIENT-T1:1', toLocation: '=MCC+CLIENT', functionText: 'FIRE ALARM COMMON' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:2', toTerminal: '+CLIENT-T1:2', toLocation: '=MCC+CLIENT', functionText: '=' }
    ]
  },
  {
    id: 'CMCC-6', cabinet: 'CMCC', page: 6, cableTag: '-CMCCW02', conductors: '3C X', crossSection: '2.5 mm²', cableType: 'YWY',
    functionText: 'PLANT EMERGENCY STOP FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:3', toTerminal: '+CLIENT-T1:3', toLocation: '=MCC+CLIENT', functionText: 'GAS LEAKAGE DETECTION COMMON' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:4', toTerminal: '+CLIENT-T1:4', toLocation: '=MCC+CLIENT', functionText: '=' }
    ]
  },
  {
    id: 'CMCC-7', cabinet: 'CMCC', page: 7, cableTag: '-CMCCW03', conductors: '3C X', crossSection: '2.5 mm²', cableType: 'YWY',
    functionText: 'PLANT EMERGENCY STOP FROM CLIENT',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:5', toTerminal: '+CLIENT-T1:5', toLocation: '=MCC+CLIENT', functionText: 'EMERGENCY STOP SPARE PROVISION' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:6', toTerminal: '+CLIENT-T1:6', toLocation: '=MCC+CLIENT', functionText: '=' }
    ]
  },
  {
    id: 'CMCC-8', cabinet: 'CMCC', page: 8, cableTag: '-CMCCW05', conductors: '2C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'POWER SUPPLY FOR SLAM-SHUT VALVE',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.8:3', toTerminal: '+SSV-K1.1:x1', toLocation: '=MCC+SSV', functionText: 'POWER SUPPLY FOR SLAM-SHUT VALVE (+Ve)' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.8:4', toTerminal: '+SSV-K1.1:x2', toLocation: '=MCC+SSV', functionText: 'POWER SUPPLY FOR SLAM-SHUT VALVE (-Ve)' }
    ]
  },
  {
    id: 'CMCC-9', cabinet: 'CMCC', page: 9, cableTag: '-CMCCW06', conductors: '2C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'POWER SUPPLY FOR BLEED VALVE',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.8:5', toTerminal: '+BOV-K1.2:x1', toLocation: '=MCC+BOV', functionText: 'POWER SUPPLY FOR BLEED VALVE (+Ve)' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.8:6', toTerminal: '+BOV-K1.2:x2', toLocation: '=MCC+BOV', functionText: 'POWER SUPPLY FOR BLEED VALVE (-Ve)' }
    ]
  },
  {
    id: 'CMCC-10', cabinet: 'CMCC', page: 10, cableTag: '-CMCCW07', conductors: '4C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'PLANT EMERGENCY SHUTDOWN TO GCC -1',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:9', toTerminal: '+GCC1-XD3:127', toLocation: '=MCC+GCC1', functionText: 'PLANT EMERGENCY SHUTDOWN TO GCC -1' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:10', toTerminal: '+GCC1-XD3:128', toLocation: '=MCC+GCC1', functionText: '=' },
      { core: '3', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:11', toTerminal: '+GCC1-XD3:129', toLocation: '=MCC+GCC1', functionText: 'SPARE' },
      { core: '4', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:12', toTerminal: '+GCC1-XD3:130', toLocation: '=MCC+GCC1', functionText: '=' }
    ]
  },
  {
    id: 'CMCC-11', cabinet: 'CMCC', page: 11, cableTag: '-CMCCW08', conductors: '4C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'PLANT EMERGENCY SHUTDOWN TO GCC -2',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:13', toTerminal: '+GCC2-XD3:127', toLocation: '=MCC+GCC2', functionText: 'PLANT EMERGENCY SHUTDOWN TO GCC -2' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:14', toTerminal: '+GCC2-XD3:128', toLocation: '=MCC+GCC2', functionText: '=' },
      { core: '3', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:15', toTerminal: '+GCC2-XD3:129', toLocation: '=MCC+GCC2', functionText: 'SPARE' },
      { core: '4', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:16', toTerminal: '+GCC2-XD3:130', toLocation: '=MCC+GCC2', functionText: '=' }
    ]
  },
  {
    id: 'CMCC-12', cabinet: 'CMCC', page: 12, cableTag: '-CMCCW09', conductors: '4C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'PLANT EMERGENCY SHUTDOWN TO GCC -3',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:17', toTerminal: '+GCC3-XD3:127', toLocation: '=MCC+GCC3', functionText: 'PLANT EMERGENCY SHUTDOWN TO GCC -3' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:18', toTerminal: '+GCC3-XD3:128', toLocation: '=MCC+GCC3', functionText: '=' },
      { core: '3', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:19', toTerminal: '+GCC3-XD3:129', toLocation: '=MCC+GCC3', functionText: 'SPARE' },
      { core: '4', fromLocation: '=MCC+CMCC', fromTerminal: '-XD0.3:20', toTerminal: '+GCC3-XD3:130', toLocation: '=MCC+GCC3', functionText: '=' }
    ]
  },
  {
    id: 'CMCC-13', cabinet: 'CMCC', page: 13, cableTag: '-CMPCW01', conductors: '4C', crossSection: '25 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO AIR COMPRESSOR (WORKING)',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD1.0:1', toTerminal: '+COMP1-T1:1', toLocation: '=MCC+COMP1', functionText: "415V AC SUPPLY 'L1' TO AIR COMPRESSOR (WORKING)" },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD1.0:2', toTerminal: '+COMP1-T1:2', toLocation: '=MCC+COMP1', functionText: "415V AC SUPPLY 'L2' TO AIR COMPRESSOR (WORKING)" },
      { core: '3', fromLocation: '=MCC+CMCC', fromTerminal: '-XD1.0:3', toTerminal: '+COMP1-T1:3', toLocation: '=MCC+COMP1', functionText: "415V AC SUPPLY 'L3' TO AIR COMPRESSOR (WORKING)" },
      { core: '4', fromLocation: '=MCC+CMCC', fromTerminal: '-XD1.0:4', toTerminal: '+COMP1-T1:4', toLocation: '=MCC+COMP1', functionText: "415V AC SUPPLY 'N' TO AIR COMPRESSOR (WORKING)" }
    ]
  },
  {
    id: 'CMCC-14', cabinet: 'CMCC', page: 14, cableTag: '-CMPCW02', conductors: '4C', crossSection: '25 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO AIR COMPRESSOR (STANDBY)',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD2.0:1', toTerminal: '+COMP2-T1:1', toLocation: '=MCC+COMP2', functionText: "415V AC SUPPLY 'L1' TO AIR COMPRESSOR (STANDBY)" },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD2.0:2', toTerminal: '+COMP2-T1:2', toLocation: '=MCC+COMP2', functionText: "415V AC SUPPLY 'L2' TO AIR COMPRESSOR (STANDBY)" },
      { core: '3', fromLocation: '=MCC+CMCC', fromTerminal: '-XD2.0:3', toTerminal: '+COMP2-T1:3', toLocation: '=MCC+COMP2', functionText: "415V AC SUPPLY 'L3' TO AIR COMPRESSOR (STANDBY)" },
      { core: '4', fromLocation: '=MCC+CMCC', fromTerminal: '-XD2.0:4', toTerminal: '+COMP2-T1:4', toLocation: '=MCC+COMP2', functionText: "415V AC SUPPLY 'N' TO AIR COMPRESSOR (STANDBY)" }
    ]
  },
  {
    id: 'CMCC-15', cabinet: 'CMCC', page: 15, cableTag: '-CMPCW04', conductors: '3C', crossSection: '4 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO WEATHER STATION',
    cores: [
      { core: 'BK', fromLocation: '=MCC+CMCC', fromTerminal: '-XD7.0:1', toTerminal: '+WS-T1:1', toLocation: '=MCC+WS', functionText: '230V AC SUPPLY L1' },
      { core: 'GY', fromLocation: '=MCC+CMCC', fromTerminal: '-XD7.0:2', toTerminal: '+WS-T1:2', toLocation: '=MCC+WS', functionText: '230V AC SUPPLY N' }
    ]
  },
  {
    id: 'CMCC-16', cabinet: 'CMCC', page: 16, cableTag: '-CMPCW05', conductors: '3C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO UCC-1',
    cores: [
      { core: 'BN', fromLocation: '=MCC+CMCC', fromTerminal: '-XD8.0:1', toTerminal: '+UCC1-XD1:1', toLocation: '=MCC+UCC1', functionText: '230V AC SUPPLY L1' },
      { core: 'GY', fromLocation: '=MCC+CMCC', fromTerminal: '-XD8.0:2', toTerminal: '+UCC1-XD1:2', toLocation: '=MCC+UCC1', functionText: '230V AC SUPPLY N' }
    ]
  },
  {
    id: 'CMCC-17', cabinet: 'CMCC', page: 17, cableTag: '-CMPCW07', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '415V AC SUPPLY TO BCC-2, BATTERY CHARGER-2',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD5.0:1', toTerminal: '+BCC2-XD2.0:1', toLocation: '=MCC+BCC2', functionText: '415V AC SUPPLY L1' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD5.0:2', toTerminal: '+BCC2-XD2.0:2', toLocation: '=MCC+BCC2', functionText: '415V AC SUPPLY L2' },
      { core: '3', fromLocation: '=MCC+CMCC', fromTerminal: '-XD5.0:3', toTerminal: '+BCC2-XD2.0:3', toLocation: '=MCC+BCC2', functionText: '415V AC SUPPLY L3' },
      { core: '4', fromLocation: '=MCC+CMCC', fromTerminal: '-XD5.0:4', toTerminal: '+BCC2-XD2.0:4', toLocation: '=MCC+BCC2', functionText: '415V AC SUPPLY N' }
    ]
  },
  {
    id: 'CMCC-18', cabinet: 'CMCC', page: 18, cableTag: '-CMPCW08', conductors: '3C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO CONTROL AIR MODULE-1',
    cores: [
      { core: '1', fromLocation: '=MCC+CAM1', fromTerminal: '+CAM1-XD1:1', toTerminal: '-XD9.0:1', toLocation: '=MCC+CMCC', functionText: '230V AC SUPPLY L' },
      { core: '2', fromLocation: '=MCC+CAM1', fromTerminal: '+CAM1-XD1:2', toTerminal: '-XD9.0:2', toLocation: '=MCC+CMCC', functionText: '230V AC SUPPLY N' }
    ]
  },
  {
    id: 'CMCC-19', cabinet: 'CMCC', page: 19, cableTag: '-CMPCW09', conductors: '3C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO CONTROL AIR MODULE-2',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD10.0:1', toTerminal: '+CAM2-XD1:1', toLocation: '=MCC+CAM2', functionText: '230V AC SUPPLY, L' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD10.0:2', toTerminal: '+CAM2-XD1:2', toLocation: '=MCC+CAM2', functionText: '230V AC SUPPLY, N' }
    ]
  },
  {
    id: 'CMCC-20', cabinet: 'CMCC', page: 20, cableTag: '-CMPCW10', conductors: '3C', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '230V AC SUPPLY TO CONTROL AIR MODULE-3',
    cores: [
      { core: '1', fromLocation: '=MCC+CMCC', fromTerminal: '-XD6.0:1', toTerminal: '+CAM3-XD1:1', toLocation: '=MCC+CAM3', functionText: '230V AC SUPPLY L1' },
      { core: '2', fromLocation: '=MCC+CMCC', fromTerminal: '-XD6.0:2', toTerminal: '+CAM3-XD1:2', toLocation: '=MCC+CAM3', functionText: '230V AC SUPPLY N' }
    ]
  }
];

export const BCC_TERMINATION_SPECS: CableTerminationSpec[] = [
  {
    id: 'BCC-4', cabinet: 'BCC', page: 4, cableTag: '-B1W111A', conductors: '4C x', crossSection: '6 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO CONTROL PLC OF ECC - 1',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:1', toTerminal: '+ECC1-X1:1', toLocation: '=B1+ECC1', functionText: '24V DC SUPPLY TO CONTROL PLC OF ECC - 1 (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:2', toTerminal: '+ECC1-X1:2', toLocation: '=B1+ECC1', functionText: '24V DC SUPPLY TO CONTROL PLC OF ECC - 1 (-VE)' }
    ]
  },
  {
    id: 'BCC-5', cabinet: 'BCC', page: 5, cableTag: '-B2W111A', conductors: '4C x', crossSection: '6 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO CONTROL PLC OF ECC - 2',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:1', toTerminal: '+ECC2-X1:1', toLocation: '=B1+ECC2', functionText: '24V DC SUPPLY TO CONTROL PLC OF ECC - 2 (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:2', toTerminal: '+ECC2-X1:2', toLocation: '=B1+ECC2', functionText: '24V DC SUPPLY TO CONTROL PLC OF ECC - 2 (-VE)' }
    ]
  },
  {
    id: 'BCC-6', cabinet: 'BCC', page: 6, cableTag: '-BC1W01', conductors: '2C x', crossSection: '4 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO GCC - 1',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:7', toTerminal: '+GCC1-XD0:1', toLocation: '=B1+GCC1', functionText: '24V DC SUPPLY (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:8', toTerminal: '+GCC1-XD0:2', toLocation: '=B1+GCC1', functionText: '24V DC SUPPLY (-VE)' }
    ]
  },
  {
    id: 'BCC-7', cabinet: 'BCC', page: 7, cableTag: '-BC1W03', conductors: '2C x', crossSection: '6 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO EMCC - 1',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:11', toTerminal: '+EMCC1-XD0.2:1', toLocation: '=B1+EMCC1', functionText: '24V DC SUPPLY (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:12', toTerminal: '+EMCC1-XD0.2:2', toLocation: '=B1+EMCC1', functionText: '24V DC SUPPLY (-VE)' }
    ]
  },
  {
    id: 'BCC-8', cabinet: 'BCC', page: 8, cableTag: '-BC1W04', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO EXPLOSION RELIEF VALVE',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:21', toTerminal: '+ERV-T1:1', toLocation: '=B1+ERV', functionText: '24V DC SUPPLY (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:22', toTerminal: '+ERV-T1:2', toLocation: '=B1+ERV', functionText: '24V DC SUPPLY (-VE)' }
    ]
  },
  {
    id: 'BCC-9', cabinet: 'BCC', page: 9, cableTag: '-BC1W05', conductors: '4C x', crossSection: '6.0 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO RADIATOR 1, JB -2 ( ETHERNET SWITCH )',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:23', toTerminal: '+RAD1JB2-T1:1', toLocation: '=B1+RAD1JB2', functionText: '24V SC SUPPLY TO RAD JB ETHERNET SWITCH (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD1.3:24', toTerminal: '+RAD1JB2-T1:2', toLocation: '=B1+RAD1JB2', functionText: '24V SC SUPPLY TO RAD JB ETHERNET SWITCH (-VE)' }
    ]
  },
  {
    id: 'BCC-10', cabinet: 'BCC', page: 10, cableTag: '-BC2W01', conductors: '2C x', crossSection: '4 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO GCC - 2',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:7', toTerminal: '+GCC2-XD0:1', toLocation: '=B1+GCC2', functionText: '24V DC SUPPLY (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:8', toTerminal: '+GCC2-XD0:2', toLocation: '=B1+GCC2', functionText: '24V DC SUPPLY (-VE)' }
    ]
  },
  {
    id: 'BCC-11', cabinet: 'BCC', page: 11, cableTag: '-BC2W03', conductors: '2C x', crossSection: '6 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO EMCC - 2',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:11', toTerminal: '+EMCC2-XD0.2:1', toLocation: '=B1+EMCC2', functionText: '24V DC SUPPLY (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:12', toTerminal: '+EMCC2-XD0.2:2', toLocation: '=B1+EMCC2', functionText: '24V DC SUPPLY (-VE)' }
    ]
  },
  {
    id: 'BCC-12', cabinet: 'BCC', page: 12, cableTag: '-BC2W04', conductors: '2C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO EXPLOSION RELIEF VALVE',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:21', toTerminal: '+ERV-T1:+Ve', toLocation: '=B1+ERV', functionText: '24V DC SUPPLY (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:22', toTerminal: '+ERV-T1:-Ve', toLocation: '=B1+ERV', functionText: '24V DC SUPPLY (-VE)' }
    ]
  },
  {
    id: 'BCC-13', cabinet: 'BCC', page: 13, cableTag: '-BC2W05', conductors: '4C x', crossSection: '6.0 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO RADIATOR 2 JB -2 ( ETHERNET SWITCH )',
    cores: [
      { core: '1', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:23', toTerminal: '+RAD2JB2-T1:1', toLocation: '=B1+RAD2JB2', functionText: '24V SC SUPPLY TO RAD JB ETHERNET SWITCH (+VE)' },
      { core: '2', fromLocation: '=B1+BCC1', fromTerminal: '-XD2.3:24', toTerminal: '+RAD2JB2-T1:2', toLocation: '=B1+RAD2JB2', functionText: '24V SC SUPPLY TO RAD JB ETHERNET SWITCH (-VE)' }
    ]
  }
];

export const UCC_TERMINATION_SPECS: CableTerminationSpec[] = [
  {
    id: 'UCC-4', cabinet: 'UCC', page: 4, cableTag: '-BC4W01', conductors: '2C x', crossSection: '4 mm²', cableType: '2XWY',
    functionText: '24V DC SUPPLY TO UCC',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD0:1', toTerminal: '=B1+BCC1-XD1.3:9', toLocation: '=B1+BCC1', functionText: '24V DC ( +Ve ) POWER SUPPLY FROM BCC' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD0:2', toTerminal: '=B1+BCC1-XD1.3:10', toLocation: '=B1+BCC1', functionText: '24V DC ( -Ve ) POWER SUPPLY FROM BCC' }
    ]
  },
  {
    id: 'UCC-5', cabinet: 'UCC', page: 5, cableTag: '-U1W02', conductors: '2P X 2C X', crossSection: '1.5 mm²', cableType: 'TW-SH',
    functionText: 'MV SWITCHGEAR GEN. LINE PT 33KV/110V',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:9', toTerminal: '+MAINS1-T1:9', toLocation: '=U1+MAINS1', functionText: 'MV SWITCHGEAR GEN. LINE PT 33KV/110V L1' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:10', toTerminal: '+MAINS1-T1:10', toLocation: '=U1+MAINS1', functionText: 'MV SWITCHGEAR GEN. LINE PT 33KV/110V L2' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:11', toTerminal: '+MAINS1-T1:11', toLocation: '=U1+MAINS1', functionText: 'MV SWITCHGEAR GEN. LINE PT 33KV/110V L3' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:12', toTerminal: '+MAINS1-T1:12', toLocation: '=U1+MAINS1', functionText: 'MV SWITCHGEAR GEN. LINE PT 33KV/110V N' }
    ]
  },
  {
    id: 'UCC-6', cabinet: 'UCC', page: 6, cableTag: '-U1W03', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'PROTECTION CT TO SYNCHRONIZING RELAY FROM MAINS INCOMER PANEL - 1',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:1', toTerminal: '+MAINS1-T1:1', toLocation: '=U1+MAINS1', functionText: 'XXX/A, CORE 1 PROTECTION CT FROM GEN JB L1' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:2', toTerminal: '+MAINS1-T1:2', toLocation: '=U1+MAINS1', functionText: 'XXX/1A, CORE 1 PROTECTION CT FROM GEN JB L2' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:3', toTerminal: '+MAINS1-T1:3', toLocation: '=U1+MAINS1', functionText: 'XXX/1A, CORE 1 PROTECTION CT FROM GEN JB L3' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:4', toTerminal: '+MAINS1-T1:4', toLocation: '=U1+MAINS1', functionText: 'XXX/1A, CORE 1 PROTECTION CT FROM GEN JB N' }
    ]
  },
  {
    id: 'UCC-7', cabinet: 'UCC', page: 7, cableTag: '-U1W04', conductors: '4C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'MEASURING CT TO MULTIFUNCTIONAL METER FROM MAINS INCOMER PANEL - 1',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:9', toTerminal: '+MAINS1-T1:5', toLocation: '=U1+MAINS1', functionText: 'MEASURING CT FROM MAINS INCOMER PANEL, L1' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:10', toTerminal: '+MAINS1-T1:6', toLocation: '=U1+MAINS1', functionText: 'MEASURING CT FROM MAINS INCOMER PANEL, L2' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:11', toTerminal: '+MAINS1-T1:7', toLocation: '=U1+MAINS1', functionText: 'MEASURING CT FROM MAINS INCOMER PANEL, L3' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD6:12', toTerminal: '+MAINS1-T1:8', toLocation: '=U1+MAINS1', functionText: 'MEASURING CT FROM MAINS INCOMER PANEL, N' }
    ]
  },
  {
    id: 'UCC-8', cabinet: 'UCC', page: 8, cableTag: '-U1W05', conductors: '6C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GRID CB OPEN & CLOSE STATUS FROM MAINS INCOMER PANEL - 1',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:1', toTerminal: '+MAINS1-T1:13', toLocation: '=U1+MAINS1', functionText: 'GRID CB STATUS ( COMMON )' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:2', toTerminal: '+MAINS1-T1:14', toLocation: '=U1+MAINS1', functionText: 'GRID CB OPEN STATUS' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:3', toTerminal: '+MAINS1-T1:15', toLocation: '=U1+MAINS1', functionText: 'GRID CB STATUS ( COMMON )' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:4', toTerminal: '+MAINS1-T1:16', toLocation: '=U1+MAINS1', functionText: 'GRID CB CLOSE STATUS' }
    ]
  },
  {
    id: 'UCC-9', cabinet: 'UCC', page: 9, cableTag: '-U1W06', conductors: '6C x', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GRID CB OPEN & CLOSE COMMAND & NO VOLT COMMAND TO MAINS INCOMER PANEL - 1',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:5', toTerminal: '+MAINS1-T1:17', toLocation: '=U1+MAINS1', functionText: 'GRID CB CLOSING SIGNAL ( POTENTIAL FREE )' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:6', toTerminal: '+MAINS1-T1:18', toLocation: '=U1+MAINS1', functionText: 'GRID CB CLOSING SIGNAL ( POTENTIAL FREE )' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:7', toTerminal: '+MAINS1-T1:19', toLocation: '=U1+MAINS1', functionText: 'GRID CB OPEN SIGNAL ( POTENTIAL FREE )' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:8', toTerminal: '+MAINS1-T1:20', toLocation: '=U1+MAINS1', functionText: 'GRID CB OPEN SIGNAL ( POTENTIAL FREE )' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:9', toTerminal: '+MAINS1-T1:21', toLocation: '=U1+MAINS1', functionText: 'GRID CB NO VOLT SIGNAL ( POTENTIAL FREE )' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:10', toTerminal: '+MAINS1-T1:22', toLocation: '=U1+MAINS1', functionText: 'GRID CB NO VOLT SIGNAL ( POTENTIAL FREE )' }
    ]
  },
  {
    id: 'UCC-10', cabinet: 'UCC', page: 10, cableTag: '-U1W07', conductors: '6C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GRID CB -1, PT MCB TRIP, MASTER TRIP & PROTECTION RELAY HEALTHY STATUS',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:15', toTerminal: '+MAINS1-T1:27', toLocation: '=U1+MAINS1', functionText: 'PT MCB TRIP' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:16', toTerminal: '+MAINS1-T1:28', toLocation: '=U1+MAINS1', functionText: 'PT MCB TRIP' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:17', toTerminal: '+MAINS1-T1:29', toLocation: '=U1+MAINS1', functionText: 'MASTER TRIP ACTIVATED' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:18', toTerminal: '+MAINS1-T1:30', toLocation: '=U1+MAINS1', functionText: 'MASTER TRIP ACTIVATED' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:19', toTerminal: '+MAINS1-T1:31', toLocation: '=U1+MAINS1', functionText: 'PROTECTION RELAY HEALTHY STATUS' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:20', toTerminal: '+MAINS1-T1:32', toLocation: '=U1+MAINS1', functionText: 'PROTECTION RELAY HEALTHY STATUS' }
    ]
  },
  {
    id: 'UCC-11', cabinet: 'UCC', page: 11, cableTag: '-U1W08', conductors: '4C X', crossSection: '2.5 mm²', cableType: '2XWY',
    functionText: 'GRID CB SERVICE POSITION & EARTH SWITCH NOT OPERATED SIGNAL',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:11', toTerminal: '+MAINS1-T1:23', toLocation: '=U1+MAINS1', functionText: 'GRID CB SERVICE POSITION FEEDBACK' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:12', toTerminal: '+MAINS1-T1:24', toLocation: '=U1+MAINS1', functionText: 'GRID CB SERVICE POSITION FEEDBACK' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:13', toTerminal: '+MAINS1-T1:25', toLocation: '=U1+MAINS1', functionText: 'GRID CB ERATH SWITCH OPERATED' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD9:14', toTerminal: '+MAINS1-T1:26', toLocation: '=U1+MAINS1', functionText: 'GRID CB ERATH SWITCH OPERATED' }
    ]
  },
  {
    id: 'UCC-12', cabinet: 'UCC', page: 12, cableTag: '-U1W09', conductors: '2P X 2C X', crossSection: '2.5 mm²', cableType: 'TW-SH',
    functionText: 'MV SWITCHGEAR BUS PT SUPPLY 33KV/110V',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:13', toTerminal: '+BPT1-T1:1', toLocation: '=U1+BPT1', functionText: 'MV SWITCHGEAR BUS PT SUPPLY 33KV/110V L1' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:14', toTerminal: '+BPT1-T1:2', toLocation: '=U1+BPT1', functionText: 'MV SWITCHGEAR BUS PT SUPPLY 33KV/110V L2' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:15', toTerminal: '+BPT1-T1:3', toLocation: '=U1+BPT1', functionText: 'MV SWITCHGEAR BUS PT SUPPLY 33KV/110V L3' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD7:16', toTerminal: '+BPT1-T1:4', toLocation: '=U1+BPT1', functionText: 'MV SWITCHGEAR BUS PT SUPPLY 33KV/110V N' }
    ]
  },
  {
    id: 'UCC-13', cabinet: 'UCC', page: 13, cableTag: '-U1W10', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'FREQUENCY & VOLTAGE UP AND DOWN SIGNAL TO GCC - 1',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:7', toTerminal: '=G1+GCC1-XD2:7', toLocation: '=G1+GCC1', functionText: 'FREQUENCY UP' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:8', toTerminal: '=G1+GCC1-XD2:8', toLocation: '=G1+GCC1', functionText: 'FREQUENCY UP' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:9', toTerminal: '=G1+GCC1-XD2:9', toLocation: '=G1+GCC1', functionText: 'FREQUENCY DOWN' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:10', toTerminal: '=G1+GCC1-XD2:10', toLocation: '=G1+GCC1', functionText: 'FREQUENCY DOWN' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:11', toTerminal: '=G1+GCC1-XD2:11', toLocation: '=G1+GCC1', functionText: 'VOLTAGE UP' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:12', toTerminal: '=G1+GCC1-XD2:12', toLocation: '=G1+GCC1', functionText: 'VOLTAGE UP' },
      { core: '7', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:13', toTerminal: '=G1+GCC1-XD2:13', toLocation: '=G1+GCC1', functionText: 'VOLTAGE DOWN' },
      { core: '8', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:14', toTerminal: '=G1+GCC1-XD2:14', toLocation: '=G1+GCC1', functionText: 'VOLTAGE DOWN' }
    ]
  },
  {
    id: 'UCC-14', cabinet: 'UCC', page: 14, cableTag: '-U1W11', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'FREQUENCY & VOLTAGE UP AND DOWN SIGNAL TO GCC - 2',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:21', toTerminal: '+GCC2-XD2:7', toLocation: '=U1+GCC2', functionText: 'FREQUENCY UP' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:22', toTerminal: '+GCC2-XD2:8', toLocation: '=U1+GCC2', functionText: 'FREQUENCY UP' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:23', toTerminal: '+GCC2-XD2:9', toLocation: '=U1+GCC2', functionText: 'FREQUENCY DOWN' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:24', toTerminal: '+GCC2-XD2:10', toLocation: '=U1+GCC2', functionText: 'FREQUENCY DOWN' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:25', toTerminal: '+GCC2-XD2:11', toLocation: '=U1+GCC2', functionText: 'VOLTAGE UP' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:26', toTerminal: '+GCC2-XD2:12', toLocation: '=U1+GCC2', functionText: 'VOLTAGE UP' },
      { core: '7', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:27', toTerminal: '+GCC2-XD2:13', toLocation: '=U1+GCC2', functionText: 'VOLTAGE DOWN' },
      { core: '8', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:28', toTerminal: '+GCC2-XD2:14', toLocation: '=U1+GCC2', functionText: 'VOLTAGE DOWN' }
    ]
  },
  {
    id: 'UCC-15', cabinet: 'UCC', page: 15, cableTag: '-U1W12', conductors: '8C x', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'FREQUENCY & VOLTAGE UP AND DOWN SIGNAL TO GCC - 3',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:35', toTerminal: '+GCC3-XD2:7', toLocation: '=U1+GCC3', functionText: 'FREQUENCY UP' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:36', toTerminal: '+GCC3-XD2:8', toLocation: '=U1+GCC3', functionText: 'FREQUENCY UP' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:37', toTerminal: '+GCC3-XD2:9', toLocation: '=U1+GCC3', functionText: 'FREQUENCY DOWN' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:38', toTerminal: '+GCC3-XD2:10', toLocation: '=U1+GCC3', functionText: 'FREQUENCY DOWN' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:39', toTerminal: '+GCC3-XD2:11', toLocation: '=U1+GCC3', functionText: 'VOLTAGE UP' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:40', toTerminal: '+GCC3-XD2:12', toLocation: '=U1+GCC3', functionText: 'VOLTAGE UP' },
      { core: '7', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:41', toTerminal: '+GCC3-XD2:13', toLocation: '=U1+GCC3', functionText: 'VOLTAGE DOWN' },
      { core: '8', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:42', toTerminal: '+GCC3-XD2:14', toLocation: '=U1+GCC3', functionText: 'VOLTAGE DOWN' }
    ]
  },
  {
    id: 'UCC-16', cabinet: 'UCC', page: 16, cableTag: '-U1W13', conductors: '8C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'SYSTEM SYNC ENABLE, GRID CB CLOSE & 33KV DEAD BUS STATUS TO GCC - 1',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:1', toTerminal: '=G1+GCC1-XD2:1', toLocation: '=G1+GCC1', functionText: 'SYSTEM SYNC. ENABLE' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:2', toTerminal: '=G1+GCC1-XD2:2', toLocation: '=G1+GCC1', functionText: 'SYSTEM SYNC. ENABLE' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:3', toTerminal: '=G1+GCC1-XD2:3', toLocation: '=G1+GCC1', functionText: 'GRID CB CLOSE STATUS' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:4', toTerminal: '=G1+GCC1-XD2:4', toLocation: '=G1+GCC1', functionText: 'GRID CB CLOSE STATUS' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:5', toTerminal: '=G1+GCC1-XD2:5', toLocation: '=G1+GCC1', functionText: '33KV DEAD BUS RELAY STATUS' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:6', toTerminal: '=G1+GCC1-XD2:6', toLocation: '=G1+GCC1', functionText: '33KV DEAD BUS RELAY STATUS' }
    ]
  },
  {
    id: 'UCC-17', cabinet: 'UCC', page: 17, cableTag: '-U1W14', conductors: '8C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'SYSTEM SYNC ENABLE, GRID CB CLOSE & 33KV DEAD BUS STATUS TO GCC - 2',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:15', toTerminal: '+GCC2-XD2:1', toLocation: '=U1+GCC2', functionText: 'GRID CB CLOSE STATUS' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:16', toTerminal: '+GCC2-XD2:2', toLocation: '=U1+GCC2', functionText: 'GRID CB CLOSE STATUS' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:17', toTerminal: '+GCC2-XD2:3', toLocation: '=U1+GCC2', functionText: 'SYSTEM SYNC. ENABLE' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:18', toTerminal: '+GCC2-XD2:4', toLocation: '=U1+GCC2', functionText: 'SYSTEM SYNC. ENABLE' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:19', toTerminal: '+GCC2-XD2:5', toLocation: '=U1+GCC2', functionText: '33KV DEAD BUS RELAY STATUS' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:20', toTerminal: '+GCC2-XD2:6', toLocation: '=U1+GCC2', functionText: '33KV DEAD BUS RELAY STATUS' }
    ]
  },
  {
    id: 'UCC-18', cabinet: 'UCC', page: 18, cableTag: '-U1W15', conductors: '8C X', crossSection: '1.5 mm²', cableType: '2XWY',
    functionText: 'SYSTEM SYNC ENABLE, GRID CB CLOSE & 33KV DEAD BUS STATUS TO GCC - 3',
    cores: [
      { core: '1', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:29', toTerminal: '+GCC3-XD2:1', toLocation: '=U1+GCC3', functionText: 'GRID CB CLOSE STATUS' },
      { core: '2', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:30', toTerminal: '+GCC3-XD2:2', toLocation: '=U1+GCC3', functionText: 'GRID CB CLOSE STATUS' },
      { core: '3', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:31', toTerminal: '+GCC3-XD2:3', toLocation: '=U1+GCC3', functionText: 'SYSTEM SYNC. ENABLE' },
      { core: '4', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:32', toTerminal: '+GCC3-XD2:4', toLocation: '=U1+GCC3', functionText: 'SYSTEM SYNC. ENABLE' },
      { core: '5', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:33', toTerminal: '+GCC3-XD2:5', toLocation: '=U1+GCC3', functionText: '33KV DEAD BUS RELAY STATUS' },
      { core: '6', fromLocation: '=U1+UCC1', fromTerminal: '-XD2:34', toTerminal: '+GCC3-XD2:6', toLocation: '=U1+GCC3', functionText: '33KV DEAD BUS RELAY STATUS' }
    ]
  }
];

export const ALL_TERMINATION_SPECS: CableTerminationSpec[] = [
  ...GCC_TERMINATION_SPECS,
  ...EMCC_TERMINATION_SPECS,
  ...CMCC_TERMINATION_SPECS,
  ...BCC_TERMINATION_SPECS,
  ...UCC_TERMINATION_SPECS
];
