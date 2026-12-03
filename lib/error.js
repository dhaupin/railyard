'use strict'

// lib/error.js - the refusal vocabulary. Every railyard refusal is a
// registered, namespaced code (PRD 8.5, G10), so a caller reports it
// portably and govstruct's doctor can read it. Shape receipt: vant's
// lib/error.js (VantError + CODES + retry).
//
// railyard carries no package.json (it is a service), so this is plain
// CommonJS with zero dependencies - the same shape the battery uses.

const CODES = {
  // Input shape
  INPUT_INVALID: 'railyard_input_invalid',
  NOT_FOUND: 'railyard_not_found',

  // Registry
  REGISTRY_MISSING: 'railyard_registry_missing',
  REGISTRY_INVALID: 'railyard_registry_invalid',
  MOUNT_EXISTS: 'railyard_mount_exists',
  MOUNT_UNKNOWN: 'railyard_mount_unknown',
  TIER_UNKNOWN: 'railyard_tier_unknown',
  NAME_INVALID: 'railyard_name_invalid',
  RENAME_SPLIT: 'railyard_rename_split',

  // Gates
  DOCTOR_REFUSED: 'railyard_doctor_refused',
  SLOT_UNFILLED: 'railyard_slot_unfilled',
  LEDGER_INVALID: 'railyard_ledger_invalid',

  // Delegation (G5)
  GRANT_MISSING: 'railyard_grant_missing',
  GRANT_SPENT: 'railyard_grant_spent',
  GRANT_SCOPE: 'railyard_grant_scope',

  // Family (the canonical roster railyard governs)
  FAMILY_MISSING: 'railyard_family_missing',
  FAMILY_PACK_INVALID: 'railyard_family_pack_invalid',
  FAMILY_INVALID: 'railyard_family_invalid',
  FAMILY_ID_INVALID: 'railyard_family_id_invalid',
  FAMILY_UNKNOWN: 'railyard_family_unknown',
  FAMILY_EXISTS: 'railyard_family_exists',
  FAMILY_RENDER_FAILED: 'railyard_family_render_failed',

  // Connector / transport
  CONNECTOR_UNKNOWN: 'railyard_connector_unknown',
  CONNECTOR_UNAVAILABLE: 'railyard_connector_unavailable',
  TRANSPORT_FAILED: 'railyard_transport_failed',

  // Ops
  NOT_IMPLEMENTED: 'railyard_not_implemented',
  CONFIRM_REQUIRED: 'railyard_confirm_required',
}

const MESSAGES = {
  [CODES.INPUT_INVALID]: 'input is not valid for this verb',
  [CODES.NOT_FOUND]: 'the requested record does not exist',
  [CODES.REGISTRY_MISSING]: 'mounts/state.json is missing (the registry is the truth surface)',
  [CODES.REGISTRY_INVALID]: 'mounts/state.json does not parse or does not hold the registry shape',
  [CODES.MOUNT_EXISTS]: 'a mount with that name is already registered',
  [CODES.MOUNT_UNKNOWN]: 'no mount is registered under that name',
  [CODES.TIER_UNKNOWN]: 'that tier is not declared in the registry',
  [CODES.NAME_INVALID]: 'a mount name must be kebab-case (it is a directory key and a repo id)',
  [CODES.RENAME_SPLIT]: 'both the old and new id of a known rename are registered (a rename lands as one id, not two)',
  [CODES.DOCTOR_REFUSED]: 'a gate refused; nothing was written',
  [CODES.SLOT_UNFILLED]: 'a FORGE-TODO slot is unfilled (a placeholder is a failure, not a warning)',
  [CODES.LEDGER_INVALID]: 'mounts/npm.json is not self-consistent',
  [CODES.GRANT_MISSING]: 'this write needs a scoped grant (kind + scope)',
  [CODES.GRANT_SPENT]: 'the grant was already spent; a grant is single-use',
  [CODES.GRANT_SCOPE]: 'the grant scope does not cover this verb',
  [CODES.CONNECTOR_UNKNOWN]: 'no connector is registered under that name',
  [CODES.CONNECTOR_UNAVAILABLE]: 'the connector exists but is not usable here (missing tool or dependency)',
  [CODES.FAMILY_MISSING]: 'the family pack is missing (it is the canonical roster)',
  [CODES.FAMILY_PACK_INVALID]: 'the family pack manifest does not hold the /packs shape',
  [CODES.FAMILY_INVALID]: 'the family data does not hold the promised shape',
  [CODES.FAMILY_ID_INVALID]: 'a member id must be kebab-case and match its filename',
  [CODES.FAMILY_UNKNOWN]: 'no member is registered under that id',
  [CODES.FAMILY_EXISTS]: 'a member with that id is already in the family',
  [CODES.FAMILY_RENDER_FAILED]: 'the frame refused to render the family',
  [CODES.TRANSPORT_FAILED]: 'the transport call failed',
  [CODES.NOT_IMPLEMENTED]: 'this verb is declared but not implemented yet',
  [CODES.CONFIRM_REQUIRED]: 'this write changes the fleet; pass { confirm: true } to proceed',
}

// The kebab law the mount name and factory name share.
const KEBAB = /^[a-z0-9][a-z0-9-]*$/

// The tiers the registry declares today; a registry may widen this, and a
// caller may pass its own set. Kept here so a refusal names the law.
const TIERS = ['public', 'private', 'local']

class RailyardError extends Error {
  constructor(message, options = {}) {
    super(message || MESSAGES[options.code] || 'railyard refused')
    this.name = 'RailyardError'
    this.code = options.code || 'railyard_error'
    this.details = options.details || {}
    // A refusal is expected control flow, not a crash: mark it so a door can
    // serialize it without a stack dump.
    this.refusal = true
  }

  toJSON() {
    return { ok: false, error: { code: this.code, message: this.message, details: this.details } }
  }
}

function refuse(code, details = {}, message) {
  return new RailyardError(message || MESSAGES[code], { code, details })
}

function isRefusal(err) {
  return !!(err && err.refusal === true && typeof err.code === 'string')
}

// A refusal keeps its registered code; an unexpected error is wrapped so a
// door never leaks a raw stack as a "code".
function asRefusal(err, fallbackCode = CODES.TRANSPORT_FAILED) {
  if (isRefusal(err)) return err
  return new RailyardError(err && err.message ? err.message : String(err), {
    code: fallbackCode,
    details: { cause: err && err.name ? err.name : 'Error' },
  })
}

module.exports = { CODES, MESSAGES, KEBAB, TIERS, RailyardError, refuse, isRefusal, asRefusal }
