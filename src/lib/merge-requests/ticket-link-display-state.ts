import type {
  MergeRequestLinkedMilestoneSummary,
  MergeRequestLinkedTicketSummary,
} from '@/components/merge-requests/mr-detail-screen/types';

export type TicketLinkDisplayState =
  | {
    kind: 'unlinked';
    emptyLabel: string;
  }
  | {
    kind: 'linked';
    ticketId: string;
    ticketLabel: string;
    ticketStatusLabel?: string;
    milestoneSummary?: MergeRequestLinkedMilestoneSummary;
  };

type ResolveTicketLinkDisplayStateInput = {
  ticketSummary?: MergeRequestLinkedTicketSummary;
  milestoneSummary?: MergeRequestLinkedMilestoneSummary;
  emptyLabel: string;
};

export const resolveTicketLinkDisplayState = ({
  ticketSummary,
  milestoneSummary,
  emptyLabel,
}: ResolveTicketLinkDisplayStateInput): TicketLinkDisplayState => {
  if (!ticketSummary) {
    return {
      kind: 'unlinked',
      emptyLabel,
    };
  }

  return {
    kind: 'linked',
    ticketId: ticketSummary.id,
    ticketLabel: ticketSummary.label ?? ticketSummary.id,
    ticketStatusLabel: ticketSummary.statusLabel,
    milestoneSummary,
  };
};
