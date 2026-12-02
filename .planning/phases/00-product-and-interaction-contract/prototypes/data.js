// SYNTHETIC DATA. Disposable Phase 00 prototype fixtures. Not inspection records, not the published WBT-S6 sample.
// Two registers (baseline = rev 2, incoming = rev 3) for synthetic assets SYN-T1 and SYN-T2.
// Cases are designed to exercise: long identifiers, ambiguity (same label, two assets; moved anchor), and missing context (no source row, unknown coverage).
window.SYN = (() => {
  const LONG = 'FRAME-0147/STIFFENER-PORT-AFT-OF-TRANSVERSE-BHD/PLATE-STRAKE-B/LOC-0012-LONGITUDINAL-GIRDER-WEB'
  // pointKey is shown as "asset / label". Long labels must wrap, never truncate.
  const points = [
    {id:'p01', asset:'SYN-T1', label:'A1'}, {id:'p02', asset:'SYN-T1', label:'A2'}, {id:'p03', asset:'SYN-T1', label:'A5'},
    {id:'p04', asset:'SYN-T1', label:'B3'}, {id:'p05', asset:'SYN-T1', label:'C7'}, {id:'p06', asset:'SYN-T1', label:'D2'},
    {id:'p07', asset:'SYN-T2', label:'A1'},                          // same label as p01 in a different asset (ambiguity)
    {id:'p08', asset:'SYN-T2', label:'A5'},                          // same label as p03
    {id:'p09', asset:'SYN-T2', label:'B1'}, {id:'p10', asset:'SYN-T2', label:'B4'},
    {id:'p11', asset:'SYN-T1', label:LONG},                           // very long identifier
    {id:'p12', asset:'SYN-T2', label:'C2'}, {id:'p13', asset:'SYN-T2', label:'C9'}, {id:'p14', asset:'SYN-T1', label:'E1'},
    {id:'p15', asset:'SYN-T1', label:'E4'}, {id:'p16', asset:'SYN-T2', label:'D6'}, {id:'p17', asset:'SYN-T1', label:'F3'},
    {id:'p18', asset:'SYN-T2', label:'F8'}, {id:'p19', asset:'SYN-T1', label:'G2'}, {id:'p20', asset:'SYN-T2', label:'G5'},
  ]
  // One observation per point per revision for brevity; history rows give earlier dates.
  // category values: added | changed | absent | outside | identity | reinterpreted | unmappable | same
  const changes = {
    p03: {cat:'changed',  base:{v:19.33, src:'baseline.csv', line:92, raw:'19.33'}, inc:{v:19.31, src:'incoming.csv', line:93, raw:'19.31'}, history:[['2016-07-01',19.97],['2018-08-21',19.33],['2025-03-04',19.31]], decision:'Open: two candidates (19.33, 19.31)'},
    p08: {cat:'changed',  base:{v:19.40, src:'baseline.csv', line:140, raw:'19.40'}, inc:{v:19.41, src:'incoming.csv', line:141, raw:'19.41'}, history:[['2017-02-10',19.70],['2025-03-04',19.41]], decision:'Open'},
    p07: {cat:'added',    base:null,                                                          inc:{v:18.95, src:'incoming.csv', line:12, raw:'18.95'}, history:[['2025-03-04',18.95]], decision:'None yet'},
    p10: {cat:'absent',   base:{v:19.10, src:'baseline.csv', line:77, raw:'19.10'}, inc:null, history:[['2019-05-02',19.10]], decision:'None', note:'Not present in incoming file (point and date inside declared coverage)'},
    p05: {cat:'outside',  base:{v:19.60, src:'baseline.csv', line:31, raw:'19.60'}, inc:null, history:[['2016-04-11',19.60]], decision:'None', note:'Not covered by incoming file (date outside 2025 coverage)'},
    p11: {cat:'identity', base:{v:19.22, src:'baseline.csv', line:55, raw:'19.22'}, inc:{v:19.22, src:'incoming.csv', line:56, raw:'19.22'}, history:[['2018-08-21',19.22],['2025-03-04',19.22]], decision:'Identity changed: needs review (record 920 moved)', note:'LONG IDENTIFIER'},
    p14: {cat:'reinterpreted', base:{v:19.80, src:'baseline.csv', line:20, raw:'0.7795 in'}, inc:{v:19.80, src:'incoming.csv', line:20, raw:'19.80 mm'}, history:[['2020-06-01',19.80]], decision:'Reinterpreted by mapping v2 (not a new measurement)'},
    p16: {cat:'unmappable', base:null, inc:{v:null, src:'incoming.csv', line:88, raw:'?? 19,4'}, history:[], decision:'Quarantined: ambiguous decimal separator', note:'Could not be compared'},
    p18: {cat:'changed',  base:{v:19.50, src:'baseline.csv', line:120, raw:'19.50'}, inc:{v:19.45, src:null, line:null, raw:'19.45'}, history:[['2021-01-05',19.50],['2025-03-04',19.45]], decision:'Open', note:'MISSING CONTEXT: incoming source row unavailable'},
  }
  return {points, changes, LONG,
    coverage:'all baseline points, 2025-01-01 to 2025-12-31 (declared)',
    request:{ibid:'REQ-SYN-0007'}}
})()
