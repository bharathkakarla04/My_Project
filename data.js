/**
 * data.js — Static transaction dataset for the 997 Reconciliation Platform.
 *
 * Each record represents one EDI 850 purchase order and its corresponding
 * 997 Functional Acknowledgment (if received).
 *
 * Fields:
 *   id       {string}        Internal row identifier
 *   isa      {string}        ISA control number of the original 850 interchange
 *   st02     {string}        ST02 transaction set control number (used in AK2)
 *   partner  {string}        Trading partner qualifier / name
 *   po       {string}        Purchase Order number (BEG02 equivalent)
 *   sent     {string}        Time the 850 was transmitted (HH:MM:SS)
 *   status   {'ACCEPTED'|'REJECTED'|'PENDING'}
 *   ak901    {string|null}   AK9-01 acknowledgment code ('A' = Accepted, 'R' = Rejected)
 *   ak202    {string|null}   AK2-02 transaction set control number echoed in the 997
 *   ackAt    {string|null}   Time the 997 was received (HH:MM:SS); null = not yet received
 *   errors   {Array}         Zero or more AK3/AK4 error objects (see below)
 *
 * Error object fields:
 *   seg      {string}  AK segment that reported the error (e.g. 'AK3', 'AK4')
 *   desc     {string}  Human-readable error description
 *   raw      {string}  Raw EDI segment string from the 997
 *   explain  {string}  Extended plain-English explanation for ops teams
 */

const TRANSACTIONS = [
  {
    id: 'T001', isa: '000000001', st02: '0001',
    partner: 'AO SMITH', po: 'PO-84721',
    sent: '08:14:32', status: 'ACCEPTED',
    ak901: 'A', ak202: '0001', ackAt: '08:16:01',
    errors: []
  },
  {
    id: 'T002', isa: '000000002', st02: '0002',
    partner: 'AS AMERICA', po: 'PO-84722',
    sent: '08:21:10', status: 'ACCEPTED',
    ak901: 'A', ak202: '0002', ackAt: '08:23:44',
    errors: []
  },
  {
    id: 'T003', isa: '000000003', st02: '0003',
    partner: 'NIBCO', po: 'PO-84723',
    sent: '08:45:00', status: 'REJECTED',
    ak901: 'R', ak202: '0003', ackAt: '08:47:12',
    errors: [
      {
        seg: 'AK3',
        desc: 'Invalid segment ID',
        raw: 'AK3*N9*5*010*007~',
        explain: "Segment N9 at position 5 of loop 010 is not recognized by the trading partner's translator."
      }
    ]
  },
  {
    id: 'T004', isa: '000000004', st02: '0004',
    partner: 'ASD LIGTHNING', po: 'PO-84724',
    sent: '09:02:18', status: 'ACCEPTED',
    ak901: 'A', ak202: '0004', ackAt: '09:04:50',
    errors: []
  },
  {
    id: 'T005', isa: '000000005', st02: '0005',
    partner: 'AMAZON-EDI', po: 'PO-84725',
    sent: '09:15:00', status: 'REJECTED',
    ak901: 'R', ak202: '0005', ackAt: '09:17:33',
    errors: [
      {
        seg: 'AK3',
        desc: 'Mandatory segment missing',
        raw: 'AK3*PID*12*020*022~',
        explain: 'Segment PID is required but was absent.'
      }
    ]
  },
  {
    id: 'T006', isa: '000000006', st02: '0006',
    partner: 'KROGER-EDI', po: 'PO-84726',
    sent: '07:10:00', status: 'PENDING',
    ak901: null, ak202: null, ackAt: null,
    errors: []
  },
  {
    id: 'T007', isa: '000000007', st02: '0007',
    partner: 'TARGET-EDI', po: 'PO-84727',
    sent: '09:40:22', status: 'ACCEPTED',
    ak901: 'A', ak202: '0007', ackAt: '09:42:11',
    errors: []
  },
  {
    id: 'T008', isa: '000000008', st02: '0008',
    partner: 'CVS-EDI', po: 'PO-84728',
    sent: '06:55:00', status: 'PENDING',
    ak901: null, ak202: null, ackAt: null,
    errors: []
  },
  {
    id: 'T009', isa: '000000009', st02: '0009',
    partner: 'COSTCO-EDI', po: 'PO-84729',
    sent: '10:05:44', status: 'REJECTED',
    ak901: 'R', ak202: '0009', ackAt: '10:07:22',
    errors: [
      {
        seg: 'AK4',
        desc: 'Invalid element value',
        raw: 'AK4*1*235*8~',
        explain: 'Element BEG01 has an invalid value.'
      }
    ]
  },
  {
    id: 'T010', isa: '000000010', st02: '0010',
    partner: 'AMAZON-EDI', po: 'PO-84730',
    sent: '10:22:01', status: 'PENDING',
    ak901: null, ak202: null, ackAt: null,
    errors: []
  }
];
