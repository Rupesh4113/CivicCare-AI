import type { AuthorityEntry, CivicCategory, RoutingRecommendation, SeverityLevel } from '@/types/civic';

export const VERIFIED_DUBAI_AUTHORITIES: AuthorityEntry[] = [
  {
    id: '11111111-1111-1111-1111-111111111101',
    authorityName: 'Dubai Municipality (DM)',
    category: 'Garbage and illegal dumping',
    serviceArea: 'Dubai, UAE',
    contactNumber: '800900',
    officialUrl: 'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
    referralInstructions:
      'Copy the CivicCare AI summary and submit via the Dubai Municipality 800900 contact centre (24/7), the official Dubai Municipality / DubaiNow app, or dm.gov.ae. Note: dm.gov.ae uses Cloudflare protection and may block VPNs or some non-UAE IPs—if blocked, call 800900 directly.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111102',
    authorityName: 'Dubai Municipality (DM)',
    category: 'Drainage and flooding',
    serviceArea: 'Dubai, UAE',
    contactNumber: '800900',
    officialUrl: 'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
    referralInstructions:
      'For stormwater drainage or standing water, call 800900 or report through the Dubai Municipality portal with exact area and photo evidence.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111103',
    authorityName: 'Dubai Municipality (DM)',
    category: 'Environmental pollution',
    serviceArea: 'Dubai, UAE',
    contactNumber: '800900',
    officialUrl: 'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
    referralInstructions:
      'Report air, odor, or waste pollution incidents via Dubai Municipality 800900 or the official DM contact page.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111104',
    authorityName: 'Dubai Municipality (DM)',
    category: 'Fallen trees and obstructions',
    serviceArea: 'Dubai, UAE',
    contactNumber: '800900',
    officialUrl: 'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
    referralInstructions:
      'Report fallen trees or public park/sidewalk obstructions to Dubai Municipality on 800900. If blocking active traffic lanes, also notify Dubai Police (901 / 999 for emergencies).',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111105',
    authorityName: 'Dubai Municipality (DM)',
    category: 'Other civic issues',
    serviceArea: 'Dubai, UAE',
    contactNumber: '800900',
    officialUrl: 'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
    referralInstructions:
      'Use Dubai Municipality 800900 or the official DM contact portal for general municipal civic requests.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111106',
    authorityName: 'Dubai Roads and Transport Authority (RTA)',
    category: 'Road damage and potholes',
    serviceArea: 'Dubai, UAE',
    contactNumber: '8009090',
    officialUrl: 'https://www.rta.ae/wps/portal/rta/ae/home/about-rta/contact-rta',
    referralInstructions:
      'Report road surface damage, potholes, or pavement hazards to RTA via 8009090 or the RTA Contact Portal.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111107',
    authorityName: 'Dubai Roads and Transport Authority (RTA)',
    category: 'Traffic sign and signal damage',
    serviceArea: 'Dubai, UAE',
    contactNumber: '8009090',
    officialUrl: 'https://www.rta.ae/wps/portal/rta/ae/home/about-rta/contact-rta',
    referralInstructions:
      'Report damaged traffic signs or malfunctioning signals immediately to RTA 8009090. For active intersection hazards, contact Dubai Police (999).',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111108',
    authorityName: 'Dubai Roads and Transport Authority (RTA)',
    category: 'Damaged public infrastructure',
    serviceArea: 'Dubai, UAE',
    contactNumber: '8009090',
    officialUrl: 'https://www.rta.ae/wps/portal/rta/ae/home/about-rta/contact-rta',
    referralInstructions:
      'Report bus shelter, pedestrian crossing, or roadside infrastructure damage to RTA 8009090 (or Dubai Municipality 800900 for park/municipal facilities).',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111109',
    authorityName: 'Dubai Electricity and Water Authority (DEWA)',
    category: 'Water leakage',
    serviceArea: 'Dubai, UAE',
    contactNumber: '991',
    officialUrl: 'https://www.dewa.gov.ae/en/consumer/contact-us',
    referralInstructions:
      'Report public water main leaks or urgent utility faults to DEWA Emergency at 991 or via the DEWA portal.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111110',
    authorityName: 'Dubai Electricity and Water Authority (DEWA)',
    category: 'Broken streetlights',
    serviceArea: 'Dubai, UAE',
    contactNumber: '991',
    officialUrl: 'https://www.dewa.gov.ae/en/consumer/contact-us',
    referralInstructions:
      'Report streetlight outages or exposed electrical poles to DEWA 991 (or RTA 8009090 for highway lighting).',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
  {
    id: '11111111-1111-1111-1111-111111111111',
    authorityName: 'Dubai Police',
    category: 'Public Safety / Emergency',
    serviceArea: 'Dubai, UAE',
    contactNumber: '999 / 901',
    officialUrl: 'https://www.dubaipolice.gov.ae/',
    referralInstructions:
      'For immediate life-safety hazards, exposed live wires, or major road obstructions, call 999 immediately. For non-emergency community safety issues, call 901.',
    verifiedAt: '2026-12-01',
    isActive: true,
  },
];

export function recommendAuthority(
  category: CivicCategory,
  severity: SeverityLevel,
  area: string,
  authorities: AuthorityEntry[] = VERIFIED_DUBAI_AUTHORITIES
): RoutingRecommendation {
  const active = authorities.filter((a) => a.isActive);
  const primary =
    active.find((a) => a.category === category) ??
    active.find((a) => a.category === 'Other civic issues') ??
    VERIFIED_DUBAI_AUTHORITIES[4];

  const police = active.find((a) => a.authorityName === 'Dubai Police');
  const isEmergencySafety =
    severity === 'Critical' &&
    (category === 'Traffic sign and signal damage' ||
      category === 'Fallen trees and obstructions' ||
      category === 'Broken streetlights' ||
      category === 'Road damage and potholes');

  return {
    primaryAuthority: primary,
    secondaryAuthority: isEmergencySafety ? police : undefined,
    reason: `Matched category "${category}" in ${area || 'Dubai, UAE'} to ${primary.authorityName} (verified ${primary.verifiedAt}).`,
    isEmergencySafetyNote: isEmergencySafety,
    distinctionNotice:
      'CivicCare AI provides assisted referral guidance only. Submitting here creates a CivicCare AI tracking record and does NOT automatically file an official government case unless an authorized API integration is connected.',
  };
}
