
import API from "./api";

// Fetch all available doctors from MongoDB
export const getAllDoctors = async () => {
  const response = await API.get("/doctors");
  return response.data;
};

// Fetch a doctor by ID
export const getDoctorById = async (id) => {
  const response = await API.get(`/doctors/${id}`);
  return response.data;
};

// Fetch doctors by specialization
export const getDoctorsBySpecialization = async (specialization) => {
  const response = await API.get(
    `/doctors/specialization/${encodeURIComponent(specialization)}`
  );
  return response.data;
};
