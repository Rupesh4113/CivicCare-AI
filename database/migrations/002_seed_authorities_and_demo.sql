-- CivicCare AI: Seed Verified Dubai Authorities Directory & Demo Marker
-- Note: Official channels are verified public referral endpoints; CivicCare AI does not claim direct API submission unless authorized.

INSERT INTO public.authority_directory (
  id, authority_name, category, service_area, contact_number, official_url, referral_instructions, verified_at, is_active
) VALUES
(
  '11111111-1111-1111-1111-111111111101',
  'Dubai Municipality (DM)',
  'Garbage and illegal dumping',
  'Dubai, UAE',
  '800900',
  'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
  'Copy the CivicCare AI summary and submit via the Dubai Municipality 800900 contact centre, DM portal, or official Dubai Municipality mobile app.',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111102',
  'Dubai Municipality (DM)',
  'Drainage and flooding',
  'Dubai, UAE',
  '800900',
  'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
  'For stormwater drainage or standing water, call 800900 or report through the Dubai Municipality portal with exact area and photo evidence.',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111103',
  'Dubai Municipality (DM)',
  'Environmental pollution',
  'Dubai, UAE',
  '800900',
  'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
  'Report air, odor, or waste pollution incidents via Dubai Municipality 800900 or the official DM contact page.',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111104',
  'Dubai Municipality (DM)',
  'Fallen trees and obstructions',
  'Dubai, UAE',
  '800900',
  'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
  'Report fallen trees or public park/sidewalk obstructions to Dubai Municipality on 800900. If blocking active traffic lanes, also notify Dubai Police (901 / 999 for emergencies).',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111105',
  'Dubai Municipality (DM)',
  'Other civic issues',
  'Dubai, UAE',
  '800900',
  'https://www.dm.gov.ae/contact/dubai-municipality-head-office/',
  'Use Dubai Municipality 800900 or the official DM contact portal for general municipal civic requests.',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111106',
  'Dubai Roads and Transport Authority (RTA)',
  'Road damage and potholes',
  'Dubai, UAE',
  '8009090',
  'https://www.rta.ae/wps/portal/rta/ae/home/about-rta/contact-rta',
  'Report road surface damage, potholes, or pavement hazards to RTA via 8009090 or the RTA Contact Portal.',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111107',
  'Dubai Roads and Transport Authority (RTA)',
  'Traffic sign and signal damage',
  'Dubai, UAE',
  '8009090',
  'https://www.rta.ae/wps/portal/rta/ae/home/about-rta/contact-rta',
  'Report damaged traffic signs or malfunctioning signals immediately to RTA 8009090. For active intersection hazards, contact Dubai Police (999).',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111108',
  'Dubai Roads and Transport Authority (RTA)',
  'Damaged public infrastructure',
  'Dubai, UAE',
  '8009090',
  'https://www.rta.ae/wps/portal/rta/ae/home/about-rta/contact-rta',
  'Report bus shelter, pedestrian crossing, or roadside infrastructure damage to RTA 8009090 (or Dubai Municipality 800900 for park/municipal facilities).',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111109',
  'Dubai Electricity and Water Authority (DEWA)',
  'Water leakage',
  'Dubai, UAE',
  '991',
  'https://www.dewa.gov.ae/en/consumer/contact-us',
  'Report public water main leaks or urgent utility faults to DEWA Emergency at 991 or via the DEWA portal.',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111110',
  'Dubai Electricity and Water Authority (DEWA)',
  'Broken streetlights',
  'Dubai, UAE',
  '991',
  'https://www.dewa.gov.ae/en/consumer/contact-us',
  'Report streetlight outages or exposed electrical poles to DEWA 991 (or RTA 8009090 for highway lighting).',
  '2026-12-01',
  TRUE
),
(
  '11111111-1111-1111-1111-111111111111',
  'Dubai Police',
  'Public Safety / Emergency',
  'Dubai, UAE',
  '999 / 901',
  'https://www.dubaipolice.gov.ae/',
  'For immediate life-safety hazards, exposed live wires, or major road obstructions, call 999 immediately. For non-emergency community safety issues, call 901.',
  '2026-12-01',
  TRUE
)
ON CONFLICT (id) DO NOTHING;
