// services.js
export const services = {
  async getAnimalTypes() {
    const token = localStorage.getItem("userToken");
    const apiUrl = "https://vet-icon.com/api/v1/animal_types";

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) throw new Error("Network response was not ok");

    const result = await response.json();
    return result.data || result;
  },

  async fetchStoreCategories() {
    const token = localStorage.getItem("userToken");
    const apiUrl = "https://vet-icon.com/api/v1/categories";

    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) throw new Error("Network response was not ok");

    const result = await response.json();
    return result.data || result;
  }
};