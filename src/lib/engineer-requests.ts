export type ServiceRequestInput = {
  engineer_id: string | null;
  name: string | null;
  phone: string;
  service: string;
  governorate: string | null;
  city: string | null;
  location: string | null;
  description: string;
  attachments: { url: string; name: string }[];
};

/** Keeps the requested fields while satisfying the main project's current full service-request schema. */
export function serviceRequestPayload(data: ServiceRequestInput) {
  return {
    engineer_id: data.engineer_id,
    name: data.name,
    phone: data.phone,
    service: data.service,
    city: data.city,
    notes: data.description,
    governorate: data.governorate,
    location: data.location,
    description: data.description,
    attachments: data.attachments,
  };
}
