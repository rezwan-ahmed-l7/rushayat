/**
 * Mock customer addresses.
 *
 * The spec requires:
 *   Required: recipient_name, phone, division, district,
 *             area, full_address
 *   Optional: landmark, map location
 *
 * Coordinates, when present, are private customer delivery
 * information and must NOT be publicly exposed.
 */

export type MockAddress = {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  fullAddress: string;
  landmark?: string;
  isDefault: boolean;
};

export const mockAddresses: MockAddress[] = [
  {
    id: "addr-1",
    label: "Home — Dhaka",
    recipientName: "Sample Customer",
    phone: "+8801700000000",
    division: "Dhaka",
    district: "Dhaka",
    area: "Dhanmondi",
    fullAddress: "House 12, Road 7, Dhanmondi",
    landmark: "Near City Hospital",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Office — Dhaka",
    recipientName: "Sample Customer",
    phone: "+8801700000000",
    division: "Dhaka",
    district: "Dhaka",
    area: "Mohammadpur",
    fullAddress: "Town Hall Market, Level 3",
    isDefault: false,
  },
  {
    id: "addr-3",
    label: "Family — Chattogram",
    recipientName: "Family Member",
    phone: "+8801800000000",
    division: "Chattogram",
    district: "Chattogram",
    area: "Khulshi",
    fullAddress: "House 4, Road 2, Khulshi",
    isDefault: false,
  },
];

export function isInsideDhaka(division: string): boolean {
  return division.trim().toLowerCase() === "dhaka";
}

export const bangladeshDivisions: string[] = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
];