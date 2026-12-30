/**
 * Clinically validated Red Blood Cell (RBC) compatibility map:
 * Maps each recipient blood group to the donor blood groups compatible with it.
 *
 * IMPORTANT: Compatibility shown here is for donor discovery only and is NOT
 * a substitute for formal hospital ABO/Rh typing and crossmatching.
 */
export const COMPATIBLE_DONOR_GROUPS = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

export const CLINICAL_DISCLAIMER =
  'Donor compatibility matching on this platform is for initial coordination only and does not replace clinical blood typing, antibody screening, and crossmatching performed by a qualified hospital or blood bank.';

export function getCompatibleDonorGroups(recipientBloodGroup) {
  return COMPATIBLE_DONOR_GROUPS[recipientBloodGroup] || [];
}
