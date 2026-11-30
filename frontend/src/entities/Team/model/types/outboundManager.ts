/** Payload from outbound managers external API (via backend proxy). */
export type OutboundManagerData = {
  /** Upstream typo — first name */
  firtsName: string;
  lastName: string;
  avatar: string;
  telegram: string;
  insideId: number;
  department: string;
  position: string;
  tickets: number;
  login: string;
  email: string;
  amocrmID: number;
  overdueTasks: number;
  newLeads: number;
  fakt: number;
  /** Upstream typo — forecast */
  forcast: number;
  isActive: boolean;
  id: number;
  createdAt: string;
  updatedAt: string;
};
