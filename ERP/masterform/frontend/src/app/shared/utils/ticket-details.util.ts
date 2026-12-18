export interface ParsedAccountTicketDetails {
  name: string | null;
  email: string | null;
  transferFacility: string | null;
  description: string;
}

const ACCOUNT_TICKET_REASONS = [
  'Account Activation',
  'Account Deactivation',
  'Account Reactivation',
  'Account Transfer',
  'Forgotten Log In Credentials (Email and Password)',
] as const;

const ACCOUNT_DETAIL_NAME_PREFIX = 'Name: ';
const ACCOUNT_DETAIL_EMAIL_PREFIX = 'Email: ';
const ACCOUNT_DETAIL_TRANSFER_PREFIX = 'Transfer Facility: ';

export function isAccountTicketReason(reason: string | null | undefined): boolean {
  return !!reason && (ACCOUNT_TICKET_REASONS as readonly string[]).includes(reason);
}

export function parseAccountTicketDetails(details: string | null | undefined): ParsedAccountTicketDetails {
  const raw = (details ?? '').trim();
  const parsed: ParsedAccountTicketDetails = {
    name: null,
    email: null,
    transferFacility: null,
    description: raw,
  };

  if (!raw) {
    return parsed;
  }

  const lines = raw.split('\n');
  let bodyStart = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];

    if (line.startsWith(ACCOUNT_DETAIL_NAME_PREFIX)) {
      parsed.name = line.slice(ACCOUNT_DETAIL_NAME_PREFIX.length).trim() || null;
      bodyStart = index + 1;
      continue;
    }

    if (line.startsWith(ACCOUNT_DETAIL_EMAIL_PREFIX)) {
      parsed.email = line.slice(ACCOUNT_DETAIL_EMAIL_PREFIX.length).trim() || null;
      bodyStart = index + 1;
      continue;
    }

    if (line.startsWith(ACCOUNT_DETAIL_TRANSFER_PREFIX)) {
      parsed.transferFacility = line.slice(ACCOUNT_DETAIL_TRANSFER_PREFIX.length).trim() || null;
      bodyStart = index + 1;
      continue;
    }

    if (!line.trim() && index <= bodyStart) {
      bodyStart = index + 1;
      continue;
    }

    if (parsed.name || parsed.email || parsed.transferFacility) {
      bodyStart = index;
      break;
    }
  }

  parsed.description = lines.slice(bodyStart).join('\n').trim();
  return parsed;
}

export function hasStructuredAccountTicketDetails(
  reason: string | null | undefined,
  details: string | null | undefined,
): boolean {
  if (!isAccountTicketReason(reason)) {
    return false;
  }

  const parsed = parseAccountTicketDetails(details);
  return !!(parsed.name || parsed.email || parsed.transferFacility);
}
